import { describe, expect, it, vi } from "vitest";
import { createAuthApiAdapter } from "@/features/authentication/services/auth-api";
import { API_ENDPOINTS } from "@/services/api/endpoints";
import { ApiError, ERROR_MESSAGES } from "@/services/api/error-handler";

const USER = { id: "u1", role: "customer", email: "a@b.co", emailVerified: true };

function makeClient() {
  return {
    get: vi.fn(),
    post: vi.fn(),
  };
}

describe("real API auth adapter", () => {
  it("uses the documented endpoint and payload for customer registration", async () => {
    const client = makeClient();
    client.post.mockResolvedValue({
      success: true,
      message: "Registered.",
      data: { user: USER, requiresEmailVerification: true },
    });
    const adapter = createAuthApiAdapter(client);
    const payload = {
      firstName: "Tolu",
      lastName: "Adeyemi",
      email: "a@b.co",
      phone: "+2348012345678",
      password: "GoodPass1",
      confirmPassword: "GoodPass1",
      termsAccepted: true,
    };

    const result = await adapter.registerCustomer(payload);
    expect(client.post).toHaveBeenCalledWith(API_ENDPOINTS.registerCustomer, payload, {
      skipUnauthorizedHandler: true,
    });
    expect(result).toEqual({
      user: USER,
      requiresEmailVerification: true,
      message: "Registered.",
      meta: null,
    });
  });

  it("sends registerArtisan to its own endpoint", async () => {
    const client = makeClient();
    client.post.mockResolvedValue({ success: true, data: { user: { ...USER, role: "artisan" } } });
    const adapter = createAuthApiAdapter(client);
    await adapter.registerArtisan({ primaryServiceCategory: "Plumbing" });
    expect(client.post.mock.calls[0][0]).toBe(API_ENDPOINTS.registerArtisan);
  });

  it("maps login fields and always includes rememberMe", async () => {
    const client = makeClient();
    client.post.mockResolvedValue({ success: true, message: "Welcome", data: { user: USER } });
    const adapter = createAuthApiAdapter(client);

    const result = await adapter.login({ email: "a@b.co", password: "GoodPass1" });
    expect(client.post).toHaveBeenCalledWith(
      API_ENDPOINTS.login,
      { email: "a@b.co", password: "GoodPass1", rememberMe: false },
      { skipUnauthorizedHandler: true },
    );
    expect(result.user).toEqual(USER);

    await adapter.login({ email: "a@b.co", password: "GoodPass1", rememberMe: true });
    expect(client.post.mock.calls[1][1].rememberMe).toBe(true);
  });

  it("returns the current user, and null for unauthenticated restore attempts", async () => {
    const client = makeClient();
    const adapter = createAuthApiAdapter(client);

    client.get.mockResolvedValueOnce({ success: true, data: { user: USER } });
    await expect(adapter.getCurrentUser()).resolves.toEqual(USER);
    expect(client.get).toHaveBeenCalledWith(API_ENDPOINTS.me, {
      skipUnauthorizedHandler: true,
    });

    client.get.mockRejectedValueOnce(
      new ApiError(ERROR_MESSAGES.UNAUTHENTICATED, { status: 401, code: "UNAUTHENTICATED" }),
    );
    await expect(adapter.getCurrentUser()).resolves.toBeNull();

    client.get.mockRejectedValueOnce(
      new ApiError(ERROR_MESSAGES.NETWORK_ERROR, { code: "NETWORK_ERROR", isNetworkError: true }),
    );
    await expect(adapter.getCurrentUser()).rejects.toMatchObject({ code: "NETWORK_ERROR" });
  });

  it("returns null from refreshSession only for auth failures", async () => {
    const client = makeClient();
    const adapter = createAuthApiAdapter(client);

    client.post.mockResolvedValueOnce({ success: true, data: { user: USER } });
    await expect(adapter.refreshSession()).resolves.toEqual(USER);
    expect(client.post).toHaveBeenCalledWith(API_ENDPOINTS.refresh, undefined, {
      skipUnauthorizedHandler: true,
    });

    client.post.mockRejectedValueOnce(
      new ApiError(ERROR_MESSAGES.TOKEN_EXPIRED, { status: 401, code: "TOKEN_EXPIRED" }),
    );
    await expect(adapter.refreshSession()).resolves.toBeNull();

    client.post.mockRejectedValueOnce(
      new ApiError(ERROR_MESSAGES.TIMEOUT, { code: "TIMEOUT" }),
    );
    await expect(adapter.refreshSession()).rejects.toMatchObject({ code: "TIMEOUT" });
  });

  it("calls logout, forgot-password, reset-password and resend endpoints with the right payloads", async () => {
    const client = makeClient();
    client.post.mockResolvedValue({ success: true, message: "OK", data: null });
    const adapter = createAuthApiAdapter(client);

    await adapter.logout();
    expect(client.post).toHaveBeenLastCalledWith(API_ENDPOINTS.logout, undefined, {
      skipUnauthorizedHandler: true,
    });

    await adapter.requestPasswordReset({ email: "a@b.co" });
    expect(client.post).toHaveBeenLastCalledWith(
      API_ENDPOINTS.forgotPassword,
      { email: "a@b.co" },
      { skipUnauthorizedHandler: true },
    );

    await adapter.resetPassword({ token: "reset_123", newPassword: "NewPass123" });
    expect(client.post).toHaveBeenLastCalledWith(
      API_ENDPOINTS.resetPassword,
      { token: "reset_123", newPassword: "NewPass123" },
      { skipUnauthorizedHandler: true },
    );

    await adapter.resendVerificationEmail({ email: "a@b.co" });
    expect(client.post).toHaveBeenLastCalledWith(
      API_ENDPOINTS.resendVerification,
      { email: "a@b.co" },
      { skipUnauthorizedHandler: true },
    );
  });

  it("verifies email with a token and passes through the returned next step", async () => {
    const client = makeClient();
    client.post.mockResolvedValue({
      success: true,
      message: "Verified.",
      data: { user: { ...USER, role: "artisan" }, next: "profile" },
    });
    const adapter = createAuthApiAdapter(client);

    const result = await adapter.verifyEmail({ token: "verify_abc" });
    expect(client.post).toHaveBeenCalledWith(
      API_ENDPOINTS.verifyEmail,
      { token: "verify_abc" },
      { skipUnauthorizedHandler: true },
    );
    expect(result).toMatchObject({ next: "profile", user: { role: "artisan" } });
  });

  it("propagates normalized API errors instead of inventing success", async () => {
    const client = makeClient();
    const error = new ApiError(ERROR_MESSAGES.EMAIL_IN_USE, {
      status: 409,
      code: "EMAIL_IN_USE",
      errors: { email: ERROR_MESSAGES.EMAIL_IN_USE },
    });
    client.post.mockRejectedValue(error);
    const adapter = createAuthApiAdapter(client);

    await expect(adapter.registerCustomer({ email: "a@b.co" })).rejects.toBe(error);
  });
});
