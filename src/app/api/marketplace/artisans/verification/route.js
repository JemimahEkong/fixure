import { z } from "zod";
import { getDb } from "@/lib/server/db";
import { fail, ok, requireAuth } from "@/lib/server/auth";
import { sendBookingNotificationEmail } from "@/lib/server/email";
import { isUuid } from "@/lib/server/marketplace";

const MAX_DOC_BYTES = 4 * 1024 * 1024; // 4 MB
const ALLOWED_MIME = ["image/jpeg", "image/png", "image/webp", "application/pdf"];

const adminDecisionSchema = z.object({
  artisanId: z.string().uuid(),
  status: z.enum(["VERIFIED", "REJECTED", "MORE_INFORMATION_REQUIRED", "UNDER_REVIEW"]),
  notes: z.string().trim().max(500).optional().default(""),
});

/**
 * Artisan uploads a private identity / trade verification document.
 * Stored privately in DB and served ONLY via authenticated /api/marketplace/uploads/[id].
 */
export async function POST(req) {
  try {
    const auth = await requireAuth(req, ["artisan"]);
    if (auth.error) return auth.error;

    const formData = await req.formData().catch(() => null);
    if (!formData) {
      return fail("VALIDATION_ERROR", "Upload must be multipart form data.", 422);
    }

    const documentType = String(formData.get("documentType") || "NATIONAL_ID").toUpperCase();
    const allowedTypes = ["PASSPORT", "NATIONAL_ID", "DRIVERS_LICENCE", "TRADE_CERTIFICATE"];
    if (!allowedTypes.includes(documentType)) {
      return fail("VALIDATION_ERROR", "Invalid document type.", 422);
    }

    const file = formData.get("file");
    if (!file || typeof file.arrayBuffer !== "function") {
      return fail("VALIDATION_ERROR", "Please attach a document file.", 422);
    }

    if (!ALLOWED_MIME.includes(file.type)) {
      return fail("VALIDATION_ERROR", "Accepted file formats: JPG, PNG, WebP, or PDF.", 422);
    }

    if (file.size > MAX_DOC_BYTES) {
      return fail("VALIDATION_ERROR", "Document must be 4 MB or smaller.", 422);
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const dataUri = `data:${file.type};base64,${buffer.toString("base64")}`;

    const sql = getDb();
    const inserted = await sql`
      INSERT INTO artisan_verification_documents (artisan_id, document_type, file_name, mime_type, file_size, storage_data)
      VALUES (${auth.user.id}, ${documentType}, ${file.name.slice(0, 160)}, ${file.type}, ${file.size}, ${dataUri})
      RETURNING id, document_type, file_name, mime_type, file_size, created_at
    `;

    await sql`
      UPDATE artisan_profiles
      SET verification_status = 'UNDER_REVIEW', updated_at = NOW()
      WHERE user_id = ${auth.user.id} AND artisan_verified = FALSE
    `;

    const doc = inserted[0];
    return ok(
      {
        id: doc.id,
        documentType: doc.document_type,
        fileName: doc.file_name,
        mimeType: doc.mime_type,
        fileSize: doc.file_size,
        url: `/api/marketplace/uploads/${doc.id}`,
        createdAt: doc.created_at instanceof Date ? doc.created_at.toISOString() : doc.created_at,
      },
      "Verification document uploaded privately for admin review.",
      201
    );
  } catch (err) {
    console.error("[marketplace/artisans/verification] POST error:", err);
    return fail("SERVER_ERROR", "Could not upload verification document.", 500);
  }
}

/**
 * Admin approves or rejects an artisan's verification application.
 */
export async function PATCH(req) {
  try {
    const auth = await requireAuth(req, ["admin"]);
    if (auth.error) return auth.error;

    const body = await req.json().catch(() => null);
    const parsed = adminDecisionSchema.safeParse(body);
    if (!parsed.success) {
      return fail("VALIDATION_ERROR", "Invalid verification decision.", 422);
    }

    const { artisanId, status, notes } = parsed.data;
    if (!isUuid(artisanId)) return fail("NOT_FOUND", "Artisan not found.", 404);

    const isVerified = status === "VERIFIED";
    const sql = getDb();
    const updated = await sql`
      UPDATE artisan_profiles
      SET
        verification_status = ${status},
        artisan_verified = ${isVerified},
        verification_notes = ${notes || null},
        verified_by = ${auth.user.id},
        verified_at = CASE WHEN ${isVerified} THEN NOW() ELSE verified_at END,
        updated_at = NOW()
      WHERE user_id = ${artisanId}
      RETURNING *
    `;

    if (updated.length === 0) {
      return fail("NOT_FOUND", "Artisan profile not found.", 404);
    }

    const userRows = await sql`SELECT email, first_name FROM users WHERE id = ${artisanId} LIMIT 1`;
    if (userRows[0]) {
      await sendBookingNotificationEmail({
        to: userRows[0].email,
        subject: isVerified
          ? "Your Fixure artisan profile is now verified!"
          : "Update on your Fixure verification application",
        title: isVerified ? "You're verified on Fixure" : "Verification status updated",
        message: isVerified
          ? `Congratulations ${userRows[0].first_name}! Your Fixure artisan profile has been approved and you can now receive customer bookings.`
          : `Your verification status was updated to ${status.replaceAll("_", " ").toLowerCase()}.${notes ? ` Note: ${notes}` : ""}`,
        req,
      });
    }

    return ok(
      {
        artisanId,
        artisanVerified: isVerified,
        artisanVerification: status,
        verificationNotes: notes || null,
      },
      isVerified ? "Artisan verified." : "Artisan verification status updated.",
      200
    );
  } catch (err) {
    console.error("[marketplace/artisans/verification] PATCH error:", err);
    return fail("SERVER_ERROR", "Could not update verification status.", 500);
  }
}
