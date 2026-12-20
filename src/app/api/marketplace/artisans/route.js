import { getDb } from "@/lib/server/db";
import { fail, getSessionFromRequest, ok } from "@/lib/server/auth";
import { formatArtisanRow } from "@/lib/server/marketplace";

export async function GET(req) {
  try {
    const sql = getDb();
    const session = await getSessionFromRequest(req);
    const isAdmin = session?.user?.role === "admin";
    const { searchParams } = new URL(req.url);
    const categorySlug = searchParams.get("categorySlug") || searchParams.get("category") || "";
    const includeUnverified = isAdmin && searchParams.get("includeUnverified") !== "false";

    let rows;
    if (categorySlug) {
      rows = includeUnverified
        ? await sql`
            SELECT u.id, u.first_name, u.last_name, u.email, u.phone, ap.*
            FROM users u
            JOIN artisan_profiles ap ON ap.user_id = u.id
            WHERE u.role = 'artisan' AND u.account_status = 'active'
              AND ap.primary_service_category = ${categorySlug}
            ORDER BY ap.artisan_verified DESC, ap.rating_avg DESC, ap.completed_jobs_count DESC
          `
        : await sql`
            SELECT u.id, u.first_name, u.last_name, u.email, u.phone, ap.*
            FROM users u
            JOIN artisan_profiles ap ON ap.user_id = u.id
            WHERE u.role = 'artisan' AND u.account_status = 'active'
              AND ap.artisan_verified = TRUE
              AND ap.primary_service_category = ${categorySlug}
            ORDER BY ap.rating_avg DESC, ap.completed_jobs_count DESC
          `;
    } else {
      rows = includeUnverified
        ? await sql`
            SELECT u.id, u.first_name, u.last_name, u.email, u.phone, ap.*
            FROM users u
            JOIN artisan_profiles ap ON ap.user_id = u.id
            WHERE u.role = 'artisan' AND u.account_status = 'active'
            ORDER BY ap.artisan_verified ASC, ap.rating_avg DESC, ap.completed_jobs_count DESC
          `
        : await sql`
            SELECT u.id, u.first_name, u.last_name, u.email, u.phone, ap.*
            FROM users u
            JOIN artisan_profiles ap ON ap.user_id = u.id
            WHERE u.role = 'artisan' AND u.account_status = 'active'
              AND ap.artisan_verified = TRUE
            ORDER BY ap.rating_avg DESC, ap.completed_jobs_count DESC
          `;
    }

    const artisanIds = rows.map((r) => r.id);
    let docsByArtisan = new Map();
    if (isAdmin && artisanIds.length > 0) {
      const docs = await sql`
        SELECT id, artisan_id, document_type, file_name, mime_type, file_size, created_at
        FROM artisan_verification_documents
        WHERE artisan_id = ANY(${artisanIds}::uuid[])
        ORDER BY created_at DESC
      `;
      for (const d of docs) {
        if (!docsByArtisan.has(d.artisan_id)) docsByArtisan.set(d.artisan_id, []);
        docsByArtisan.get(d.artisan_id).push({
          id: d.id,
          documentType: d.document_type,
          fileName: d.file_name,
          mimeType: d.mime_type,
          fileSize: d.file_size,
          url: `/api/marketplace/uploads/${d.id}`,
          createdAt: d.created_at instanceof Date ? d.created_at.toISOString() : d.created_at,
        });
      }
    }

    const formatted = rows.map((r) =>
      formatArtisanRow(r, [], docsByArtisan.get(r.id) || [], { includePrivateContact: isAdmin })
    );
    return ok(formatted, "", 200);
  } catch (err) {
    console.error("[marketplace/artisans] error:", err);
    return fail("SERVER_ERROR", "Could not load artisans.", 500);
  }
}
