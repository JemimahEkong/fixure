import { getDb } from "@/lib/server/db";
import { fail, ok, requireAuth } from "@/lib/server/auth";

export async function GET(req) {
  try {
    const auth = await requireAuth(req, ["admin", "artisan", "customer"]);
    if (auth.error) return auth.error;

    const sql = getDb();
    let rows;

    if (auth.user.role === "admin") {
      rows = await sql`
        SELECT id, first_name, last_name, email, phone, role, email_verified, account_status, created_at
        FROM users
        WHERE role = 'customer'
        ORDER BY created_at DESC
      `;
    } else if (auth.user.role === "artisan") {
      // Artisans can ONLY see customers who have booked them (strict privacy boundary)
      rows = await sql`
        SELECT DISTINCT u.id, u.first_name, u.last_name, u.email, u.phone, u.role
        FROM users u
        JOIN bookings b ON b.customer_id = u.id
        WHERE b.artisan_id = ${auth.user.id}
      `;
    } else {
      rows = await sql`
        SELECT id, first_name, last_name, email, phone, role
        FROM users
        WHERE id = ${auth.user.id}
      `;
    }

    const data = rows.map((r) => ({
      id: r.id,
      firstName: r.first_name,
      lastName: r.last_name,
      email: r.email,
      phone: r.phone || "",
      role: "customer",
      artisanVerified: false,
    }));

    return ok(data, "", 200);
  } catch (err) {
    console.error("[marketplace/customers] error:", err);
    return fail("SERVER_ERROR", "Could not load customers.", 500);
  }
}
