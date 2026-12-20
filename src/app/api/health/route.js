import { NextResponse } from "next/server";
import { getDb } from "@/lib/server/db";

export async function GET() {
  try {
    const sql = getDb();
    await sql`SELECT 1 AS ok`;
    return NextResponse.json(
      {
        status: "ok",
        database: "connected",
        timestamp: new Date().toISOString(),
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("[api/health] database check failed:", err?.message || err);
    return NextResponse.json(
      {
        status: "degraded",
        database: "unreachable",
        timestamp: new Date().toISOString(),
      },
      { status: 503 }
    );
  }
}
