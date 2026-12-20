import { getDb } from "@/lib/server/db";
import { fail, ok } from "@/lib/server/auth";

export async function GET() {
  try {
    const sql = getDb();
    const rows = await sql`
      SELECT slug, name, description
      FROM service_categories
      WHERE slug != 'other'
      ORDER BY sort_order ASC
    `;
    return ok(rows, "", 200);
  } catch (err) {
    console.error("[marketplace/categories] error:", err);
    return fail("SERVER_ERROR", "Could not load service categories.", 500);
  }
}
