# Fixure API and deployment

## Running the backend

1. Install dependencies with `npm ci --legacy-peer-deps`. Copy `.env.example` to
   `.env.local` and replace placeholders. Use a dedicated Neon PostgreSQL database.
2. Set `DATABASE_URL`, `APP_URL` (the canonical HTTPS origin in production),
   and either SMTP credentials or `RESEND_API_KEY` and a verified `RESEND_FROM_EMAIL`.
   Remove unused provider settings. SMTP takes priority. Without a provider users
   cannot receive verification or reset links.
3. Run `npm run db:migrate` against the intended database before serving requests.
   To create an administrator, set private `FIXURE_ADMIN_EMAIL` and
   `FIXURE_ADMIN_PASSWORD` (16+ characters) and run
   `npm run db:migrate -- --seed-admin` once. Remove the bootstrap variables.
   Existing accounts are unchanged. Rotate any administrator password seeded by
   earlier versions and invalidate old sessions before going live.
4. Set `NEXT_PUBLIC_AUTH_MODE=api`, `NEXT_PUBLIC_MARKETPLACE_MODE=api` and
   `NEXT_PUBLIC_API_BASE_URL=/api` before building. Configure the same values
   and server secrets in Vercel production settings. Rebuild after changing modes.
   Use separate databases for previews. Never use demo accounts in production.
5. Run `npm test`, `npm run lint`, `npm run build` and `npm start`. Verify signup,
   email delivery, login, artisan approval, booking, quote, completion and dispute
   handling against a test database before switching live traffic.

## Current HTTP contract

Paths below are relative to `/api`. Success returns `{success, message, data}`.
Failures return `{success:false, code, message, errors?}`. Use the session cookie
through the existing service adapters. Demo storage is separate and never imported.

- Auth uses GET `/auth/me` and POST under `/auth/` for `register/customer`,
  `register/artisan`, `login`, `logout`, `refresh`, `forgot-password`,
  `reset-password`, `verify-email` and `resend-verification`.
- Marketplace uses GET under `/marketplace/` for `categories`, `artisans`,
  `artisans/:id`, `customers`, `bookings`, `bookings/:id` and protected
  `uploads/:id`. Customer lookup uses the role-scoped list. Only admins see all customers.
- PATCH `artisans/:id` edits a profile. POST and PATCH `artisans/verification`
  submit documents and record admin decisions respectively.
- GET `bookings` accepts status, customerId and artisanId within session scope.
  Supplying page or limit adds total, page and pages to the response. Pages start
  at 1 and limit defaults to 20 with a maximum of 100. Omitting both returns all
  matching rows for existing dashboards.
- POST `bookings` creates a request. PATCH `bookings/:id` changes status.
  POST to `bookings/:id/quote`, `bookings/:id/reviews` or `bookings/:id/disputes`.
  Admins PATCH `disputes/:id` under the marketplace prefix.

Payments are direct between customer and artisan. No escrow contract, automatic
refunds or payment processor is connected.

---

# Historical frontend proposal

The following design predates the implementation. Use the routes above where they differ.

## 1. Authentication Contract

### Existing Frontend Contracts (already implemented, mock-mode only)

| Endpoint | Method | Path | Description |
|---|---|---|---|
| `registerCustomer` | POST | `/auth/register/customer` | Register a new customer account. In mock mode, creates account in memory + sends preview verification URL. |
| `registerArtisan` | POST | `/auth/register/artisan` | Register a new artisan account. Requires `businessName`, `primaryServiceCategory`, `serviceLocation`. In mock mode, same as customer + artisan-specific fields. |
| `login` | POST | `/auth/login` | Authenticate with email/password. In mock mode, checks in-memory credentials. |
| `logout` | POST | `/auth/logout` | Clear session. In mock mode, clears sessionStorage. |
| `me` | GET | `/auth/me` | Get current user session. In mock mode, reads sessionStorage. |
| `refresh` | GET | `/auth/refresh` | Refresh session expiry. In mock mode, extends session TTL. |
| `forgotPassword` | POST | `/auth/forgot-password` | Request password reset. In mock mode, returns preview reset URL (no email sent). |
| `resetPassword` | POST | `/auth/reset-password` | Reset password with token. In mock mode, updates in-memory credentials. |
| `verifyEmail` | GET | `/auth/verify-email` | Verify email with token. In mock mode, marks account verified in memory. |
| `callback` | GET | `/auth/callback` | OAuth callback (not implemented in mock). |

### Proposed Backend Endpoints

