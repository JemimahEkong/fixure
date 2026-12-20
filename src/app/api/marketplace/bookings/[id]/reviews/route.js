import { z } from "zod";
import { getDb } from "@/lib/server/db";
import { fail, ok, requireAuth } from "@/lib/server/auth";
import { isUuid } from "@/lib/server/marketplace";

const reviewSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().min(3, "Please add a short review comment.").max(1000),
});

export async function POST(req, { params }) {
  try {
    const auth = await requireAuth(req, ["customer"]);
    if (auth.error) return auth.error;

    const { id } = await params;
    if (!isUuid(id)) return fail("NOT_FOUND", "Booking not found.", 404);

    const body = await req.json().catch(() => null);
    const parsed = reviewSchema.safeParse(body);
    if (!parsed.success) {
      return fail("VALIDATION_ERROR", "Rating (1–5) and a short comment are required.", 422);
    }

    const sql = getDb();
    const rows = await sql`SELECT * FROM bookings WHERE id = ${id} LIMIT 1`;
    const booking = rows[0];
    if (!booking) return fail("NOT_FOUND", "Booking not found.", 404);

    if (booking.customer_id !== auth.user.id) {
      return fail("FORBIDDEN", "You can only review your own completed bookings.", 403);
    }

    if (booking.status !== "COMPLETED") {
      return fail("FORBIDDEN", "Reviews can only be submitted after confirming job completion.", 403);
    }

    const existing = await sql`SELECT id FROM reviews WHERE booking_id = ${id} LIMIT 1`;
    if (existing.length > 0) {
      return fail("VALIDATION_ERROR", "You have already reviewed this booking.", 409);
    }

    const inserted = await sql`
      INSERT INTO reviews (booking_id, artisan_id, customer_id, rating, comment)
      VALUES (${id}, ${booking.artisan_id}, ${auth.user.id}, ${parsed.data.rating}, ${parsed.data.comment})
      RETURNING *
    `;

    // Recalculate artisan average rating
    await sql`
      UPDATE artisan_profiles
      SET
        rating_avg = COALESCE((SELECT ROUND(AVG(rating)::numeric, 2) FROM reviews WHERE artisan_id = ${booking.artisan_id}), 0),
        updated_at = NOW()
      WHERE user_id = ${booking.artisan_id}
    `;

    const r = inserted[0];
    return ok(
      {
        id: r.id,
        bookingId: r.booking_id,
        artisanId: r.artisan_id,
        customerId: r.customer_id,
        rating: Number(r.rating),
        comment: r.comment,
        createdAt: r.created_at instanceof Date ? r.created_at.toISOString() : r.created_at,
      },
      "Thank you for leaving a review.",
      201
    );
  } catch (err) {
    console.error("[marketplace/bookings/[id]/reviews] error:", err);
    return fail("SERVER_ERROR", "Could not submit review.", 500);
  }
}
