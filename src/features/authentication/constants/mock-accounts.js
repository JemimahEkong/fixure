// Development-only credentials for the in-browser mock auth adapter.
// These accounts do not exist anywhere outside this preview code.
export const MOCK_DEMO_PASSWORD = "FixureDemo1!";

export const MOCK_DEMO_ACCOUNTS = Object.freeze([
  {
    email: "customer@fixure.test",
    role: "customer",
    label: "Verified customer",
    state: "Active and ready to sign in",
    canSignIn: true,
  },
  {
    email: "artisan@fixure.test",
    role: "artisan",
    label: "Verified artisan",
    state: "Email verified, artisan verification complete",
    canSignIn: true,
  },
  {
    email: "pending.artisan@fixure.test",
    role: "artisan",
    label: "Artisan awaiting verification",
    state: "Email verified, artisan review pending",
    canSignIn: true,
  },
  {
    email: "admin@fixure.test",
    role: "admin",
    label: "Administrator",
    state: "Admin account (not publicly registrable)",
    canSignIn: true,
  },
  {
    email: "unverified@fixure.test",
    role: "customer",
    label: "Unverified email",
    state: "Sign-in blocked until email is verified",
    canSignIn: false,
  },
  {
    email: "suspended@fixure.test",
    role: "customer",
    label: "Suspended account",
    state: "Sign-in blocked with an account-suspended message",
    canSignIn: false,
  },
  {
    email: "locked@fixure.test",
    role: "customer",
    label: "Rate-limited sign-in",
    state: "Sign-in blocked with a too-many-attempts message",
    canSignIn: false,
  },
]);
