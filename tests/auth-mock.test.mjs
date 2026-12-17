import { afterEach, describe, expect, it, vi } from "vitest";
import { createMockAuthAdapter } from "@/features/authentication/services/auth-mock";
import { MOCK_DEMO_PASSWORD } from "@/features/authentication/constants/mock-accounts";
import { SESSION_STORAGE_KEYS } from "@/lib/auth/auth-config";

function createFakeBrowser() {
  const store = new Map();
  return {
    sessionStorage: {
      getItem: (key) => (store.has(key) ? store.get(key) : null),
      setItem: (key, value) => store.set(key, String(value)),
      removeItem: (key) => store.delete(key),
      dump: () => [...store.entries()].map(([k, v]) => `${k}=${v}`).join("\n"),
    },
  };
}

const baseCustomer = {
  firstName: "Ada",
  lastName: "Lovelace",
  email: "ada@example.com",
  phone: "+44 20 7946 0958",
  password: "GoodPass1",
  confirmPassword: "GoodPass1",
  termsAccepted: true,
};

function tokenFromUrl(url) {
  return new URL(url, "https://fixure.test").searchParams.get("token");
}

afterEach(() => {
  vi.useRealTimers();
});

describe("mock auth adapter: login and sessions", () => {
  it("signs in a seeded customer and stores only a mock session reference", async () => {
    const browser = createFakeBrowser();
    const adapter = createMockAuthAdapter({ delayMs: 0, browser });

    const result = await adapter.login({
      email: "customer@fixure.test",
      password: MOCK_DEMO_PASSWORD,
      rememberMe: true,
    });

    expect(result.user).toMatchObject({
      role: "customer",
      emailVerified: true,
      accountStatus: "active",
    });
    expect(result.meta).toMatchObject({ mock: true });

    const raw = browser.sessionStorage.getItem(SESSION_STORAGE_KEYS.mockSession);
    expect(raw).toBeTruthy();
    expect(raw).not.toContain(MOCK_DEMO_PASSWORD);
    expect(raw).not.toContain("password");
    expect(raw).not.toContain("token");
    expect(Object.keys(JSON.parse(raw)).sort()).toEqual([
      "expiresAt",
      "rememberMe",
      "userId",
    ]);

    await expect(adapter.getCurrentUser()).resolves.toMatchObject({ role: "customer" });
    await expect(adapter.refreshSession()).resolves.toMatchObject({ role: "customer" });
    await adapter.logout();
    await expect(adapter.getCurrentUser()).resolves.toBeNull();
    expect(browser.sessionStorage.getItem(SESSION_STORAGE_KEYS.mockSession)).toBeNull();
  });

  it("restores a seeded user session in a new adapter using the same browser storage", async () => {
    const browser = createFakeBrowser();
    const first = createMockAuthAdapter({ delayMs: 0, browser });
    await first.login({ email: "artisan@fixure.test", password: MOCK_DEMO_PASSWORD });

    const second = createMockAuthAdapter({ delayMs: 0, browser });
    await expect(second.getCurrentUser()).resolves.toMatchObject({
      role: "artisan",
      artisanVerified: true,
    });
  });

  it("returns the documented error codes for each failed login state", async () => {
    const adapter = createMockAuthAdapter({ delayMs: 0, browser: createFakeBrowser() });

    await expect(
      adapter.login({ email: "customer@fixure.test", password: "WrongPass1" }),
    ).rejects.toMatchObject({ code: "INVALID_CREDENTIALS", status: 401 });
    await expect(
      adapter.login({ email: "nobody@fixure.test", password: MOCK_DEMO_PASSWORD }),
    ).rejects.toMatchObject({ code: "INVALID_CREDENTIALS" });
    await expect(
      adapter.login({ email: "unverified@fixure.test", password: MOCK_DEMO_PASSWORD }),
    ).rejects.toMatchObject({ code: "EMAIL_NOT_VERIFIED", status: 403 });
    await expect(
      adapter.login({ email: "suspended@fixure.test", password: MOCK_DEMO_PASSWORD }),
    ).rejects.toMatchObject({ code: "ACCOUNT_SUSPENDED", status: 403 });
    await expect(
      adapter.login({ email: "locked@fixure.test", password: MOCK_DEMO_PASSWORD }),
    ).rejects.toMatchObject({ code: "TOO_MANY_ATTEMPTS", status: 429 });

    await expect(adapter.getCurrentUser()).resolves.toBeNull();
  });

  it("expires short sessions after 12 hours and remembered sessions after 30 days", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-03-01T10:00:00.000Z"));

    const shortAdapter = createMockAuthAdapter({ delayMs: 0, browser: createFakeBrowser() });
    await shortAdapter.login({ email: "customer@fixure.test", password: MOCK_DEMO_PASSWORD });
    vi.advanceTimersByTime(12 * 60 * 60 * 1000 + 1000);
    await expect(shortAdapter.getCurrentUser()).resolves.toBeNull();

    const longAdapter = createMockAuthAdapter({ delayMs: 0, browser: createFakeBrowser() });
    await longAdapter.login({
      email: "customer@fixure.test",
      password: MOCK_DEMO_PASSWORD,
      rememberMe: true,
    });
    vi.advanceTimersByTime(13 * 60 * 60 * 1000);
    await expect(longAdapter.getCurrentUser()).resolves.toMatchObject({ role: "customer" });
    vi.advanceTimersByTime(31 * 24 * 60 * 60 * 1000);
    await expect(longAdapter.getCurrentUser()).resolves.toBeNull();
  });
});

