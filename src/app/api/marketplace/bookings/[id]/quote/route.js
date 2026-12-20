import { z } from "zod";
import { getDb } from "@/lib/server/db";
import { fail, ok, requireAuth } from "@/lib/server/auth";
import { sendBookingNotificationEmail } from "@/lib/server/email";
import { hydrateBookings, isUuid } from "@/lib/server/marketplace";

const quoteSchema = z.object({
  laborAmount: z.coerce.number().int().min(0).max(50_000_000).optional().default(0),
  materialsAmount: z.coerce.number().int().min(0).max(50_000_000).optional().default(0),
  amount: z.coerce.number().int().min(500, "Quote amount must be at least ₦500.").max(100_000_000),
  validityDays: z.coerce.number().int().min(1).max(60).optional().default(7),
  notes: z.string().trim().max(800).optional().default(""),
});

export async function POST(req, { params }) {
  try {
    const auth = await requireAuth(req, ["artisan", "admin"]);
    if (auth.error) return auth.error;

    const { id } = await params;
    if (!isUuid(id)) return fail("NOT_FOUND", "Booking not found.", 404);

    const body = await req.json().catch(() => null);
    const parsed = quoteSchema.safeParse(body);
    if (!parsed.success) {
      return fail("VALIDATION_ERROR", "Please enter a valid quote amount and details.", 422);
    }

    const sql = getDb();
    const rows = await sql`SELECT * FROM bookings WHERE id = ${id} LIMIT 1`;
    const booking = rows[0];
    if (!booking) return fail("NOT_FOUND", "Booking not found.", 404);

    if (auth.user.role === "artisan" && booking.artisan_id !== auth.user.id) {
      return fail("FORBIDDEN", "You can only quote bookings assigned to you.", 403);
    }

    if (!["ACCEPTED", "QUOTE_SUBMITTED", "AWAITING_CUSTOMER_APPROVAL"].includes(booking.status)) {
      return fail("FORBIDDEN", "Accept the booking before submitting a quotation.", 403);
    }

    const { laborAmount, materialsAmount, amount, validityDays, notes } = parsed.data;
    const validUntil = new Date(Date.now() + validityDays * 24 * 60 * 60 * 1000).toISOString();

    await sql`
      INSERT INTO quotations (booking_id, artisan_id, labor_amount, materials_amount, amount, currency, notes, valid_until, status)
      VALUES (${id}, ${booking.artisan_id}, ${laborAmount}, ${materialsAmount}, ${amount}, 'NGN', ${notes}, ${validUntil}, 'SUBMITTED')
      ON CONFLICT (booking_id) DO UPDATE
      SET
        labor_amount = EXCLUDED.labor_amount,
        materials_amount = EXCLUDED.materials_amount,
        amount = EXCLUDED.amount,
        notes = EXCLUDED.notes,
        valid_until = EXCLUDED.valid_until,
        status = 'SUBMITTED',
        updated_at = NOW()
    `;

    const updatedBooking = await sql`
      UPDATE bookings SET status = 'QUOTE_SUBMITTED', updated_at = NOW()
      WHERE id = ${id}
      RETURNING *
    `;

    await sql`
      INSERT INTO booking_status_history (booking_id, from_status, to_status, changed_by, note)
      VALUES (${id}, ${booking.status}, 'QUOTE_SUBMITTED', ${auth.user.id}, ${`Quote submitted: ₦${amount.toLocaleString()}`})
    `;

    const custRows = await sql`SELECT email, first_name FROM users WHERE id = ${booking.customer_id} LIMIT 1`;
    if (custRows[0]) {
      await sendBookingNotificationEmail({
        to: custRows[0].email,
        subject: `New Fixure quotation: ₦${amount.toLocaleString()}`,
        title: "Your quotation is ready",
        message: `Hi ${custRows[0].first_name}, your artisan has submitted a quote of <strong>₦${amount.toLocaleString()}</strong> (valid for ${validityDays} days). Sign in to review and approve it.`,
        bookingId: id,
        req,
      });
    }

    const [hydrated] = await hydrateBookings(updatedBooking);
    return ok(hydrated, "Quotation submitted.", 201);
  } catch (err) {
    console.error("[marketplace/bookings/[id]/quote] error:", err);
    return fail("SERVER_ERROR", "Could not submit quotation.", 500);
  }
}
