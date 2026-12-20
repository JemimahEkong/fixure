import { expect, it, vi } from "vitest";
import { Wallet } from "ethers";
import { walletMessage } from "@/features/escrow/terms";
import { POST } from "@/app/api/marketplace/bookings/[id]/escrow/route";
import { requireAuth } from "@/lib/server/auth";
import { getDb } from "@/lib/server/db";

vi.mock("@/lib/server/db", () => ({ getDb: vi.fn() }));
vi.mock("@/lib/server/auth", async original => ({ ...await original(), requireAuth: vi.fn() }));

const id = "10203040-5060-4070-8899-aabbccddeeff";
const wallet = Wallet.createRandom();
const makeRequest = async role => {
  const signature = await wallet.signMessage(walletMessage(id, role));
  return POST(new Request("https://example.test", {
    method: "POST", body: JSON.stringify({ role, address: wallet.address, signature }),
  }), { params: Promise.resolve({ id }) });
};

it("rejects signatures for the wrong role before accessing storage", async () => {
  requireAuth.mockResolvedValue({ user: { role: "customer", id: "me" } });
  getDb.mockClear();
  expect((await makeRequest("artisan")).status).toBe(422);
  expect(getDb).not.toHaveBeenCalled();
});

it.each(["artisan", "customer"])("links only an assigned %s to a confirmed booking", async role => {
  requireAuth.mockResolvedValue({ user: { role, id: "me" } });
  const query = vi.fn().mockResolvedValueOnce([]).mockResolvedValueOnce([{ id }]);
  getDb.mockReturnValue(query);
  expect((await makeRequest(role)).status).toBe(409);
  expect((await makeRequest(role)).status).toBe(200);
  const [parts, address, booking, user] = query.mock.calls[0];
  expect([address, booking, user]).toEqual([wallet.address, id, "me"]);
  expect(parts.join("?")).toContain(role + "_id = ? AND status = 'CONFIRMED'");
});
