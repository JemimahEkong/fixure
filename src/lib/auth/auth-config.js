/**
 * Public, non-secret authentication configuration.
 *
 * - NEXT_PUBLIC_AUTH_MODE: "mock" (default) or "api".
 * - NEXT_PUBLIC_API_BASE_URL: base URL of the Fixure API in "api" mode.
 *
 * Never place secrets in NEXT_PUBLIC_* variables: they are embedded in the
 * browser bundle.
 */
const configuredMode = process.env.NEXT_PUBLIC_AUTH_MODE;
const isProd = process.env.NODE_ENV === "production";

export const AUTH_MODE =
  configuredMode === "api" || (isProd && configuredMode !== "mock")
    ? "api"
    : "mock";

export const IS_MOCK_AUTH = AUTH_MODE === "mock";

export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL || (isProd ? "/api" : "http://localhost:4000/api")
).replace(/\/+$/, "");

export const API_TIMEOUT_MS = 15000;

export const SESSION_STORAGE_KEYS = Object.freeze({
  // Mock adapter only. Never used by the real API adapter.
  mockSession: "fixure.mock.session.v1",
});

export const SESSION_HINT = Object.freeze({
  defaultDurationLabel: "this browser session",
  rememberDurationLabel: "30 days",
  rememberMePayloadField: "rememberMe",
  cookieName: "fixure_session",
  cookieFlags: "HttpOnly; Secure; SameSite=Lax; Path=/",
});
