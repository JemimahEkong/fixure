import { NextResponse } from "next/server";
import { getDb } from "@/lib/server/db";
import { fail, requireAuth } from "@/lib/server/auth";
import { isUuid } from "@/lib/server/marketplace";

/**
 * Private verification document viewer.
 * Enforces strict RBAC: only the owning artisan or an admin can retrieve the file.
 */
export async function GET(req, { params }) {
  try {
    const auth = await requireAuth(req, ["artisan", "admin"]);
    if (auth.error) return auth.error;

    const { id } = await params;
    if (!isUuid(id)) {
      return fail("NOT_FOUND", "Document not found.", 404);
    }

    const sql = getDb();
    const rows = await sql`
      SELECT * FROM artisan_verification_documents WHERE id = ${id} LIMIT 1
    `;
    const doc = rows[0];
    if (!doc) {
      return fail("NOT_FOUND", "Document not found.", 404);
    }

    if (auth.user.role !== "admin" && doc.artisan_id !== auth.user.id) {
      return fail("FORBIDDEN", "You don't have permission to access this document.", 403);
    }

    const base64Part = String(doc.storage_data || "").split(",")[1];
    if (!base64Part) {
      return fail("NOT_FOUND", "Document payload missing.", 404);
    }

    const buffer = Buffer.from(base64Part, "base64");
    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": doc.mime_type || "application/octet-stream",
        "Content-Disposition": `inline; filename="${doc.file_name.replace(/"/g, "")}"`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "default-src 'none'; sandbox",
      },
    });
  } catch (err) {
    console.error("[marketplace/uploads/[id]] error:", err);
    return fail("SERVER_ERROR", "Could not retrieve document.", 500);
  }
}