| Endpoint | Method | Request Body | Response | Notes |
|---|---|---|---|---|
| `/api/auth/register-customer` | POST | `{ email, password, firstName, lastName, phone, termsAccepted }` | `{ user, requiresEmailVerification, message }` | Backend sends verification email; frontend shows preview URL in mock mode. |
| `/api/auth/register-artisan` | POST | `{ email, password, firstName, lastName, phone, businessName, primaryServiceCategory, serviceLocation, termsAccepted }` | `{ user, requiresEmailVerification, message }` | Backend verifies artisan review; frontend may mark `artisanVerified: false` pending. |
| `/api/auth/login` | POST | `{ email, password }` | `{ user, message, meta: { mock: boolean } }` | Backend issues HttpOnly cookie or bearer token. |
| `/api/auth/me` | GET | — | `{ user, status }` | Returns current authenticated user. |
| `/api/auth/refresh` | GET | — | `{ user, newExpiry }` | Extend session expiry. |
| `/api/auth/forgot-password` | POST | `{ email }` | `{ message, meta: { resetUrl } }` | Backend generates reset token; frontend shows preview URL in mock mode. |
| `/api/auth/reset-password` | POST | `{ token, newPassword, confirmPassword }` | `{ message }` | Backend validates token and updates password. |
| `/api/auth/verify-email` | GET | `{ token }` | `{ user, message }` | Backend marks email verified. |
| `/api/auth/logout` | POST | — | `{ message }` | Backend clears cookie/session. |

### Auth Enum Contracts (proposed)

| Enum | Values | Frontend Usage |
|---|---|---|
| `USER_ROLES` | `customer`, `artisan`, `admin` | Routing, navigation, role guards. |
| `ACCOUNT_STATUS` | `active`, `suspended`, `disabled` | Account eligibility checks. |
| `EMAIL_VERIFIED` | `true`, `false` | Sign-in eligibility (`canSignIn`). |
| `LOGIN_STATUS` | `success`, `failed`, `rate_limited`, `account_suspended` | UI feedback after login attempts. |

### Auth Dependencies for Backend

- User table with columns: `id`, `email`, `password_hash`, `first_name`, `last_name`, `role`, `account_status`, `email_verified`, `artisan_verified`, `business_name`, `primary_service_category`, `service_location`, `created_at`, `last_login_at`.
- Email verification tokens with TTL.
- Password reset tokens with TTL.
- Login attempt tracking (rate limiting).
- Artisan verification review queue (admin decides to verify/reject).

## 2. Marketplace Contract

### Existing Frontend Contracts (mock-mode only — data source: `src/features/marketplace/data/seed.js`)

All marketplace data is seeded via `buildSeedData({now})` and stored under `fixure.mock.marketplace.v1` in localStorage. The seed includes:

- **14 artisans**: 12 verified (`art-1` through `art-7`, `art-10` through `art-14`), 2 pending verification (`art-8` = priya-nair, `art-9` = ethan coleman).
- **7 categories**: `plumbing`, `electrical`, `ac-repairs`, `painting`, `carpentry`, `cleaning`, `mechanics`.
- **2 customers**: `customer-1` (Tolu Adeyemi), `customer-2` (Ellen Ruiz).
- **21 bookings** covering all statuses: `REQUESTED`, `ACCEPTED`, `QUOTE_SUBMITTED`, `AWAITING_CUSTOMER_APPROVAL`, `CONFIRMED`, `ARTISAN_ON_THE_WAY`, `IN_PROGRESS`, `AWAITING_CUSTOMER_CONFIRMATION`, `COMPLETED`, `CANCELLED`, `DISPUTED`.
- **3 reviews** (ratings 5, 4, 3) attached to completed bookings.
- **2 disputes** (reasons: `QUALITY_ISSUE`, `WORK_NOT_COMPLETED`) on completed bookings.
- **Baseline stats**: totalArtisans=14, verifiedArtisans=12, pendingVerificationArtisans=2, totalBookings=21, totalCompletedBookings=2, totalCancelledBookings=2, totalDisputedBookings=1, averageRating≈4.2.

### Proposed Backend Endpoints (Marketplace)

