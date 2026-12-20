import { expect, it, vi, afterEach } from "vitest";
import { neon, neonConfig } from "@neondatabase/serverless";
import { GET } from "@/app/api/marketplace/bookings/route";
import { getDb } from "@/lib/server/db";
import { requireAuth } from "@/lib/server/auth";
import { formatArtisanRow } from "@/lib/server/marketplace";

vi.mock("@/lib/server/db", () => ({ getDb: vi.fn() }));
vi.mock("@/lib/server/auth", async (original) => ({
  ...await original(),
  requireAuth: vi.fn(),
}));

const originalFetch = neonConfig.fetchFunction;
afterEach(() => {
  neonConfig.fetchFunction = originalFetch;
});

it("omits private profile data unless explicitly authorized", () => {
  const row = { email: "private@example.com", phone: "123", verification_notes: "internal" };
  const docs = [{ id: "private" }];
  const profile = formatArtisanRow(row, [], docs);
  for (const key of ["email", "phone", "verificationNotes", "verificationDocuments"]) {
    expect(profile).not.toHaveProperty(key);
  }
  expect(formatArtisanRow(row, [], docs, { includePrivateContact: true })).toMatchObject({
    email: row.email, phone: row.phone, verificationNotes: "internal", verificationDocuments: docs,
  });
});

const owner = "a720e92a-0c09-4a44-9dd3-e0f478e8310a";
const other = "b720e92a-0c09-4a44-9dd3-e0f478e8310a";

it("applies customer scope to both paginated results and counts", async () => {
  requireAuth.mockResolvedValue({ user: { id: owner, role: "customer" } });
  getDb.mockReturnValue(neon("postgresql://test:test@example.invalid/test"));
  const queries = [];
  neonConfig.fetchFunction = async (_, options) => {
    const body = JSON.parse(options.body);
    queries.push(body);
    const count = body.query.includes("COUNT");
    return Response.json({
      fields: count ? [{ name: "total", dataTypeID: 23 }] : [],
      rows: count ? [["0"]] : [],
    });
  };
  const response = await GET(new Request(`https://example.test/?customerId=${other}&page=2&limit=5`));
  expect(await response.json()).toMatchObject({ data: [], total: 0, page: 2, pages: 0 });
  expect(queries).toHaveLength(2);
  for (const { query, params } of queries) {
    expect(query).toContain("customer_id = $2");
    expect(params[1]).toBe(owner);
    expect(params[5]).toBe(other);
  }
});

it.each(["page=0", "limit=101", "artisanId=invalid"])("rejects invalid filters %s", async (query) => {
  requireAuth.mockResolvedValue({ user: { id: owner, role: "artisan" } });
  expect((await GET(new Request("https://example.test/?" + query))).status).toBe(422);
});
