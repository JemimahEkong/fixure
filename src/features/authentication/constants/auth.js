export const USER_ROLES = Object.freeze({
  CUSTOMER: "customer",
  ARTISAN: "artisan",
  ADMIN: "admin",
});

export const ACCOUNT_STATUS = Object.freeze({
  ACTIVE: "active",
  SUSPENDED: "suspended",
  DISABLED: "disabled",
});

export const AUTH_ROUTES = Object.freeze({
  login: "/login",
  register: "/register",
  registerCustomer: "/register/customer",
  registerArtisan: "/register/artisan",
  forgotPassword: "/forgot-password",
  resetPassword: "/reset-password",
  verifyEmail: "/verify-email",
  callback: "/auth/callback",
});

export const VERIFICATION_COOLDOWN_SECONDS = 45;

export const PASSWORD_MIN_LENGTH = 8;

export const PASSWORD_RULES = Object.freeze([
  {
    id: "length",
    label: `At least ${PASSWORD_MIN_LENGTH} characters`,
    test: (value) => value.length >= PASSWORD_MIN_LENGTH,
  },
  {
    id: "case",
    label: "Upper and lower case letters",
    test: (value) => /[a-z]/.test(value) && /[A-Z]/.test(value),
  },
  {
    id: "number",
    label: "At least one number",
    test: (value) => /\d/.test(value),
  },
]);

export const PRIMARY_SERVICE_CATEGORIES = Object.freeze([
  "Plumbing",
  "Electrical Repairs",
  "AC Repairs",
  "Painting",
  "Carpentry",
  "Cleaning",
  "Mechanics",
  "Other home services",
]);