| Endpoint | Method | Path | Description |
|---|---|---|---|
| `/api/marketplace/categories` | GET | — | Return the 7 canonical service categories with slug, name, description, commonJobs, artworkTone. |
| `/api/marketplace/artisans` | GET | `{ categorySlug?, status?, customerId?, artisanId?, sortBy? }` | Paginated list of artisans with full profile data. |
| `/api/marketplace/artisan/:id` | GET | — | Single artisan profile by ID. |
| `/api/marketplace/customers` | GET | — | List of all registered customers (admin only). |
| `/api/marketplace/customers/:id` | GET | — | Single customer by ID. |
| `/api/marketplace/bookings` | GET | `{ status?, artisanId?, customerId?, page?, limit? }` | Paginated list of bookings with full details. |
| `/api/marketplace/bookings/:id` | GET | — | Single booking by ID. |
| `/api/marketplace/bookings` | POST | `{ customerId, artisanId, serviceCategory, serviceLocation, ... }` | Create new booking. Returns booking ID and initial status (`REQUESTED`). |
| `/api/marketplace/bookings/:id` | PATCH | `{ status }` | Update booking status. Valid transitions: REQUESTED→ACCEPTED/REJECTED, ACCEPTED→QUOTE_SUBMITTED, QUOTE_SUBMITTED→AWAITING_CUSTOMER_APPROVAL, etc. |
| `/api/marketplace/bookings/:id/quote` | POST | `{ amount, currency, validUntil }` | Attach quote to a booking at `QUOTE_SUBMITTED` status. |
| `/api/marketplace/bookings/:id/reviews` | POST | `{ rating, comment }` | Attach review to a COMPLETED booking. Backend validates that only the booked customer can review. |
| `/api/marketplace/bookings/:id/disputes` | POST | `{ reason }` | Open a dispute on a booking. Valid reasons: `WORK_NOT_COMPLETED`, `QUALITY_ISSUE`, `DAMAGE`, `SAFETY_CONCERN`, `COST_DISAGREEMENT`, `OTHER`. |
| `/api/disputes/:id` | PATCH | `{ status, resolvedAt }` | Resolve a dispute. Status: `RESOLVED`, `REJECTED`, `CLOSED`. |

### Marketplace Enum Contracts (proposed — documented in `src/features/marketplace/constants/marketplace.js`)

These frontend enums are the **proposed contracts** to align with backend enums without changing component logic if the metadata table is updated.

| Enum | Values | Frontend Meta |
|---|---|---|
| `BOOKING_STATUS` | `REQUESTED`, `ACCEPTED`, `REJECTED`, `QUOTE_SUBMITTED`, `AWAITING_CUSTOMER_APPROVAL`, `CONFIRMED`, `ARTISAN_ON_THE_WAY`, `IN_PROGRESS`, `AWAITING_CUSTOMER_CONFIRMATION`, `COMPLETED`, `CANCELLED`, `DISPUTED` | `BOOKING_STATUS_META` provides `label`, `tone`, `description`, `step` for each status. |
| `QUOTE_STATUS` | `SUBMITTED`, `ACCEPTED`, `REJECTED`, `CLARIFICATION_REQUESTED` | `QUOTE_STATUS_META` provides `label`, `tone`. |
| `VERIFICATION_STATUS` | `NOT_SUBMITTED`, `PENDING`, `UNDER_REVIEW`, `VERIFIED`, `REJECTED`, `MORE_INFORMATION_REQUIRED` | `VERIFICATION_STATUS_META` provides `label`, `tone`. |
| `DISPUTE_STATUS` | `OPEN`, `UNDER_REVIEW`, `AWAITING_INFORMATION`, `RESOLVED`, `REJECTED`, `CLOSED` | `DISPUTE_STATUS_META` provides `label`, `tone`, `description`. |
| `DISPUTE_REASONS` | `WORK_NOT_COMPLETED`, `QUALITY_ISSUE`, `DAMAGE`, `SAFETY_CONCERN`, `COST_DISAGREEMENT`, `OTHER` | List of valid dispute reasons. |
| `PAYMENT_STATUS` | `NOT_STARTED`, `PENDING`, `PROCESSING`, `SUCCESSFUL`, `FAILED`, `REFUNDED` | `PAYMENT_STATUS_META` provides `label`, `tone`. Frontend shows "Successful (sample)" in mock mode. |
| `IDENTITY_DOCUMENT_TYPES` | `PASSPORT`, `NATIONAL_ID`, `DRIVERS_LICENCE` | Types accepted for artisan identity verification. |
| `QUOTE_VALIDITY_DAYS` | `[3, 7, 14, 30]` | How many days a quote remains valid. |
| `TIME_SLOTS` | `["08:00", "09:00", ..., "17:00"]` | Available time slots for scheduling. |
| `ARTISAN_SORT_OPTIONS` | `rating`, `completedJobs`, `reviews` | Sort dropdown options in UI. |
| `REVIEW_RATING_LABELS` | `1: "Poor", 2: "Fair", 3: "Good", 4: "Very good", 5: "Excellent"` | Rating label mapping. |

### Marketplace Dependencies for Backend

