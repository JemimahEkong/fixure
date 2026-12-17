/**
 * User-safe messages keyed by backend error code. UI components should show
 * these messages rather than raw server, stack or database details.
 */
export const ERROR_MESSAGES = Object.freeze({
  VALIDATION_ERROR: "Please check the highlighted fields and try again.",
  INVALID_CREDENTIALS: "The email or password you entered doesn't match our records.",
  EMAIL_NOT_VERIFIED: "Please verify your email address before signing in.",
  ACCOUNT_SUSPENDED: "This account has been suspended. Contact Fixure support if you need help.",
  ACCOUNT_DISABLED: "This account is no longer active. Contact Fixure support if you need help.",
  TOO_MANY_ATTEMPTS: "Too many sign-in attempts. Please wait a few minutes and try again.",
  RATE_LIMITED: "Too many requests. Please wait a moment and try again.",
  EMAIL_IN_USE: "An account with this email address already exists.",
  INVALID_TOKEN: "This link is invalid. Request a new one to continue.",
  TOKEN_EXPIRED: "This link has expired. Request a new one to continue.",
  UNAUTHENTICATED: "Your session has ended. Please sign in again.",
  SESSION_EXPIRED: "Your session has expired. Please sign in again.",
  FORBIDDEN: "You don't have permission to do that.",
  NOT_FOUND: "We couldn't find what you were looking for.",
  NETWORK_ERROR: "We couldn't reach Fixure. Check your connection and try again.",
  TIMEOUT: "The request took too long. Please try again.",
  SERVER_ERROR: "Something went wrong on our side. Please try again shortly.",
  INVALID_RESPONSE: "We received an unexpected response from Fixure. Please try again.",
  UNKNOWN_ERROR: "Something went wrong. Please try again.",
});

export const ERROR_CODES = Object.freeze(
  Object.keys(ERROR_MESSAGES).reduce((codes, code) => {
    codes[code] = code;
    return codes;
  }, {}),
);

export class ApiError extends Error {
  constructor(message, options = {}) {
    super(message);
    this.name = "ApiError";
    this.code = options.code || "UNKNOWN_ERROR";
    this.status = options.status ?? 0;
    this.errors = isPlainObject(options.errors) ? options.errors : {};
    this.isNetworkError = Boolean(options.isNetworkError);
    this.isRetryable = Boolean(
      options.isRetryable ??
        (this.isNetworkError ||
          this.code === "TIMEOUT" ||
          this.code === "RATE_LIMITED" ||
          this.code === "SERVER_ERROR" ||
          this.status >= 500),
    );
  }
}

export function isPlainObject(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

/**
 * Normalizes backend envelopes and transport failures into one ApiError shape.
 * Accepts either a thrown error or `{ status, body }` from the HTTP client.
 */
export function normalizeApiError(input, fallback = {}) {
  if (input instanceof ApiError) {
    return new ApiError(ERROR_MESSAGES[input.code] || input.message, {
      code: input.code,
      status: input.status,
      errors: input.errors,
      isNetworkError: input.isNetworkError,
    });
  }

  if (input && typeof input === "object" && "status" in input && !(input instanceof Error)) {
    const status = Number(input.status) || 0;
    const body = isPlainObject(input.body) ? input.body : {};
    const errors = isPlainObject(body.errors) ? body.errors : {};
    let code = typeof body.code === "string" ? body.code : "";

    if (!code) {
      if (status === 400 || status === 422) code = "VALIDATION_ERROR";
      else if (status === 401) code = "UNAUTHENTICATED";
      else if (status === 403) code = "FORBIDDEN";
      else if (status === 404) code = "NOT_FOUND";
      else if (status === 429) code = "RATE_LIMITED";
      else if (status >= 500) code = "SERVER_ERROR";
      else code = "UNKNOWN_ERROR";
    }

    const mapped = ERROR_MESSAGES[code];
    const safeServerMessage =
      typeof body.message === "string" && body.message.trim() && status > 0 && status < 500
        ? body.message.trim().slice(0, 240)
        : "";

    return new ApiError(mapped || safeServerMessage || ERROR_MESSAGES.UNKNOWN_ERROR, {
      code,
      status,
      errors,
    });
  }

  const error = input instanceof Error ? input : null;
  let code = fallback.code || "NETWORK_ERROR";

  if (error?.name === "AbortError" || error?.name === "TimeoutError") {
    code = "TIMEOUT";
  }

  return new ApiError(ERROR_MESSAGES[code] || ERROR_MESSAGES.UNKNOWN_ERROR, {
    code,
    status: 0,
    isNetworkError: code === "NETWORK_ERROR",
  });
}

export function isUnauthorizedError(error) {
  return (
    error instanceof ApiError &&
    (error.status === 401 ||
      error.code === "UNAUTHENTICATED" ||
      error.code === "SESSION_EXPIRED" ||
      error.code === "INVALID_CREDENTIALS")
  );
}
