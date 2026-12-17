<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# Fixure — Agent Guidelines

## Project Overview

**Fixure** is a full-stack artisan-booking marketplace (frontend + mock data, ready for backend handover). No real database, payments, or authentication APIs are implemented; all data flows through mock adapters or the service layer.

## Technology Stack

- **Framework**: Next.js 16.5.2 (App Router)
- **Language**: JavaScript (ESM)
- **UI**: React 19.3.1, Tailwind CSS v4, Lucide React
- **Linting**: ESLint (v10+)
- **Testing**: Vitest 5.1.2
- **Build**: `next build` (Turbopack during dev, static generation in production)
- **Env**: `NEXT_PUBLIC_AUTH_MODE` (mock|api), `NEXT_PUBLIC_API_BASE_URL`, `NEXT_PUBLIC_MARKETPLACE_MODE` (mock|api)

## Route Groups

| Group | Path Pattern | Description |
|---|---|---|
| Auth | `/login`, `/register`, `/register/customer`, `/register/artisan`, `/forgot-password`, `/reset-password`, `/verify-email`, `/auth/callback` | Authentication flows |
| Customer | `/customer/*` | Customer dashboard, bookings, search |
| Artisan | `/artisan/*` | Artisan profile, dashboard, bookings |
| Admin | `/admin/*` | Admin panel (artisans, bookings, users) |
| Marketplace | `/services/[category]`, `/artisans`, `/artisans/[id]`, `/book`, `/book/[artisanId]` | Public discovery & booking |
| Public | `/`, `/#top`, `/#services`, `/#artisans`, `/#how-it-works`, `/#trust` | Homepage & static sections |

## Key Directives

### Mock vs API Mode

- `NEXT_PUBLIC_MARKETPLACE_MODE=mock` (default): UI reads from `src/services/marketplace-mock.js` which persists seed data to `localStorage` under key `fixure.mock.marketplace.v1`. All data is clearly labelled as sample/mock; no real emails, payments, or bookings occur.
- `NEXT_PUBLIC_MARKETPLACE_MODE=api`: UI reads from `src/services/marketplace-api.js` which uses the project's `apiClient` against `NEXT_PUBLIC_API_BASE_URL`. The real backend is not yet connected; this mode is a stub for future integration.

### Auth Mode

- `NEXT_PUBLIC_AUTH_MODE=mock` (default): Uses `src/features/authentication/services/auth-mock.js` with in-memory accounts and session storage (`fixure.mock.session.v1`).
- `NEXT_PUBLIC_AUTH_MODE=api`: Uses `src/features/authentication/services/auth-api.js` against the real backend.

### Never Mix Adapters

- UI components **must** import from `@/features/marketplace/marketplace-service` — never directly from the mock or API adapters.
- The service layer routes calls based on `NEXT_PUBLIC_MARKETPLACE_MODE`.
- Similarly, auth UI imports from `@/features/authentication/services/auth-service` which selects between mock and API.

### Data Flow

1. **Pages** → `@/features/marketplace/marketplace-service` (single integration point)
2. **Service** → Either `marketplace-mock.js` or `marketplace-api.js` (configurable per env)
3. **Adapters** return plain POJOs — no React state, no refs, no framework types
4. **All mock data** is seeded in `src/features/marketplace/data/seed.js` via `buildSeedData({now})` and stored in localStorage under `fixure.mock.marketplace.v1`

### Mock Data Guarantees

When `NEXT_PUBLIC_MARKETPLACE_MODE=mock`:

- **No real emails are sent** — verification/reset links are preview URLs only.
- **No real payments are processed** — payment-status UI shows sample labels (`NOT_STARTED`, `SUCCESSFUL (sample)`, `REFUNDED (sample)`).
- **No real bookings are persisted** beyond localStorage; data vanishes if localStorage is cleared.
- **Artisan verification is simulated** — unverified artisans (`art-8`, `art-9`) cannot receive bookings until marked verified.
- **Disputes and reviews are mock** — attached to completed bookings for UI demo purposes only.
- **Admin accounts cannot register publicly** — only `admin@fixure.test` with password `FixureDemo1!` exists.

### Admin Account

- Email: `admin@fixure.test`
- Password: `FixureDemo1!`
- Role: `admin`
- Landing: `/admin`
- Must not be registerable via the public `/register` flow.

### Role Landing Paths

| Role | Landing Path |
|---|---|
| customer | `/customer` |
| artisan | `/artisan` |
| admin | `/admin` |
| guest / unauthenticated | `/` |

### Guards

