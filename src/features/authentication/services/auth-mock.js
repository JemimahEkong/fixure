import { SESSION_STORAGE_KEYS } from "@/lib/auth/auth-config";
import { ACCOUNT_STATUS, AUTH_ROUTES, USER_ROLES } from "../constants/auth";
import {
  MOCK_DEMO_ACCOUNTS,
  MOCK_DEMO_PASSWORD,
} from "../constants/mock-accounts";
import { ApiError, ERROR_MESSAGES } from "@/services/api/error-handler";

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const SESSION_DURATION = 12 * HOUR;
const REMEMBER_DURATION = 30 * DAY;
const VERIFICATION_TOKEN_TTL = 24 * HOUR;
const RESET_TOKEN_TTL = 60 * 60 * 1000;

function fail(status, code, errors = {}) {
  throw new ApiError(ERROR_MESSAGES[code] || ERROR_MESSAGES.UNKNOWN_ERROR, {
    status,
    code,
    errors,
  });
}

function randomToken(prefix) {
  const id =
    globalThis.crypto?.randomUUID?.() ||
    `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
  return `${prefix}_${id.replace(/-/g, "")}`;
}

function publicUser(account) {
  if (!account) return null;
  const { loginLocked, ...safe } = account;
  return { ...safe };
}

function buildSeedAccounts() {
  return [
    {
      id: "mock-customer-1",
      firstName: "Tolu",
      lastName: "Adeyemi",
      email: "customer@fixure.test",
      phone: "+1 555 0100",
      role: USER_ROLES.CUSTOMER,
      emailVerified: true,
      accountStatus: ACCOUNT_STATUS.ACTIVE,
      artisanVerified: false,
      createdAt: "2026-01-10T09:00:00.000Z",
    },
    {
      id: "art-1",
      firstName: "Daniel",
      lastName: "Okafor",
      email: "artisan@fixure.test",
      phone: "+234 803 555 0101",
      role: USER_ROLES.ARTISAN,
      emailVerified: true,
      accountStatus: ACCOUNT_STATUS.ACTIVE,
      artisanVerified: true,
      businessName: "Okafor Electrical",
      primaryServiceCategory: "Electrical Repairs",
      serviceLocation: "Ikeja, Lagos",
      createdAt: "2026-01-12T09:00:00.000Z",
    },
    {
      id: "art-8",
      firstName: "Priya",
      lastName: "Nair",
      email: "pending.artisan@fixure.test",
      phone: "+234 803 555 0102",
      role: USER_ROLES.ARTISAN,
      emailVerified: true,
      accountStatus: ACCOUNT_STATUS.ACTIVE,
      artisanVerified: false,
      businessName: "Nair Carpentry",
      primaryServiceCategory: "Carpentry",
      serviceLocation: "Gbagada, Lagos",
      createdAt: "2026-02-02T09:00:00.000Z",
    },
    {
      id: "mock-admin-1",
      firstName: "Fixure",
      lastName: "Admin",
      email: "admin@fixure.test",
      phone: "+1 555 0199",
      role: USER_ROLES.ADMIN,
      emailVerified: true,
      accountStatus: ACCOUNT_STATUS.ACTIVE,
      artisanVerified: false,
      createdAt: "2026-01-01T09:00:00.000Z",
    },
    {
      id: "mock-customer-unverified",
      firstName: "Jordan",
      lastName: "Lee",
      email: "unverified@fixure.test",
      phone: "+1 555 0103",
      role: USER_ROLES.CUSTOMER,
      emailVerified: false,
      accountStatus: ACCOUNT_STATUS.ACTIVE,
      artisanVerified: false,
      createdAt: "2026-02-05T09:00:00.000Z",
    },
    {
      id: "mock-customer-suspended",
      firstName: "Morgan",
      lastName: "Cole",
      email: "suspended@fixure.test",
      phone: "+1 555 0104",
      role: USER_ROLES.CUSTOMER,
      emailVerified: true,
      accountStatus: ACCOUNT_STATUS.SUSPENDED,
      artisanVerified: false,
      createdAt: "2026-02-06T09:00:00.000Z",
    },
    {
      id: "mock-customer-locked",
      firstName: "Casey",
      lastName: "Ray",
      email: "locked@fixure.test",
      phone: "+1 555 0105",
      role: USER_ROLES.CUSTOMER,
      emailVerified: true,
      accountStatus: ACCOUNT_STATUS.ACTIVE,
      artisanVerified: false,
      loginLocked: true,
      createdAt: "2026-02-07T09:00:00.000Z",
    },
  ];
}

/**
 * Development-only in-browser authentication adapter.
 *
 * - Accounts, tokens and sessions live in memory; the active mock session key
 *   (a user id and expiry, never a password or bearer token) is kept in
 *   sessionStorage so it survives a page reload in the same tab.
 * - No email is ever sent. Verification/reset links are returned as `meta`
 *   preview URLs so the flows can be exercised locally.
 * - This module is selected only when NEXT_PUBLIC_AUTH_MODE !== "api".
 */
export function createMockAuthAdapter({ delayMs = 600, browser = typeof window !== "undefined" ? window : null } = {}) {
  const accounts = new Map();
  const credentials = new Map();
  let sequence = 0;

  function addSeed(seed) {
    accounts.set(seed.id, seed);
    credentials.set(seed.id, MOCK_DEMO_PASSWORD);
  }

  MOCK_DEMO_ACCOUNTS.forEach((demo) => {
    const seed = buildSeedAccounts().find((account) => account.email === demo.email);
    if (seed) addSeed(seed);
  });

  let currentSession = null;

  const verificationTokens = new Map();
  const resetTokens = new Map();

  function findByEmail(email) {
    const normalized = String(email || "").trim().toLowerCase();
    for (const account of accounts.values()) {
      if (account.email.toLowerCase() === normalized) return account;
    }
    return null;
  }

  function storage() {
    try {
      return browser?.sessionStorage ?? null;
    } catch {
      return null;
    }
  }

  function saveSession(session) {
    currentSession = session;
    const store = storage();
    if (!store) return;
    try {
      if (session) store.setItem(SESSION_STORAGE_KEYS.mockSession, JSON.stringify(session));
      else store.removeItem(SESSION_STORAGE_KEYS.mockSession);
    } catch {
      // Storage can be unavailable (private mode, quota). The in-memory
      // session still works for the current page lifecycle.
    }
  }

  function readSession() {
    if (currentSession) return currentSession;
    const store = storage();
    if (!store) return null;
    try {
      const raw = store.getItem(SESSION_STORAGE_KEYS.mockSession);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed?.userId || typeof parsed.expiresAt !== "number") return null;
      currentSession = parsed;
      return currentSession;
    } catch {
      return null;
    }
  }

  function activeAccountForSession() {
    const session = readSession();
    if (!session) return null;
    if (session.expiresAt <= Date.now()) {
      saveSession(null);
      return null;
    }
    const account = accounts.get(session.userId);
    if (!account || account.accountStatus !== ACCOUNT_STATUS.ACTIVE) {
      saveSession(null);
      return null;
    }
    return account;
  }

  async function wait() {
    if (!delayMs) return;
    await new Promise((resolve) => setTimeout(resolve, delayMs));
  }

  function createAccount(values, role) {
    sequence += 1;
    const id = `mock-user-${Date.now().toString(36)}-${sequence}`;
    const account = {
      id,
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
      email: values.email.trim().toLowerCase(),
      phone: values.phone.trim(),
      role,
      emailVerified: false,
      accountStatus: ACCOUNT_STATUS.ACTIVE,
      artisanVerified: false,
      createdAt: new Date().toISOString(),
    };

    if (role === USER_ROLES.ARTISAN) {
      account.businessName = values.businessName?.trim() || null;
      account.primaryServiceCategory = values.primaryServiceCategory;
      account.serviceLocation = values.serviceLocation.trim();
    }

    accounts.set(id, account);
    // Mock credentials exist only in this module's memory for the current
    // page lifecycle. They are never written to browser storage.
    credentials.set(id, values.password);
    return account;
  }

  function issueVerification(account) {
    for (const [token, entry] of verificationTokens) {
      if (entry.accountId === account.id) verificationTokens.delete(token);
    }
    const token = randomToken("verify");
    verificationTokens.set(token, {
      accountId: account.id,
      expiresAt: Date.now() + VERIFICATION_TOKEN_TTL,
    });
    return {
      token,
      verificationUrl: `${AUTH_ROUTES.verifyEmail}?token=${encodeURIComponent(token)}`,
    };
  }

  async function register(values, role) {
    await wait();
    const email = String(values.email || "").trim().toLowerCase();
    if (findByEmail(email)) {
      fail(409, "EMAIL_IN_USE", { email: ERROR_MESSAGES.EMAIL_IN_USE });
    }
    const account = createAccount(values, role);
    const { verificationUrl } = issueVerification(account);
    return {
      user: publicUser(account),
      requiresEmailVerification: true,
      message:
        "Account created in mock mode. Verify your email address to activate sign-in.",
      meta: { verificationUrl, mock: true },
    };
  }

  return {
    mode: "mock",

    async registerCustomer(values) {
      return register(values, USER_ROLES.CUSTOMER);
    },

    async registerArtisan(values) {
      return register(values, USER_ROLES.ARTISAN);
    },

    async login({ email, password, rememberMe = false }) {
      await wait();
      const account = findByEmail(email);
      if (!account || credentials.get(account.id) !== password) {
        fail(401, "INVALID_CREDENTIALS");
      }
      if (account.loginLocked) fail(429, "TOO_MANY_ATTEMPTS");
      if (account.accountStatus !== ACCOUNT_STATUS.ACTIVE) {
        fail(403, "ACCOUNT_SUSPENDED");
      }
      if (!account.emailVerified) fail(403, "EMAIL_NOT_VERIFIED");

      saveSession({
        userId: account.id,
        rememberMe: Boolean(rememberMe),
        expiresAt: Date.now() + (rememberMe ? REMEMBER_DURATION : SESSION_DURATION),
      });

      return {
        user: publicUser(account),
        message: "Signed in to the mock session.",
        meta: { mock: true },
      };
    },

    async logout() {
      await wait();
      saveSession(null);
      return { message: "Signed out." };
    },

    async getCurrentUser() {
      await wait();
      return publicUser(activeAccountForSession());
    },

    async refreshSession() {
      await wait();
      const account = activeAccountForSession();
      if (!account) return null;
      saveSession({
        ...readSession(),
        expiresAt: Date.now() + (readSession().rememberMe ? REMEMBER_DURATION : SESSION_DURATION),
      });
      return publicUser(account);
    },

    async requestPasswordReset({ email }) {
      await wait();
      const account = findByEmail(email);
      let resetUrl = null;
      if (account) {
        for (const [token, entry] of resetTokens) {
          if (entry.accountId === account.id) resetTokens.delete(token);
        }
        const token = randomToken("reset");
        resetTokens.set(token, {
          accountId: account.id,
          expiresAt: Date.now() + RESET_TOKEN_TTL,
        });
        resetUrl = `${AUTH_ROUTES.resetPassword}?token=${encodeURIComponent(token)}`;
      }
      return {
        message:
          "If an account exists for that email, password reset instructions are available.",
        meta: resetUrl ? { resetUrl, mock: true } : { mock: true },
      };
    },

    async resetPassword({ token, newPassword }) {
      await wait();
      const entry = resetTokens.get(token);
      if (!entry) fail(400, "INVALID_TOKEN");
      if (entry.expiresAt <= Date.now()) {
        resetTokens.delete(token);
        fail(400, "TOKEN_EXPIRED");
      }
      const account = accounts.get(entry.accountId);
      if (!account) fail(400, "INVALID_TOKEN");

      credentials.set(account.id, newPassword);
      resetTokens.delete(token);
      if (currentSession?.userId === account.id) saveSession(null);

      return { message: "Your password has been updated. You can now sign in." };
    },

    async verifyEmail({ token }) {
      await wait();
      const entry = verificationTokens.get(token);
      if (!entry) fail(400, "INVALID_TOKEN");
      if (entry.expiresAt <= Date.now()) {
        verificationTokens.delete(token);
        fail(400, "TOKEN_EXPIRED");
      }
      const account = accounts.get(entry.accountId);
      if (!account) fail(400, "INVALID_TOKEN");

      account.emailVerified = true;
      verificationTokens.delete(token);
      return {
        user: publicUser(account),
        next: account.role === USER_ROLES.ARTISAN ? "profile" : "login",
        message: "Your email address has been verified.",
      };
    },

    async resendVerificationEmail({ email }) {
      await wait();
      const account = findByEmail(email);
      let verificationUrl = null;
      if (account && !account.emailVerified && account.accountStatus === ACCOUNT_STATUS.ACTIVE) {
        ({ verificationUrl } = issueVerification(account));
      }
      return {
        message:
          "If that account still needs verification, a new verification link is available.",
        meta: verificationUrl ? { verificationUrl, mock: true } : { mock: true },
      };
    },
  };
}
