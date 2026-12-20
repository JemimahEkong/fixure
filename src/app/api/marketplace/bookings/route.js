import { z } from "zod";
import { getDb } from "@/lib/server/db";
import { fail, normalizeCategorySlug, ok, requireAuth } from "@/lib/server/auth";
import { sendBookingNotificationEmail } from "@/lib/server/email";
import { hydrateBookings, isUuid } from "@/lib/server/marketplace";

const createBookingSchema = z.object({
  artisanId: z.string().uuid("Invalid artisan ID."),
  serviceCategory: z.string().trim().min(2).max(60).optional(),
  serviceType: z.string().trim().min(2, "Please choose a service type.").max(120),
  jobDescription: z.string().trim().min(10, "Please describe the job (at least 10 characters).").max(1500),
  serviceLocation: z.string().trim().min(2, "Service location is required.").max(160),
  preferredDate: z.string().trim().max(40).optional().nullable(),
  diagnosisPhotoUrl: z.string().max(1_500_000).optional().nullable(),
  diagnosisSummary: z.string().trim().max(600).optional().nullable(),
});

export async function GET(req) {
  try {
    const auth = await requireAuth(req, ["customer", "artisan", "admin"]);
    if (auth.error) return auth.error;

    const sql = getDb();
    const { searchParams } = new URL(req.url);
    const statusFilter = searchParams.get("status") || "";
    const customerFilter = searchParams.get("customerId") || "";
    const artisanFilter = searchParams.get("artisanId") || "";
    const rawLimit = Number(searchParams.get("limit") || 100);
    const limit = Number.isFinite(rawLimit) ? Math.min(Math.max(rawLimit, 1), 200) : 100;

    let rows;
    if (auth.user.role === "admin") {
      if (isUuid(customerFilter)) {
        rows = await sql`SELECT * FROM bookings WHERE customer_id = ${customerFilter} ORDER BY created_at DESC LIMIT ${limit}`;
      } else if (isUuid(artisanFilter)) {
        rows = await sql`SELECT * FROM bookings WHERE artisan_id = ${artisanFilter} ORDER BY created_at DESC LIMIT ${limit}`;
      } else if (statusFilter) {
        rows = await sql`SELECT * FROM bookings WHERE status = ${statusFilter} ORDER BY created_at DESC LIMIT ${limit}`;
      } else {
        rows = await sql`SELECT * FROM bookings ORDER BY created_at DESC LIMIT ${limit}`;
      }
    } else if (auth.user.role === "artisan") {
      rows = statusFilter
        ? await sql`SELECT * FROM bookings WHERE artisan_id = ${auth.user.id} AND status = ${statusFilter} ORDER BY created_at DESC LIMIT ${limit}`
        : await sql`SELECT * FROM bookings WHERE artisan_id = ${auth.user.id} ORDER BY created_at DESC LIMIT ${limit}`;
    } else {
      rows = statusFilter
        ? await sql`SELECT * FROM bookings WHERE customer_id = ${auth.user.id} AND status = ${statusFilter} ORDER BY created_at DESC LIMIT ${limit}`
        : await sql`SELECT * FROM bookings WHERE customer_id = ${auth.user.id} ORDER BY created_at DESC LIMIT ${limit}`;
    }

    // Client filters can only narrow the authenticated user's scope.
    const owner = auth.user.role === "customer" ? auth.user.id : null;
    const assigned = auth.user.role === "artisan" ? auth.user.id : null;
    const where = sql`
      WHERE (${owner}::uuid IS NULL OR customer_id = ${owner})
        AND (${assigned}::uuid IS NULL OR artisan_id = ${assigned})
        AND (${customer}::uuid IS NULL OR customer_id = ${customer})
        AND (${artisan}::uuid IS NULL OR artisan_id = ${artisan})
        AND (${statusFilter}::text = '' OR status = ${statusFilter})`;
    const rows = await sql`
      SELECT * FROM bookings ${where} ORDER BY created_at DESC, id DESC
      LIMIT ${paging ? limit : null} OFFSET ${(page - 1) * limit}`;
    const hydrated = await hydrateBookings(rows);
    if (paging) {
      const [{ total }] = await sql`SELECT COUNT(*)::int AS total FROM bookings ${where}`;
      return Response.json({ success: true, message: "", data: hydrated, total, page, pages: Math.ceil(total / limit) });
    }
    return ok(hydrated, "", 200);
  } catch (err) {
    console.error("[marketplace/bookings] GET error:", err);
    return fail("SERVER_ERROR", "Could not load bookings.", 500);
  }
}

