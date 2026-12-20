import { API_BASE_URL, API_TIMEOUT_MS } from "@/lib/auth/auth-config";
import { ApiError, normalizeApiError, isPlainObject } from "./error-handler";

let unauthorizedHandler = null;

/**
 * Registers a callback for authenticated requests that receive a 401.
 * AuthProvider uses this to clear client-side session state. The backend
 * remains the authority: this is only a UI convenience.
 */
export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = typeof handler === "function" ? handler : null;
  return () => {
    if (unauthorizedHandler === handler) unauthorizedHandler = null;
  };
}

function buildUrl(baseUrl, path, params) {
  let url;
  if (/^https?:\/\//i.test(path)) {
    url = path;
  } else {
    const normalizedBase = String(baseUrl || "").replace(/\/+$/, "");
    const normalizedPath = String(path || "").startsWith("/") ? path : `/${path}`;
    url = `${normalizedBase}${normalizedPath}`;
  }
  if (params && typeof params === "object") {
    const search = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== null && v !== "") {
        search.set(k, String(v));
      }
    }
    const qs = search.toString();
    if (qs) {
      url += (url.includes("?") ? "&" : "?") + qs;
    }
  }
  return url;
}

/**
 * Creates the central JSON API client. Every real network request goes
 * through here so credentials, headers, errors and 401 handling stay
 * consistent. Cookies are sent with `credentials: "include"`; tokens are
 * never read from or written to browser storage.
 */
export function createApiClient({
  baseUrl = API_BASE_URL,
  fetchImpl,
  timeoutMs = API_TIMEOUT_MS,
} = {}) {
  if (!baseUrl) {
    throw new Error("API base URL is not configured.");
  }

  const doFetch = fetchImpl || ((input, init) => globalThis.fetch(input, init));

  async function request(path, options = {}) {
    const {
      method = "GET",
      body,
      params,
      headers = {},
      signal,
      skipUnauthorizedHandler = false,
    } = options;

    const controller = new AbortController();
    let timedOut = false;
    const timeoutId =
      timeoutMs > 0
        ? setTimeout(() => {
            timedOut = true;
            controller.abort();
          }, timeoutMs)
        : null;

    const onExternalAbort = () => controller.abort();
    if (signal) {
      if (signal.aborted) controller.abort();
      else signal.addEventListener("abort", onExternalAbort, { once: true });
    }

    const requestHeaders = {
      Accept: "application/json",
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...headers,
    };

    let response;
    try {
      response = await doFetch(buildUrl(baseUrl, path, params), {
        method,
        credentials: "include",
        mode: "cors",
        headers: requestHeaders,
        body: body !== undefined ? JSON.stringify(body) : undefined,
        signal: controller.signal,
      });
    } catch (error) {
      const normalized = timeoutMs > 0 && timedOut
        ? new ApiError("The request took too long. Please try again.", {
            code: "TIMEOUT",
            isRetryable: true,
          })
        : normalizeApiError(error, { code: "NETWORK_ERROR" });
      throw normalized;
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
      if (signal) signal.removeEventListener("abort", onExternalAbort);
    }

    let payload = null;
    if (response.status !== 204) {
      const text = await response.text();
      if (text) {
        try {
          payload = JSON.parse(text);
        } catch {
          if (response.ok) {
            throw new ApiError("We received an unexpected response from Fixure. Please try again.", {
              code: "INVALID_RESPONSE",
              status: response.status,
            });
          }
          payload = null;
        }
      }
    }

    if (!response.ok || (isPlainObject(payload) && payload.success === false)) {
      const apiError = normalizeApiError({ status: response.status, body: payload });

      if (
        response.status === 401 &&
        !skipUnauthorizedHandler &&
        typeof unauthorizedHandler === "function"
      ) {
        unauthorizedHandler(apiError);
      }
      throw apiError;
    }

    if (isPlainObject(payload) && payload.success === true) {
      return payload;
    }

    return { success: true, data: payload, message: "" };
  }

  return {
    request,
    get: (path, options = {}) => request(path, { ...options, method: "GET" }),
    post: (path, body, options = {}) => request(path, { ...options, method: "POST", body }),
    put: (path, body, options = {}) => request(path, { ...options, method: "PUT", body }),
    patch: (path, body, options = {}) => request(path, { ...options, method: "PATCH", body }),
    delete: (path, options = {}) => request(path, { ...options, method: "DELETE" }),
  };
}

export const apiClient = createApiClient();
