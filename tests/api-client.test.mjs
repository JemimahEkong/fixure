import { afterEach, describe, expect, it, vi } from "vitest";
import {
  createApiClient,
  setUnauthorizedHandler,
} from "@/services/api/client";
import { API_ENDPOINTS } from "@/services/api/endpoints";
import { ApiError } from "@/services/api/error-handler";

function jsonResponse(body, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    text: async () => (body === undefined ? "" : JSON.stringify(body)),
  };
}

afterEach(() => {
  setUnauthorizedHandler(null);
});

describe("createApiClient", () => {
  it("posts JSON with credentials included and returns the success envelope", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(
      jsonResponse({
        success: true,
        message: "Signed in.",
        data: { user: { id: "u1", role: "customer" } },
      }),
    );
    const client = createApiClient({ baseUrl: "https://api.fixure.test/v1/", fetchImpl });

    const result = await client.post(API_ENDPOINTS.login, {
      email: "a@b.co",
      password: "GoodPass1",
      rememberMe: true,
    });

    expect(result.data.user).toEqual({ id: "u1", role: "customer" });
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    const [url, init] = fetchImpl.mock.calls[0];
    expect(url).toBe("https://api.fixure.test/v1/auth/login");
    expect(init.method).toBe("POST");
    expect(init.credentials).toBe("include");
    expect(init.headers["Content-Type"]).toBe("application/json");
    expect(init.headers.Accept).toBe("application/json");
    expect(JSON.parse(init.body)).toEqual({
      email: "a@b.co",
      password: "GoodPass1",
      rememberMe: true,
    });
  });

  it("omits Content-Type on GET, merges headers and wraps bare payloads", async () => {
    const fetchImpl = vi
      .fn()
      .mockResolvedValue(jsonResponse({ user: { id: "u1" } }));
    const client = createApiClient({ baseUrl: "https://api.fixure.test", fetchImpl });

    const result = await client.get("/auth/me", { headers: { "X-Trace": "abc" } });
    const [, init] = fetchImpl.mock.calls[0];

    expect(init.headers["X-Trace"]).toBe("abc");
    expect(init.headers["Content-Type"]).toBeUndefined();
    expect(result).toEqual({
      success: true,
      data: { user: { id: "u1" } },
      message: "",
    });
  });

  it("handles 204 responses", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(jsonResponse(undefined, 204));
    const client = createApiClient({ baseUrl: "https://api.fixure.test", fetchImpl });
    await expect(client.post("/auth/logout")).resolves.toEqual({
      success: true,
      data: null,
      message: "",
    });
  });

  it("normalizes backend error envelopes with field errors", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(
      jsonResponse(
        {
          success: false,
          message: "Email already registered",
          code: "EMAIL_IN_USE",
          errors: { email: "That email is taken." },
        },
        409,
      ),
    );
    const client = createApiClient({ baseUrl: "https://api.fixure.test", fetchImpl });

    const error = await client.post("/auth/register/customer", {}).catch((e) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      code: "EMAIL_IN_USE",
      status: 409,
      errors: { email: "That email is taken." },
    });
    expect(error.message).toMatch(/already exists/i);
  });

  it("uses validation errors and field map from the server", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(
      jsonResponse(
        {
          success: false,
          message: "Validation failed",
          code: "VALIDATION_ERROR",
          errors: { email: "Invalid email", password: ["Too short"] },
        },
        422,
      ),
    );
    const client = createApiClient({ baseUrl: "https://api.fixure.test", fetchImpl });
    const error = await client.post("/auth/login", {}).catch((e) => e);
    expect(error.code).toBe("VALIDATION_ERROR");
    expect(error.errors).toEqual({ email: "Invalid email", password: ["Too short"] });
    expect(error.message).toMatch(/check the highlighted fields/i);
  });

  it("hides unexpected server detail on 5xx responses", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(
      jsonResponse(
        {
          success: false,
          message: "SQLSTATE connection refused at db-primary.internal",
          code: "INTERNAL_ERROR",
        },
        500,
      ),
    );
    const client = createApiClient({ baseUrl: "https://api.fixure.test", fetchImpl });
    const error = await client.get("/auth/me").catch((e) => e);

    expect(error.code).toBe("INTERNAL_ERROR");
    expect(error.message).toBe("Something went wrong. Please try again.");
    expect(error.message).not.toMatch(/SQLSTATE|db-primary/);
    expect(error.isRetryable).toBe(true);
  });

  it("normalizes network failures and malformed success responses", async () => {
    const networkFetch = vi.fn().mockRejectedValue(new TypeError("Failed to fetch"));
    const networkClient = createApiClient({
      baseUrl: "https://api.fixure.test",
      fetchImpl: networkFetch,
    });
    const networkError = await networkClient.get("/auth/me").catch((e) => e);
    expect(networkError).toMatchObject({
      code: "NETWORK_ERROR",
      status: 0,
      isNetworkError: true,
    });
    expect(networkError.message).toMatch(/couldn't reach Fixure/i);

    const badFetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      text: async () => "<html>not json</html>",
    });
    const badClient = createApiClient({
      baseUrl: "https://api.fixure.test",
      fetchImpl: badFetch,
    });
    await expect(badClient.get("/auth/me")).rejects.toMatchObject({
      code: "INVALID_RESPONSE",
    });
  });

  it("times out slow requests with a TIMEOUT error", async () => {
    const fetchImpl = vi.fn((_url, init) => {
      return new Promise((_resolve, reject) => {
        init.signal.addEventListener("abort", () => {
          const error = new Error("Aborted");
          error.name = "AbortError";
          reject(error);
        });
      });
    });
    const client = createApiClient({
      baseUrl: "https://api.fixure.test",
      fetchImpl,
      timeoutMs: 15,
    });
    const error = await client.get("/auth/me").catch((e) => e);
    expect(error).toMatchObject({ code: "TIMEOUT", status: 0, isRetryable: true });
  });

  it("notifies the unauthorized handler on 401 unless the call opts out", async () => {
    const handler = vi.fn();
    setUnauthorizedHandler(handler);
    const fetchImpl = vi.fn().mockImplementation(async () =>
      jsonResponse(
        { success: false, message: "Expired", code: "SESSION_EXPIRED" },
        401,
      ),
    );
    const client = createApiClient({ baseUrl: "https://api.fixure.test", fetchImpl });

    await client.get("/auth/me").catch(() => {});
    expect(handler).toHaveBeenCalledTimes(1);
    expect(handler.mock.calls[0][0].code).toBe("SESSION_EXPIRED");

    await client.get("/auth/me", { skipUnauthorizedHandler: true }).catch(() => {});
    expect(handler).toHaveBeenCalledTimes(1);
  });
});
