import { API_ENDPOINTS } from "@/services/api/endpoints";

function isUnauthenticated(error) {
  return (
    error?.status === 401 ||
    error?.code === "UNAUTHENTICATED" ||
    error?.code === "SESSION_EXPIRED"
  );
}

/**
 * Real API adapter. It expects the response envelope and endpoints documented
 * in docs/AUTHENTICATION-INTEGRATION.md. No UI component calls fetch directly.
 */
export function createAuthApiAdapter(client) {
  return {
    mode: "api",

    async registerCustomer(payload) {
      const response = await client.post(API_ENDPOINTS.registerCustomer, payload, {
        skipUnauthorizedHandler: true,
      });
      const data = response.data || {};
      return {
        user: data.user ?? null,
        requiresEmailVerification: data.requiresEmailVerification ?? true,
        message: response.message || "Account created. Check your email to verify your address.",
        meta: null,
      };
    },

    async registerArtisan(payload) {
      const response = await client.post(API_ENDPOINTS.registerArtisan, payload, {
        skipUnauthorizedHandler: true,
      });
      const data = response.data || {};
      return {
        user: data.user ?? null,
        requiresEmailVerification: data.requiresEmailVerification ?? true,
        message:
          response.message ||
          "Account created. Verify your email, then complete your professional profile for review.",
        meta: null,
      };
    },

    async login({ email, password, rememberMe = false }) {
      const response = await client.post(
        API_ENDPOINTS.login,
        { email, password, rememberMe: Boolean(rememberMe) },
        { skipUnauthorizedHandler: true },
      );
      return {
        user: response.data?.user ?? null,
        message: response.message || "Signed in.",
        meta: null,
      };
    },

    async logout() {
      const response = await client.post(API_ENDPOINTS.logout, undefined, {
        skipUnauthorizedHandler: true,
      });
      return { message: response.message || "Signed out." };
    },

    async getCurrentUser() {
      try {
        const response = await client.get(API_ENDPOINTS.me, {
          skipUnauthorizedHandler: true,
        });
        return response.data?.user ?? null;
      } catch (error) {
        if (isUnauthenticated(error)) return null;
        throw error;
      }
    },

    async refreshSession() {
      try {
        const response = await client.post(API_ENDPOINTS.refresh, undefined, {
          skipUnauthorizedHandler: true,
        });
        return response.data?.user ?? null;
      } catch (error) {
        if (isUnauthenticated(error)) return null;
        throw error;
      }
    },

    async requestPasswordReset({ email }) {
      const response = await client.post(
        API_ENDPOINTS.forgotPassword,
        { email },
        { skipUnauthorizedHandler: true },
      );
      return {
        message:
          response.message ||
          "If an account exists for that email, a password reset link has been sent.",
        meta: null,
      };
    },

    async resetPassword({ token, newPassword }) {
      const response = await client.post(
        API_ENDPOINTS.resetPassword,
        { token, newPassword },
        { skipUnauthorizedHandler: true },
      );
      return { message: response.message || "Your password has been updated." };
    },

    async verifyEmail({ token }) {
      const response = await client.post(
        API_ENDPOINTS.verifyEmail,
        { token },
        { skipUnauthorizedHandler: true },
      );
      return {
        user: response.data?.user ?? null,
        next: response.data?.next ?? null,
        message: response.message || "Your email address has been verified.",
      };
    },

    async resendVerificationEmail({ email }) {
      const response = await client.post(
        API_ENDPOINTS.resendVerification,
        { email },
        { skipUnauthorizedHandler: true },
      );
      return {
        message:
          response.message ||
          "If that account still needs verification, a new email is on its way.",
        meta: null,
      };
    },
  };
}