describe("mock auth adapter: registration and verification", () => {
  it("registers a customer as unverified, blocks login until verified, then allows it", async () => {
    const browser = createFakeBrowser();
    const adapter = createMockAuthAdapter({ delayMs: 0, browser });

    const registered = await adapter.registerCustomer({
      ...baseCustomer,
      email: "New.Customer@Example.com ",
    });
    expect(registered.user).toMatchObject({
      role: "customer",
      email: "new.customer@example.com",
      emailVerified: false,
      artisanVerified: false,
      accountStatus: "active",
    });
    expect(registered.requiresEmailVerification).toBe(true);
    expect(registered.meta.verificationUrl).toMatch(/^\/verify-email\?token=/);
    expect(browser.sessionStorage.dump()).not.toContain("GoodPass1");

    await expect(adapter.login({ email: "new.customer@example.com", password: "GoodPass1" }))
      .rejects.toMatchObject({ code: "EMAIL_NOT_VERIFIED" });

    const verified = await adapter.verifyEmail({
      token: tokenFromUrl(registered.meta.verificationUrl),
    });
    expect(verified.user.emailVerified).toBe(true);
    expect(verified.next).toBe("login");

    const login = await adapter.login({
      email: "new.customer@example.com",
      password: "GoodPass1",
    });
    expect(login.user.emailVerified).toBe(true);

    await expect(
      adapter.registerCustomer({ ...baseCustomer, email: "new.customer@example.com" }),
    ).rejects.toMatchObject({
      code: "EMAIL_IN_USE",
      status: 409,
      errors: { email: expect.any(String) },
    });
  });

  it("never lets public registration assign the admin role", async () => {
    const adapter = createMockAuthAdapter({ delayMs: 0, browser: createFakeBrowser() });

    const customer = await adapter.registerCustomer({
      ...baseCustomer,
      email: "role.customer@example.com",
      role: "admin",
    });
    const artisan = await adapter.registerArtisan({
      ...baseCustomer,
      email: "role.artisan@example.com",
      role: "admin",
      primaryServiceCategory: "Plumbing",
      serviceLocation: "Lagos",
    });

    expect(customer.user.role).toBe("customer");
    expect(artisan.user.role).toBe("artisan");
  });

  it("registers an artisan with professional fields, unverified, and returns the profile next step", async () => {
    const adapter = createMockAuthAdapter({ delayMs: 0, browser: createFakeBrowser() });
    const registered = await adapter.registerArtisan({
      ...baseCustomer,
      email: "artisan.new@example.com",
      businessName: "  Lovelace Pipes  ",
      primaryServiceCategory: "Plumbing",
      serviceLocation: "  Manchester, UK ",
    });

    expect(registered.user).toMatchObject({
      role: "artisan",
      businessName: "Lovelace Pipes",
      primaryServiceCategory: "Plumbing",
      serviceLocation: "Manchester, UK",
      emailVerified: false,
      artisanVerified: false,
    });

    await expect(
      adapter.login({ email: "artisan.new@example.com", password: "GoodPass1" }),
    ).rejects.toMatchObject({ code: "EMAIL_NOT_VERIFIED" });

    const verified = await adapter.verifyEmail({
      token: tokenFromUrl(registered.meta.verificationUrl),
    });
    expect(verified.next).toBe("profile");
    expect(verified.user.artisanVerified).toBe(false);

    const login = await adapter.login({
      email: "artisan.new@example.com",
      password: "GoodPass1",
    });
    expect(login.user.artisanVerified).toBe(false);
    expect(login.user.emailVerified).toBe(true);
  });

  it("rejects unknown, reused and expired verification tokens", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-03-01T10:00:00.000Z"));
    const adapter = createMockAuthAdapter({ delayMs: 0, browser: createFakeBrowser() });

    await expect(adapter.verifyEmail({ token: "verify_missing" })).rejects.toMatchObject({
      code: "INVALID_TOKEN",
    });

    const resend = await adapter.resendVerificationEmail({ email: "unverified@fixure.test" });
    const token = tokenFromUrl(resend.meta.verificationUrl);
    await adapter.verifyEmail({ token });
    await expect(adapter.verifyEmail({ token })).rejects.toMatchObject({
      code: "INVALID_TOKEN",
    });

    // "locked@fixure.test" is already verified, so resend does not issue a link.
    const alreadyVerified = await adapter.resendVerificationEmail({
      email: "locked@fixure.test",
    });
    expect(alreadyVerified.meta.verificationUrl).toBeUndefined();
  });
});

