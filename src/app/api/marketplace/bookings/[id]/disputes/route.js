import { z } from "zod";
import { getDb } from "@/lib/server/db";
import { fail, ok, requireAuth } from "@/lib/server/auth";
import { sendBookingNotificationEmail } from "@/lib/server/email";
import { isUuid } from "@/lib/server/marketplace";

const disputeSchema = z.object({
  reason: z.enum([
    "WORK_NOT_COMPLETED",
    "QUALITY_ISSUE",
    "DAMAGE",
    "SAFETY_CONCERN",
    "COST_DISAGREEMENT",
    "OTHER",
  ]),
  details: z.string().trim().max(1000).optional().default(""),
});

export async function POST(req, { params }) {
  try {
    const auth = await requireAuth(req, ["customer", "artisan"]);
    if (auth.error) return auth.error;

    const { id } = await params;
    if (!isUuid(id)) return fail("NOT_FOUND", "Booking not found.", 404);

    const body = await req.json().catch(() => null);
    const parsed = disputeSchema.safeParse(body);
    if (!parsed.success) {
      return fail("VALIDATION_ERROR", "Please select a valid dispute reason.", 422);
    }

    const sql = getDb();
    const rows = await sql`SELECT * FROM bookings WHERE id = ${id} LIMIT 1`;
    const booking = rows[0];
    if (!booking) return fail("NOT_FOUND", "Booking not found.", 404);

    if (booking.customer_id !== auth.user.id && booking.artisan_id !== auth.user.id) {
      return fail("FORBIDDEN", "You can only open a dispute on your own booking.", 403);
    }

    if (!["IN_PROGRESS", "AWAITING_CUSTOMER_CONFIRMATION", "COMPLETED"].includes(booking.status)) {
      return fail("FORBIDDEN", "A dispute can only be opened once work has started.", 403);
    }

    const existing = await sql`SELECT id FROM disputes WHERE booking_id = ${id} LIMIT 1`;
    if (existing.length > 0) {
      return fail("VALIDATION_ERROR", "A dispute is already open for this booking.", 409);
    }

    const inserted = await sql`
      INSERT INTO disputes (booking_id, artisan_id, customer_id, opened_by, reason, details, status)
      VALUES (${id}, ${booking.artisan_id}, ${booking.customer_id}, ${auth.user.id}, ${parsed.data.reason}, ${parsed.data.details}, 'OPEN')
      RETURNING *
    `;

    await sql`UPDATE bookings SET status = 'DISPUTED', updated_at = NOW() WHERE id = ${id}`;
    await sql`
      INSERT INTO booking_status_history (booking_id, from_status, to_status, changed_by, note)
      VALUES (${id}, ${booking.status}, 'DISPUTED', ${auth.user.id}, ${`Dispute opened: ${parsed.data.reason}`})
    `;

    const otherId = auth.user.id === booking.customer_id ? booking.artisan_id : booking.customer_id;
    const otherRows = await sql`SELECT email, first_name FROM users WHERE id = ${otherId} LIMIT 1`;
    if (otherRows[0]) {
      await sendBookingNotificationEmail({
        to: otherRows[0].email,
        subject: "A dispute was opened on your Fixure booking",
        title: "Dispute opened for review",
        message: `A dispute (${parsed.data.reason.replaceAll("_", " ").toLowerCase()}) has been logged on booking ${id}. The Fixure admin team will review and follow up.`,
        bookingId: id,
        req,
      });
    }

    const d = inserted[0];
    return ok(
      {
        id: d.id,
        bookingId: d.booking_id,
        artisanId: d.artisan_id,
        customerId: d.customer_id,
        reason: d.reason,
        details: d.details || "",
        status: d.status,
        createdAt: d.created_at instanceof Date ? d.created_at.toISOString() : d.created_at,
        resolvedAt: null,
      },
      "Dispute opened for admin review.",
      201
    );
  } catch (err) {
    console.error("[marketplace/bookings/[id]/disputes] error:", err);
    return fail("SERVER_ERROR", "Could not open dispute.", 500);
  }
}
