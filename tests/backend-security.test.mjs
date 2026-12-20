import { describe, expect, it } from "vitest";
import {
  generateEstateGateCode,
  generateOpaqueToken,
  hashPassword,
  hashToken,
  verifyPassword,
} from "../src/lib/server/crypto";
import { validateBookingTransition } from "../src/lib/server/marketplace";

describe("Fixure backend security primitives", () => {
  it("hashes passwords with scrypt and verifies in constant time", () => {
    const hash = hashPassword("FixureStrongPass9!");
    expect(hash.startsWith("scrypt$")).toBe(true);
    expect(verifyPassword("FixureStrongPass9!", hash)).toBe(true);
    expect(verifyPassword("WrongPass9!", hash)).toBe(false);
    expect(verifyPassword("", hash)).toBe(false);
  });

  it("generates unique high-entropy opaque tokens and deterministic SHA-256 hashes", () => {
    const t1 = generateOpaqueToken("fx_");
    const t2 = generateOpaqueToken("fx_");
    expect(t1.raw).not.toBe(t2.raw);
    expect(t1.raw.startsWith("fx_")).toBe(true);
    expect(hashToken(t1.raw)).toBe(t1.hash);
  });

  it("generates valid FX-XXXXXX Estate Gate-Pass codes", () => {
    const code = generateEstateGateCode();
    expect(code).toMatch(/^FX-\d{6}$/);
  });
});

describe("Fixure booking state-machine RBAC", () => {
  it("blocks customers from performing artisan-only transitions", () => {
    expect(validateBookingTransition("REQUESTED", "ACCEPTED", "customer").ok).toBe(false);
    expect(validateBookingTransition("CONFIRMED", "ARTISAN_ON_THE_WAY", "customer").ok).toBe(false);
    expect(validateBookingTransition("IN_PROGRESS", "AWAITING_CUSTOMER_CONFIRMATION", "customer").ok).toBe(false);
  });

  it("blocks artisans from confirming customer quotes or self-completing jobs", () => {
    expect(validateBookingTransition("QUOTE_SUBMITTED", "CONFIRMED", "artisan").ok).toBe(false);
    expect(validateBookingTransition("AWAITING_CUSTOMER_CONFIRMATION", "COMPLETED", "artisan").ok).toBe(false);
  });

  it("allows the valid end-to-end happy path across customer and artisan roles", () => {
    expect(validateBookingTransition("REQUESTED", "ACCEPTED", "artisan").ok).toBe(true);
    expect(validateBookingTransition("ACCEPTED", "QUOTE_SUBMITTED", "artisan").ok).toBe(true);
    expect(validateBookingTransition("QUOTE_SUBMITTED", "CONFIRMED", "customer").ok).toBe(true);
    expect(validateBookingTransition("CONFIRMED", "ARTISAN_ON_THE_WAY", "artisan").ok).toBe(true);
    expect(validateBookingTransition("ARTISAN_ON_THE_WAY", "IN_PROGRESS", "artisan").ok).toBe(true);
    expect(validateBookingTransition("IN_PROGRESS", "AWAITING_CUSTOMER_CONFIRMATION", "artisan").ok).toBe(true);
    expect(validateBookingTransition("AWAITING_CUSTOMER_CONFIRMATION", "COMPLETED", "customer").ok).toBe(true);
  });

  it("allows customer cancellation before work starts and blocks after work starts", () => {
    expect(validateBookingTransition("REQUESTED", "CANCELLED", "customer").ok).toBe(true);
    expect(validateBookingTransition("CONFIRMED", "CANCELLED", "customer").ok).toBe(true);
    expect(validateBookingTransition("IN_PROGRESS", "CANCELLED", "customer").ok).toBe(false);
  });
});
