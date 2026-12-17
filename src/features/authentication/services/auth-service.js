import { IS_MOCK_AUTH } from "@/lib/auth/auth-config";
import { apiClient, setUnauthorizedHandler } from "@/services/api/client";
import { createAuthApiAdapter } from "./auth-api";
import { createMockAuthAdapter } from "./auth-mock";

/**
 * Selects exactly one adapter. The real and mock implementations share the
 * same method names and return shapes, so switching is configuration-only.
 */
export const authService = IS_MOCK_AUTH
  ? createMockAuthAdapter()
  : createAuthApiAdapter(apiClient);

export const isMockAuth = IS_MOCK_AUTH;

export { setUnauthorizedHandler };

export const AUTH_SERVICE_METHODS = Object.freeze([
  "registerCustomer",
  "registerArtisan",
  "login",
  "logout",
  "getCurrentUser",
  "refreshSession",
  "requestPasswordReset",
  "resetPassword",
  "verifyEmail",
  "resendVerificationEmail",
]);