- **Artisan table**: `id`, `user_id`, `business_name`, `primary_service_category`, `service_location`, `artisan_verified`, `verification_status`, `verification_reviewed_at`, `verification_reviewer_id`, `rating`, `completed_jobs`, `starting_price`, `tone`, `created_at`.
- **Booking table**: `id`, `artisan_id`, `customer_id`, `service_category`, `service_location`, `status`, `quote_amount`, `quote_currency`, `quote_valid_until`, `progress_steps` (array), `estimated_completion`, `payment_status`, `payment_id`, `created_at`, `updated_at`.
- **Review table**: `id`, `booking_id`, `artisan_id`, `customer_id`, `rating`, `comment`, `created_at`.
- **Dispute table**: `id`, `booking_id`, `artisan_id`, `customer_id`, `reason`, `status`, `created_at`, `resolved_at`, `resolved_by`, `resolution_notes`.
- **Category table**: `slug`, `name`, `short_description`, `description`, `common_jobs`, `artwork_tone`.
- **Payment provider integration**: Optional — frontend currently shows payment-status UI with sample labels only (`NOT_STARTED`, `SUCCESSFUL (sample)`, `FAILED`, `REFUNDED (sample)`). Backend would integrate with a real payment provider (Stripe, PayPal, etc.) and update `payment_status` accordingly.
- **Email service**: Transactional emails for user registration verification, password reset, booking confirmations, dispute notifications. In mock mode, these are preview URLs only.

## 3. Discrepancies & Open Issues

| Item | Frontend State | Backend Required | Notes |
|---|---|---|---|
| Artisan verification | Frontend shows `artisanVerified: true/false`; unverified artisans cannot receive bookings. | Backend must implement verification review workflow (admin approves/rejects). |
| Payment processing | Frontend shows `PAYMENT_STATUS_META` with sample labels only. | Backend integrates payment provider (Stripe/PayPal) and updates `payment_status` on bookings. |
| Dispute resolution | Frontend shows `DISPUTE_STATUS_META` with OPEN/RESOLVED/REJECTED/CLOSED. | Backend implements dispute review workflow, refunds, and resolution notes. |
| Quote validity | Frontend uses `QUOTE_VALIDITY_DAYS = [3, 7, 14, 30]`. | Backend enforces quote expiry; after expiry, booking reverts to REQUESTED or artisan must re-quote. |
| Customer cancellation | Frontend defines `CUSTOMER_CANCELLABLE_STATUSES`. | Backend implements cancellation API and refund logic. |
| Real email sending | Not implemented — preview URLs only. | Backend SMTP/transactional service required. |
| Real scheduler / time slots | Frontend shows fixed `TIME_SLOTS`. | Backend may provide dynamic availability per artisan. |
| Category artwork | Frontend uses `artworkTone` for color theming. | Backend may provide custom artwork URLs per category. |

## 4. Migration Checklist (Mock → API)

1. Set `NEXT_PUBLIC_MARKETPLACE_MODE=api` and `NEXT_PUBLIC_API_BASE_URL=<backend-url>` in `.env`.
2. Set `NEXT_PUBLIC_AUTH_MODE=api` (if using real auth).
3. Run `npm run build` to regenerate client modules.
4. Verify that `npm run lint` and `npm test` still pass.
5. Update `docs/BACKEND_HANDOFF.md` with actual backend endpoint URLs and auth schema.
6. Remove mock localStorage data or migrate to backend-owned tables.
7. Test all booking flows end-to-end: search → quote → confirm → complete → review → dispute (if needed).
8. Validate that admin routes (`/admin/*`) require admin-auth guards.
9. Verify that unverified artisans cannot be booked in the API mode.
10. Disconnect/remove `services/marketplace-mock.js` and `services/auth-mock.js` once backend is confirmed working.

## 5. Frontend–Backend Communication Patterns

- **All API calls** go through `src/services/api/client.js` which handles:
  - `credentials: "include"` for cookie-based sessions.
  - `Content-Type: application/json` for POST/PATCH bodies.
  - Error normalization via `normalizeApiError` → `ApiError` with `{code, status, errors, message, isNetworkError, isRetryable}`.
  - Automatic 401 handling via `unauthorizedHandler` (clears AuthContext session).
- **GraphQL is NOT used** — REST JSON over HTTP.
- **Response shapes** must match the frontend contracts in `src/features/marketplace/constants/marketplace.js` and `docs/BACKEND_HANDOFF.md`.
- **Pagination** (if implemented) should use `page` and `limit` query params, returning `{ data, total, page, pages }`.
- **Error responses** should include machine-readable `code` and human-readable `message` fields.