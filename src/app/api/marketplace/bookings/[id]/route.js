import { z } from "zod";
import { getDb } from "@/lib/server/db";
import { generateEstateGateCode } from "@/lib/server/crypto";
import { fail, ok, requireAuth } from "@/lib/server/auth";
import { sendBookingNotificationEmail } from "@/lib/server/email";
import { hydrateBookings, isUuid, validateBookingTransition } from "@/lib/server/marketplace";

const patchBookingSchema = z.object({
  status: z.enum([
    "ACCEPTED",
    "REJECTED",
    "QUOTE_SUBMITTED",
    "AWAITING_CUSTOMER_APPROVAL",
    "CONFIRMED",
    "ARTISAN_ON_THE_WAY",
    "IN_PROGRESS",
    "AWAITING_CUSTOMER_CONFIRMATION",
    "COMPLETED",
    "CANCELLED",
    "DISPUTED",
  ]),
  note: z.string().trim().max(400).optional().default(""),
  beforePhotoUrl: z.string().max(1_500_000).optional().nullable(),
  afterPhotoUrl: z.string().max(1_500_000).optional().nullable(),
});

export async function GET(req, { params }) {
  try {
    const auth = await requireAuth(req, ["customer", "artisan", "admin"]);
    if (auth.error) return auth.error;

    const { id } = await params;
    if (!isUuid(id)) return fail("NOT_FOUND", "Booking not found.", 404);

    const sql = getDb();
    const rows = await sql`SELECT * FROM bookings WHERE id = ${id} LIMIT 1`;
    const booking = rows[0];
    if (!booking) return fail("NOT_FOUND", "Booking not found.", 404);

    const isOwner =
      auth.user.role === "admin" ||
      booking.customer_id === auth.user.id ||
      booking.artisan_id === auth.user.id;
    if (!isOwner) {
      return fail("FORBIDDEN", "You don't have permission to view this booking.", 403);
    }

    const [hydrated] = await hydrateBookings([booking]);
    return ok(hydrated, "", 200);
  } catch (err) {
    console.error("[marketplace/bookings/[id]] GET error:", err);
    return fail("SERVER_ERROR", "Could not load booking.", 500);
  }
}

export async function PATCH(req, { params }) {
  try {
    const auth = await requireAuth(req, ["customer", "artisan", "admin"]);
    if (auth.error) return auth.error;

    const { id } = await params;
    if (!isUuid(id)) return fail("NOT_FOUND", "Booking not found.", 404);

    const body = await req.json().catch(() => null);
    const parsed = patchBookingSchema.safeParse(body);
    if (!parsed.success) {
      return fail("VALIDATION_ERROR", "Invalid booking status update.", 422);
    }

    const sql = getDb();
    const rows = await sql`SELECT * FROM bookings WHERE id = ${id} LIMIT 1`;
    const booking = rows[0];
    if (!booking) return fail("NOT_FOUND", "Booking not found.", 404);

    // Ownership check
    if (auth.user.role === "customer" && booking.customer_id !== auth.user.id) {
      return fail("FORBIDDEN", "You can only update your own bookings.", 403);
    }
    if (auth.user.role === "artisan" && booking.artisan_id !== auth.user.id) {
      return fail("FORBIDDEN", "You can only update bookings assigned to you.", 403);
    }

    const { status: nextStatus, note, beforePhotoUrl, afterPhotoUrl } = parsed.data;
    const transition = validateBookingTransition(booking.status, nextStatus, auth.user.role);
    if (!transition.ok) {
      return fail("FORBIDDEN", transition.reason, 403);
    }

    // If customer is confirming a quote, require an active unexpired quote
    if (nextStatus === "CONFIRMED") {
      const qRows = await sql`SELECT * FROM quotations WHERE booking_id = ${id} LIMIT 1`;
      const quote = qRows[0];
      if (!quote) {
        return fail("VALIDATION_ERROR", "A quote must be submitted before confirming this booking.", 422);
      }
      if (new Date(quote.valid_until).getTime() < Date.now()) {
        return fail("VALIDATION_ERROR", "This quotation has expired. Ask the artisan to send a fresh quote.", 422);
      }
      await sql`UPDATE quotations SET status = 'ACCEPTED', updated_at = NOW() WHERE id = ${quote.id}`;
    }

    // If customer cancels while quote is pending, mark quote rejected
    if (nextStatus === "CANCELLED" && ["QUOTE_SUBMITTED", "AWAITING_CUSTOMER_APPROVAL"].includes(booking.status)) {
      await sql`UPDATE quotations SET status = 'REJECTED', updated_at = NOW() WHERE booking_id = ${id}`;
    }

    // Generate single-use Estate Gate-Pass arrival PIN when artisan heads over
    const gateCode =
      nextStatus === "ARTISAN_ON_THE_WAY"
        ? booking.estate_gate_code || generateEstateGateCode()
        : booking.estate_gate_code;

    const updatedRows = await sql`
      UPDATE bookings
      SET
        status = ${nextStatus},
        estate_gate_code = ${gateCode},
        before_photo_url = COALESCE(${beforePhotoUrl ?? null}, before_photo_url),
        after_photo_url = COALESCE(${afterPhotoUrl ?? null}, after_photo_url),
        updated_at = NOW()
      WHERE id = ${id}
      RETURNING *
    `;

    await sql`
      INSERT INTO booking_status_history (booking_id, from_status, to_status, changed_by, note)
      VALUES (${id}, ${booking.status}, ${nextStatus}, ${auth.user.id}, ${note || ""})
    `;

    // Update artisan's completed job count when customer confirms completion
    if (nextStatus === "COMPLETED" && booking.status !== "COMPLETED") {
      await sql`
        UPDATE artisan_profiles
        SET completed_jobs_count = completed_jobs_count + 1, updated_at = NOW()
        WHERE user_id = ${booking.artisan_id}
      `;
    }

    // Email the other party
    const recipientId = auth.user.id === booking.customer_id ? booking.artisan_id : booking.customer_id;
    const recipientRows = await sql`SELECT email, first_name FROM users WHERE id = ${recipientId} LIMIT 1`;
    if (recipientRows[0]) {
      const niceStatus = nextStatus.replaceAll("_", " ").toLowerCase();
      await sendBookingNotificationEmail({
        to: recipientRows[0].email,
        subject: `Fixure booking update: ${niceStatus}`,
        title: `Booking is now ${niceStatus}`,
        message: `Hi ${recipientRows[0].first_name}, your Fixure booking in <strong>${booking.service_location}</strong> moved to <strong>${niceStatus}</strong>.${
          nextStatus === "ARTISAN_ON_THE_WAY" && gateCode
            ? `<br/><br/><strong>Estate Gate-Pass Code:</strong> ${gateCode}`
            : ""
        }`,
        bookingId: id,
        req,
      });
    }

    const [hydrated] = await hydrateBookings(updatedRows);
    return ok(hydrated, "Booking updated.", 200);
  } catch (err) {
    console.error("[marketplace/bookings/[id]] PATCH error:", err);
    return fail("SERVER_ERROR", "Could not update booking.", 500);
  }
}
