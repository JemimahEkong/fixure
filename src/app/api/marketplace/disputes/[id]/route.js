import { z } from "zod";
import { getDb } from "@/lib/server/db";
import { fail, ok, requireAuth } from "@/lib/server/auth";
import { sendBookingNotificationEmail } from "@/lib/server/email";
import { isUuid } from "@/lib/server/marketplace";

const resolveSchema = z.object({
  status: z.enum(["UNDER_REVIEW", "AWAITING_INFORMATION", "RESOLVED", "REJECTED", "CLOSED"]),
  resolutionNote: z.string().trim().max(800).optional().default(""),
});

export async function PATCH(req, { params }) {
  try {
    const auth = await requireAuth(req, ["admin"]);
    if (auth.error) return auth.error;

    const { id } = await params;
    if (!isUuid(id)) return fail("NOT_FOUND", "Dispute not found.", 404);

    const body = await req.json().catch(() => null);
    const parsed = resolveSchema.safeParse(body);
    if (!parsed.success) {
      return fail("VALIDATION_ERROR", "Invalid dispute resolution payload.", 422);
    }

    const { status, resolutionNote } = parsed.data;
    const isFinal = ["RESOLVED", "REJECTED", "CLOSED"].includes(status);

    const sql = getDb();
    const updated = await sql`
      UPDATE disputes
      SET
        status = ${status},
        resolution_note = COALESCE(NULLIF(${resolutionNote}, ''), resolution_note),
        resolved_by = CASE WHEN ${isFinal} THEN ${auth.user.id} ELSE resolved_by END,
        resolved_at = CASE WHEN ${isFinal} THEN NOW() ELSE resolved_at END,
        updated_at = NOW()
      WHERE id = ${id}
      RETURNING *
    `;

    if (updated.length === 0) {
      return fail("NOT_FOUND", "Dispute not found.", 404);
    }

    const d = updated[0];

    if (status === "RESOLVED" || status === "CLOSED") {
      await sql`
        UPDATE bookings SET status = 'COMPLETED', updated_at = NOW()
        WHERE id = ${d.booking_id} AND status = 'DISPUTED'
      `;
    }

    const partyRows = await sql`
      SELECT email, first_name FROM users WHERE id IN (${d.customer_id}, ${d.artisan_id})
    `;
    for (const party of partyRows) {
      await sendBookingNotificationEmail({
        to: party.email,
        subject: `Fixure dispute update: ${status.replaceAll("_", " ").toLowerCase()}`,
        title: "Dispute status updated",
        message: `Hi ${party.first_name}, the Fixure admin team updated your dispute to <strong>${status.replaceAll("_", " ").toLowerCase()}</strong>.${
          resolutionNote ? `<br/><br/><strong>Admin note:</strong> ${resolutionNote}` : ""
        }`,
        bookingId: d.booking_id,
        req,
      });
    }

    return ok(
      {
        id: d.id,
        bookingId: d.booking_id,
        artisanId: d.artisan_id,
        customerId: d.customer_id,
        reason: d.reason,
        details: d.details || "",
        status: d.status,
        resolutionNote: d.resolution_note || null,
        createdAt: d.created_at instanceof Date ? d.created_at.toISOString() : d.created_at,
        resolvedAt: d.resolved_at
          ? d.resolved_at instanceof Date
            ? d.resolved_at.toISOString()
            : d.resolved_at
          : null,
      },
      "Dispute updated.",
      200
    );
  } catch (err) {
    console.error("[marketplace/disputes/[id]] PATCH error:", err);
    return fail("SERVER_ERROR", "Could not update dispute.", 500);
  }
}
