import { describe, it, expect } from "vitest";
import { Wallet } from "ethers";
import { bookingRef, checkLink, walletMessage, deployment } from "@/features/escrow/terms";
import { actions, send } from "@/features/escrow/wallet";
import { submitQuote, getBooking, getBookings, linkWallet } from "@/services/marketplace-mock";
import { vi } from "vitest";

const id = "10203040-5060-4070-8899-aabbccddeeff";
const wallet = Wallet.createRandom();
const booking = { status: "CONFIRMED", escrow: { customer: wallet.address, artisan: Wallet.createRandom().address } };
const state = n => ({ state: n, id });

describe("Base Sepolia escrow", () => {
  it("encodes the UUID as 16 bytes followed by 16 zero bytes", () => {
    expect(bookingRef(id)).toBe("0x10203040506040708899aabbccddeeff" + "00".repeat(16));
  });

  it("binds wallet signatures to the role and booking", async () => {
    const signature = await wallet.signMessage(walletMessage(id, "customer"));
    expect(checkLink(id, "customer", wallet.address, signature)).toBe(true);
    expect(checkLink(id, "artisan", wallet.address, signature)).toBe(false);
    expect(checkLink("other", "customer", wallet.address, signature)).toBe(false);
    expect(checkLink(id, "customer", deployment.arbitrator, signature)).toBe(false);
  });

  it("only permits release after submission and settlement by the arbitrator", () => {
    const customer = n => actions("customer", wallet.address, booking, state(n));
    expect(customer(0)).toEqual(["fund"]);
    expect(customer(1)).toEqual(["refund"]);
    expect(customer(2)).toEqual(["dispute"]);
    expect(customer(3)).toContain("approve");
    expect(customer(4)).toEqual([]);
    expect(customer(5)).toEqual([]);
    expect(actions("admin", wallet.address, booking, state(4))).toEqual([]);
    expect(actions("admin", deployment.arbitrator, booking, state(4))).toEqual(["resolve"]);
    expect(actions("artisan", wallet.address, booking, state(1))).toEqual([]);
    expect(actions("artisan", booking.escrow.artisan, booking, state(1))).toContain("start");
  });

  it("blocks a network change before sending", async () => {
    const signer = { provider: { send: async () => "0x1" } };
    await expect(send({ signer }, "customer", booking, "fund")).rejects.toThrow("Wallet changed");
  });

  it("shares a quoted mock booking and both addresses across demo roles", () => {
    const map = new Map();
    const storage = { getItem: k => map.get(k), setItem: (k,v) => map.set(k,v) };
    vi.stubGlobal("window", {});
    vi.stubGlobal("localStorage", storage);
    try {
      submitQuote("bk-3", { amount: 10000, validityDays: 7 });
      expect(getBookings({customerId:"mock-customer-1"}).find(b => b.id === "bk-3").status).toBe("QUOTE_SUBMITTED");
      const data = JSON.parse(storage.getItem("fixure.mock.marketplace.v2"));
      data.bookings.find(b => b.id === "bk-3").status = "CONFIRMED";
      storage.setItem("fixure.mock.marketplace.v2", JSON.stringify(data));
      for (const [role,address] of Object.entries(booking.escrow)) linkWallet("bk-3", {role,address});
      expect(getBooking("bk-3").escrow).toMatchObject(booking.escrow);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