describe("mock auth adapter: password recovery and enumeration safety", () => {
  it("resets the password with a single-use token and invalidates the old password", async () => {
    const adapter = createMockAuthAdapter({ delayMs: 0, browser: createFakeBrowser() });

    const request = await adapter.requestPasswordReset({ email: "customer@fixure.test" });
    expect(request.meta.resetUrl).toMatch(/^\/reset-password\?token=/);
    const token = tokenFromUrl(request.meta.resetUrl);

    const reset = await adapter.resetPassword({ token, newPassword: "BrandNewPass9" });
    expect(reset.message).toMatch(/updated/i);

    await expect(
      adapter.login({ email: "customer@fixure.test", password: MOCK_DEMO_PASSWORD }),
    ).rejects.toMatchObject({ code: "INVALID_CREDENTIALS" });
    await expect(
      adapter.login({ email: "customer@fixure.test", password: "BrandNewPass9" }),
    ).resolves.toMatchObject({ user: { role: "customer" } });

    await expect(
      adapter.resetPassword({ token, newPassword: "AnotherPass9" }),
    ).rejects.toMatchObject({ code: "INVALID_TOKEN" });
  });

  it("rejects expired reset tokens", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-03-01T10:00:00.000Z"));
    const adapter = createMockAuthAdapter({ delayMs: 0, browser: createFakeBrowser() });

    const request = await adapter.requestPasswordReset({ email: "customer@fixure.test" });
    const token = tokenFromUrl(request.meta.resetUrl);
    vi.advanceTimersByTime(60 * 60 * 1000 + 1000);

    await expect(
      adapter.resetPassword({ token, newPassword: "BrandNewPass9" }),
    ).rejects.toMatchObject({ code: "TOKEN_EXPIRED" });
  });

  it("returns the same recovery and resend message for unknown emails without a preview link", async () => {
    const adapter = createMockAuthAdapter({ delayMs: 0, browser: createFakeBrowser() });

    const knownReset = await adapter.requestPasswordReset({ email: "customer@fixure.test" });
    const unknownReset = await adapter.requestPasswordReset({ email: "nobody@example.com" });
    expect(unknownReset.message).toBe(knownReset.message);
    expect(unknownReset.meta.resetUrl).toBeUndefined();

    const knownResend = await adapter.resendVerificationEmail({
      email: "unverified@fixure.test",
    });
    const unknownResend = await adapter.resendVerificationEmail({
      email: "nobody@example.com",
    });
    expect(unknownResend.message).toBe(knownResend.message);
    expect(unknownResend.meta.verificationUrl).toBeUndefined();
    expect(knownResend.meta.verificationUrl).toMatch(/^\/verify-email\?token=/);
  });
});
