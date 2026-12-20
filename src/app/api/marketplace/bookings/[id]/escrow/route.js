import { getAddress } from "ethers";
import { getDb } from "@/lib/server/db";
import { requireAuth, fail, ok } from "@/lib/server/auth";
import { isUuid } from "@/lib/server/marketplace";
import { checkLink } from "@/features/escrow/terms";

export async function POST(req, { params }) {
  try {
    const auth = await requireAuth(req, ["customer", "artisan"]);
    if (auth.error) return auth.error;
    const { id } = await params;
    const { role, id: userId } = auth.user;
    const body = await req.json().catch(() => null);
    if (!isUuid(id) || !checkLink(id, role, body?.address, body?.signature)) {
      return fail("VALIDATION_ERROR", "Invalid booking wallet signature.", 422);
    }
    const address = getAddress(body.address);
    const sql = getDb();
    // Lock each participant's address on first use, including concurrent requests.
    const rows = role === "customer"
      ? await sql`UPDATE bookings SET escrow_customer = ${address}
          WHERE id = ${id} AND customer_id = ${userId} AND status = 'CONFIRMED'
          AND (escrow_customer IS NULL OR escrow_customer = ${address})
          AND escrow_artisan IS DISTINCT FROM ${address} RETURNING id`
      : await sql`UPDATE bookings SET escrow_artisan = ${address}
          WHERE id = ${id} AND artisan_id = ${userId} AND status = 'CONFIRMED'
          AND (escrow_artisan IS NULL OR escrow_artisan = ${address})
          AND escrow_customer IS DISTINCT FROM ${address} RETURNING id`;
    if (!rows.length) return fail("CONFLICT", "Check the booking status and linked wallets, then refresh.", 409);
    return ok({ address });
  } catch {
    return fail("SERVER_ERROR", "Could not link this wallet.", 500);
  }
}