- **RoleGuard** (`@/components/RoleGuard`): Wraps page content and redirects unauthorised users to `/login` or their role landing path.
- Used by: `src/app/customer/layout.js`, `src/app/artisan/layout.js`, `src/app/admin/layout.js`.

### Dashboard Shells

- `src/app/customer/layout.js` — Navbar + RoleGuard + Footer
- `src/app/artisan/layout.js` — Navbar + RoleGuard + Footer
- `src/app/admin/layout.js` — Navbar + RoleGuard + Footer

### Service Layer

- `@/features/marketplace/marketplace-service` — the only entry point for marketplace data.
- Functions: `getCategories()`, `getArtisans()`, `getArtisan(id)`, `getBookings()`, `getBooking(id)`, `addBooking()`, `updateBookingStatus()`, `addReview()`, `openDispute()`, `resolveDispute()`.
- All functions return plain POJOs.

### API Client

- `src/services/api/client.js` — central JSON API client.
- Uses `credentials: "include"` for cookies; never reads/writes tokens to browser storage.
- `NEXT_PUBLIC_API_BASE_URL` defaults to `http://localhost:4000/api`.
- Set unauthorized handler via `export function setUnauthorizedHandler(handler)` from `AuthProvider`.

### Error Handling

- `ApiError` fields: `{code, status, errors, message, isNetworkError, isRetryable}`.
- Error codes map in `src/services/api/error-handler.js`.
- Network errors have `isRetryable: true`.

### Components (Reusable Primitives)

- `FormField`, `Alert`, `SubmitButton`, `SelectField` — shared across auth and marketplace.
- `ArtisanCard` — displays artisan profile with image/initials, rating, jobs, price, CTA.
- `VerificationBadge` — shows verification status.
- `LocationSelector` — reusable location input with sample locations.
- `Navbar`, `Footer` — auth-aware navigation.

### Pages Must Not

- Call `window.location.href` to navigate internal Next.js routes — use `useRouter().push()` or `<Link />`.
- Use `<a>` tags for Next.js internal navigation (eslint: `no-html-link-for-pages`).
- Import from both mock and API adapters — pick one via the service layer.
- Claim real emails, payments, or bookings when mock mode is active.

### Tests

- All tests under `tests/` must pass with `npm test` (vitest).
- Test files importing from `@/` aliases resolve to `src/` (set in `vitest.config.mjs`).
- Mock test data must be clearly labelled; never assert real backend state.

### Lint & Build

- `npm run lint` must pass with zero errors.
- `npm run build` must complete successfully (Next.js static generation).
- `npm run test` runs the full Vitest suite.
- Temporary scripts or dirs under the project root must be removed before final checks (they break lint).

### Environment Variables

| Variable | Default | Description |
|---|---|---|
| `NEXT_PUBLIC_AUTH_MODE` | `mock` | `mock` or `api` |
| `NEXT_PUBLIC_API_BASE_URL` | `http://localhost:4000/api` | Base URL for real API calls |
| `NEXT_PUBLIC_MARKETPLACE_MODE` | `mock` | `mock` or `api` |

### Development Workflow

1. Run `npm run dev` — Turbopack dev server at `localhost:3000`.
2. Run `npm run build` to generate static pages.
3. Run `npm test` to execute Vitest suite (47 tests).
4. Run `npm run lint` to check ESLint.
5. When switching between mock and api mode, **restart the dev server** to pick up the new env config.
6. Never commit `.next/` or `node_modules/`. Keep `.env*` out of version control (they are in `.gitignore`).

### Known Limitations (Mock Mode Only)

- No real backend connectivity — all data is simulated.
- Admin account `admin@fixure.test` must be created manually (not publicly registrable).
- Unverified artisans cannot receive bookings.
- Payment UI shows sample labels only; no real money moves.
- Email verification/reset are preview URLs; no emails sent.
- Disputes and reviews are attached to mock bookings for UI demo only.
- Search/filter/sort operates on seeded mock data only.

### Roadmap (Backend Handover)

When the real backend is connected:

1. Switch `NEXT_PUBLIC_MARKETPLACE_MODE=api` and `NEXT_PUBLIC_AUTH_MODE=api`.
2. Set `NEXT_PUBLIC_API_BASE_URL` to the real backend URL.
3. The service layer will automatically route to `marketplace-api.js` / `auth-service.js`.
4. UI components require no code changes — shapes are designed to be adapter-agnostic.
5. Update `docs/BACKEND_HANDOFF.md` with the actual backend contracts.
6. Remove mock persistence (`localStorage` cleanup) once data is backend-owned.