export async function POST(req) {
  try {
    const auth = await requireAuth(req, ["customer"]);
    if (auth.error) return auth.error;

    const body = await req.json().catch(() => null);
    const parsed = createBookingSchema.safeParse(body);
    if (!parsed.success) {
      const errors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] || "form";
        if (!errors[key]) errors[key] = issue.message;
      }
      return fail("VALIDATION_ERROR", "Please check the booking details and try again.", 422, errors);
    }

    const {
      artisanId,
      serviceCategory,
      serviceType,
      jobDescription,
      serviceLocation,
      preferredDate,
      diagnosisPhotoUrl,
      diagnosisSummary,
    } = parsed.data;

    if (!isUuid(artisanId)) {
      return fail("NOT_FOUND", "Artisan not found.", 404);
    }

    const sql = getDb();
    const artisanRows = await sql`
      SELECT u.id, u.email, u.first_name, ap.artisan_verified, ap.primary_service_category
      FROM users u
      JOIN artisan_profiles ap ON ap.user_id = u.id
      WHERE u.id = ${artisanId} AND u.role = 'artisan' AND u.account_status = 'active'
      LIMIT 1
    `;
    const artisan = artisanRows[0];
    if (!artisan) {
      return fail("NOT_FOUND", "Artisan not found.", 404);
    }

    if (!artisan.artisan_verified) {
      return fail(
        "FORBIDDEN",
        "This artisan is not yet verified and cannot receive bookings.",
        403
      );
    }

    const categorySlug = normalizeCategorySlug(serviceCategory || artisan.primary_service_category);

    const inserted = await sql`
      INSERT INTO bookings (
        customer_id, artisan_id, service_category, service_type, job_description,
        service_location, preferred_date, status, payment_mode, payment_status,
        diagnosis_photo_url, diagnosis_summary
      ) VALUES (
        ${auth.user.id}, ${artisanId}, ${categorySlug}, ${serviceType}, ${jobDescription},
        ${serviceLocation}, ${preferredDate || null}, 'REQUESTED', 'DIRECT_ON_COMPLETION', 'NOT_STARTED',
        ${diagnosisPhotoUrl || null}, ${diagnosisSummary || null}
      )
      RETURNING *
    `;

    const bookingRow = inserted[0];

    await sql`
      INSERT INTO booking_status_history (booking_id, from_status, to_status, changed_by, note)
      VALUES (${bookingRow.id}, NULL, 'REQUESTED', ${auth.user.id}, 'Booking request submitted by customer.')
    `;

    await sendBookingNotificationEmail({
      to: artisan.email,
      subject: `New Fixure booking request (${serviceType})`,
      title: "You have a new booking request",
      message: `${auth.user.firstName} ${auth.user.lastName} requested <strong>${serviceType}</strong> in <strong>${serviceLocation}</strong>. Sign in to your artisan dashboard to accept and send a quote.`,
      bookingId: bookingRow.id,
      req,
    });

    const [hydrated] = await hydrateBookings([bookingRow]);
    return ok(hydrated, "Booking request sent.", 201);
  } catch (err) {
    console.error("[marketplace/bookings] POST error:", err);
    return fail("SERVER_ERROR", "Could not create booking.", 500);
  }
}
