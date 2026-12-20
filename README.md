# Fixure

Fixure connects customers with artisans for service requests, quotes and bookings.

## Base Sepolia deployment

**FixureEscrow** · Base Sepolia testnet · Chain ID `84532`

Contract address [`0xA52b7dB82b9d8105B6E80E9f54db18C454d12782`](https://sepolia.basescan.org/address/0xA52b7dB82b9d8105B6E80E9f54db18C454d12782)

[Deployment transaction](https://sepolia.basescan.org/tx/0xe4349a1ed72daa2a10d4f44cc99c3aa1d38baba6612c6a35de79d33500f6ff7f) · [Contract ABI](contracts/FixureEscrow.abi.json) · [Deployment metadata](contracts/base-sepolia.json)

The optional escrow demo uses 0.0001 test ETH per booking. It does not settle
naira invoices. The [escrow walkthrough](docs/ESCROW.md) covers wallet setup,
deposits, withdrawals, refunds and arbitration.

## Stack

- [Next.js](https://nextjs.org/) 16 (App Router, Turbopack)
- React 19
- JavaScript (no TypeScript)
- Tailwind CSS 4
- [Lucide React](https://lucide.dev/) icons
- ESLint (`eslint-config-next`)
- [Vitest](https://vitest.dev/) for unit tests

## Getting started

```bash
npm ci
cp .env.example .env.local   # optional; mock auth is the default
npm run dev                  # start the development server
npm run build                # production build
npm run start                # run the production build
npm run lint                 # run ESLint
npm test                     # run Vitest
```

Open [http://localhost:3000](http://localhost:3000) in the browser.

## Authentication routes

| Route | Purpose |
| --- | --- |
| `/login` | Sign in with email/password, Remember me, forgot-password link, preview accounts |
| `/register` | "How would you like to use Fixure?" customer or artisan choice |
| `/register/customer` | Customer registration |
| `/register/artisan` | Artisan registration with professional fields |
| `/forgot-password` | Request a password reset link |
| `/reset-password?token=...` | Choose a new password using a reset token |
| `/verify-email` | Pending verification, verifying, success, invalid/expired, resend + cooldown |
| `/auth/callback` | Reserved callback route for a future provider integration (not connected) |

Administrators are provisioned by the backend and cannot register publicly.

## Authentication architecture

```text
src/
  context/AuthContext.jsx                 Session state + login/logout/register/refresh
  hooks/useAuth.js                        Consumer hook
  lib/auth/auth-config.js                 Public env config and session hints
  lib/auth/session.js                     Session state derivation helpers
  services/api/
    client.js                             Single fetch boundary, cookies, timeouts, 401 handling
    endpoints.js                          Proposed endpoint paths
    error-handler.js                      ApiError, safe messages, normalization
  features/authentication/
    components/                           Auth shell, forms, fields, alerts, state screens
    hooks/useAuthForm.js                  Shared form controller (validation, loading, errors)
    schemas/validators.js                 Reusable validation schemas
    services/auth-service.js              Chooses exactly one adapter
    services/auth-api.js                  Real cookie-based API adapter
    services/auth-mock.js                 In-browser mock adapter (development only)
    constants/                            Roles, routes, categories, nav, mock accounts
    utils/form-helpers.js                 Safe redirects and display helpers
```

- UI components never call `fetch()` directly.
- The real API adapter and mock adapter are separate files with identical
  function names and return shapes.
- No auth token or password is stored in `localStorage` or `sessionStorage`. In
  API mode, sessions are expected to use backend-managed HttpOnly cookies with
  `credentials: "include"`.
- `AuthContext` exposes the user, `role`, `isAuthenticated`, `isEmailVerified`,
  `isAccountActive`, `isArtisanVerified`, and auth actions. The homepage navbar
  is session-aware: customers, artisans (verified or pending) and guests each
  get appropriate navigation, and signed-in users can sign out from the account
  menu.

### Environment variables

| Variable | Default | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_AUTH_MODE` | `mock` | `mock` for the in-browser adapter, `api` for the real HTTP adapter |
| `NEXT_PUBLIC_API_BASE_URL` | `http://localhost:4000/api` | API base URL used in `api` mode |

These are public build-time values. Never put secrets in `NEXT_PUBLIC_*`
variables. See [`.env.example`](.env.example).

### Mock authentication (default)

Mock mode is clearly labelled in the UI. No emails are sent and no real account
is created; preview links are shown instead. Demo accounts use the password
`FixureDemo1!`:

| Email | Role / state |
| --- | --- |
| `customer@fixure.test` | Active verified customer |
| `artisan@fixure.test` | Verified artisan |
| `pending.artisan@fixure.test` | Email verified, artisan verification pending |
| `unverified@fixure.test` | Email not verified (login blocked until verified) |
| `suspended@fixure.test` | Suspended account |
| `locked@fixure.test` | Rate-limited sign-in |

Mock state lives in memory and resets on a full page reload (only the active
mock session reference for a seeded user is kept in `sessionStorage`).

### Backend integration

The complete endpoint contract, payloads, response envelopes, error codes,
cookie/session requirements, email verification and recovery flows, and the
mock-to-real switch checklist live in
[`docs/AUTHENTICATION-INTEGRATION.md`](docs/AUTHENTICATION-INTEGRATION.md).

To use a real backend: set `NEXT_PUBLIC_AUTH_MODE=api` and
`NEXT_PUBLIC_API_BASE_URL`, then restart/rebuild. No form or page code needs to
change if the backend follows the documented contract.

## Project structure

```text
public/
  logo.svg            Primary logo lockup (mark + wordmark)
  logo-mark.svg       Standalone F symbol
  favicon.svg         Favicon
  images/             Reserved for future imagery
docs/
  AUTHENTICATION-INTEGRATION.md
src/
  app/
    layout.js         Root layout, fonts, metadata and AuthProvider
    page.js           Homepage composition
    globals.css       Design tokens and base styles
    icon.svg          App icon / favicon served by Next.js
    (auth)/           Login, registration, recovery, verification, callback routes
  components/         Homepage components (Navbar, HeroSection, Footer, etc.)
  context/            AuthContext
  hooks/              useAuth
  lib/auth/           Auth config and session helpers
  services/api/       API client, endpoints, error handler
  features/authentication/  Auth components, hooks, schemas, services, constants, utils
  data/               Homepage service categories and sample artisans
tests/                Vitest suites for validators, API client/adapters and mock auth
```

## Brand foundation

- **Palette:** Deep Navy `#172B3A`, Warm Ivory `#F8F7F2`, Trust Teal `#1D9A8A`,
  Soft Teal `#E5F4F0`, Warm Orange `#F29A57`, Main Text `#263238`,
  Secondary Text `#73808A`, Border `#E8EAE7`. Semantic danger colours were added
  for authentication errors.
- **Typography:** Fraunces (display headings) and Plus Jakarta Sans (body/UI),
  loaded through `next/font/google`.
- **Logo:** An F monogram whose middle arm ends in a hex nut — a nod to tools,
  sockets and precision work. Assets live in `public/` (`logo.svg`,
  `logo-mark.svg`, `favicon.svg`).

## What is functional vs. demo-only

Functional: responsive homepage and auth pages, mobile navigation, session-aware
navbar/account menu, customer and artisan registration with validation, login
with Remember me, all documented error states, mock email verification with
resend cooldown, forgot/reset password flows, password visibility toggles,
strength meter, safe post-auth redirects, and the real/mock auth adapter
switch.

**Marketplace features (Milestone 3 — implemented with mock data):**

- Customer discovery: `/services/[category]`, `/artisans`, `/artisans/[id]`.
- Booking flow: `/book`, `/book/[artisanId]`.
- Customer dashboard: `/customer` — bookings, stats.
- Artisan dashboard: `/artisan` — jobs, stats, verification status.
- Admin dashboard: `/admin` — marketplace overview, artisan registry, booking summary.
- Functional search/filter/sort on `/artisans` (by name, location, category, sort by rating/jobs/reviews).
- Reusable `LocationSelector` component.
- `RoleGuard` protects dashboard routes by role.
- Payment-status UI with sample labels (NOT_STARTED, SUCCESSFUL (sample), etc.).
- Reviews and disputes attached to completed bookings (mock).
- Admin account `admin@fixure.test` / `FixureDemo1!` — not publicly registrable.

Demo-only in this milestone: the whole mock authentication adapter (accounts,
sessions, preview email links, demo credentials), homepage search and artisan
matching, booking buttons, sample artisan profiles, social links and contact
details. There is no real backend, database, email delivery, artisan
verification workflow, payment processing, or dispute resolution.

See `docs/BACKEND_HANDOFF.md` for frontend–backend contracts and the
migration checklist.

## Images

Artisan cards currently use initials avatars, and the hero uses a product-UI
preview card instead of photography. Real artisan/hero photography is intended
to be added in a later pass.
