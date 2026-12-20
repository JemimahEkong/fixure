import { z } from "zod";
import { getDb } from "@/lib/server/db";
import { fail, getSessionFromRequest, ok, requireAuth } from "@/lib/server/auth";
import { formatArtisanRow, isUuid } from "@/lib/server/marketplace";

const updateProfileSchema = z.object({
  businessName: z.string().trim().max(100).optional().nullable(),
  serviceLocation: z.string().trim().min(2).max(120).optional(),
  bio: z.string().trim().max(600).optional(),
  startingPrice: z.string().trim().max(40).optional(),
  specialties: z.array(z.string().trim().min(2).max(80)).max(10).optional(),
});

export async function GET(req, { params }) {
  try {
    const { id } = await params;
    if (!isUuid(id)) {
      return fail("NOT_FOUND", "Artisan not found.", 404);
    }

    const sql = getDb();
    const session = await getSessionFromRequest(req);
    const rows = await sql`
      SELECT u.id, u.first_name, u.last_name, u.email, u.phone, ap.*
      FROM users u
      JOIN artisan_profiles ap ON ap.user_id = u.id
      WHERE u.id = ${id} AND u.role = 'artisan' AND u.account_status = 'active'
      LIMIT 1
    `;
    const row = rows[0];
    const canViewDocs =
      session?.user?.role === "admin" || session?.user?.id === id;

    if (!row || (!row.artisan_verified && !canViewDocs)) {
      return fail("NOT_FOUND", "Artisan not found.", 404);
    }

    const reviewRows = await sql`
      SELECT r.*, u.first_name, u.last_name
      FROM reviews r
      JOIN users u ON u.id = r.customer_id
      WHERE r.artisan_id = ${id}
      ORDER BY r.created_at DESC
      LIMIT 30
    `;

    const reviews = reviewRows.map((r) => ({
      id: r.id,
      bookingId: r.booking_id,
      artisanId: r.artisan_id,
      customerId: r.customer_id,
      customerName: `${r.first_name} ${r.last_name}`.trim(),
      rating: Number(r.rating),
      comment: r.comment,
      createdAt: r.created_at instanceof Date ? r.created_at.toISOString() : r.created_at,
    }));

    let docs = [];
    if (canViewDocs) {
      const docRows = await sql`
        SELECT id, document_type, file_name, mime_type, file_size, created_at
        FROM artisan_verification_documents
        WHERE artisan_id = ${id}
        ORDER BY created_at DESC
      `;
      docs = docRows.map((d) => ({
        id: d.id,
        documentType: d.document_type,
        fileName: d.file_name,
        mimeType: d.mime_type,
        fileSize: d.file_size,
        url: `/api/marketplace/uploads/${d.id}`,
        createdAt: d.created_at instanceof Date ? d.created_at.toISOString() : d.created_at,
      }));
    }

    return ok(
      formatArtisanRow(row, reviews, docs, { includePrivateContact: canViewDocs }),
      "",
      200
    );
  } catch (err) {
    console.error("[marketplace/artisans/[id]] GET error:", err);
    return fail("SERVER_ERROR", "Could not load artisan profile.", 500);
  }
}

export async function PATCH(req, { params }) {
  try {
    const auth = await requireAuth(req, ["artisan", "admin"]);
    if (auth.error) return auth.error;

    const { id } = await params;
    if (!isUuid(id)) return fail("NOT_FOUND", "Artisan not found.", 404);
    if (auth.user.role === "artisan" && auth.user.id !== id) {
      return fail("FORBIDDEN", "You can only update your own artisan profile.", 403);
    }

    const body = await req.json().catch(() => null);
    const parsed = updateProfileSchema.safeParse(body);
    if (!parsed.success) {
      return fail("VALIDATION_ERROR", "Invalid profile fields.", 422);
    }

    const sql = getDb();
    const { businessName, serviceLocation, bio, startingPrice, specialties } = parsed.data;
    await sql`
      UPDATE artisan_profiles
      SET
        business_name = COALESCE(${businessName ?? null}, business_name),
        service_location = COALESCE(${serviceLocation ?? null}, service_location),
        bio = COALESCE(${bio ?? null}, bio),
        starting_price = COALESCE(${startingPrice ?? null}, starting_price),
        specialties = COALESCE(${specialties ?? null}, specialties),
        updated_at = NOW()
      WHERE user_id = ${id}
    `;

    const updated = await sql`
      SELECT u.id, u.first_name, u.last_name, u.email, u.phone, ap.*
      FROM users u
      JOIN artisan_profiles ap ON ap.user_id = u.id
      WHERE u.id = ${id}
      LIMIT 1
    `;
    return ok(formatArtisanRow(updated[0], [], [], { includePrivateContact: true }), "Profile updated.", 200);
  } catch (err) {
    console.error("[marketplace/artisans/[id]] PATCH error:", err);
    return fail("SERVER_ERROR", "Could not update artisan profile.", 500);
  }
}
