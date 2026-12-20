import { neon } from "@neondatabase/serverless";

let cachedSql = null;

export function getDb() {
  if (!cachedSql) {
    const url = process.env.DATABASE_URL;
    if (!url) {
      throw new Error("DATABASE_URL environment variable is not configured.");
    }
    cachedSql = neon(url);
  }
  return cachedSql;
}
