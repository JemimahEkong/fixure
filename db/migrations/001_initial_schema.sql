-- Fixure Production PostgreSQL Schema (Migration 001)
-- Safe to run idempotently on Neon PostgreSQL 16/17

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Service Categories (canonical 7 + other)
CREATE TABLE IF NOT EXISTS service_categories (
  slug TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0
);

INSERT INTO service_categories (slug, name, description, sort_order) VALUES
  ('plumbing', 'Plumbing', 'Leaks, pipes, taps, toilets, water heaters, and drain clearing.', 1),
  ('electrical', 'Electrical Repairs', 'Fault finding, wiring, sockets, breakers, inverters, and lighting.', 2),
  ('ac-repairs', 'AC Repairs', 'AC servicing, gas refilling, cooling faults, and new unit installation.', 3),
  ('painting', 'Painting', 'Interior and exterior painting, wall screeding, and touch-ups.', 4),
  ('carpentry', 'Carpentry', 'Doors, wardrobes, shelving, roofing woodwork, and furniture assembly.', 5),
  ('cleaning', 'Cleaning', 'Deep home cleaning, post-renovation, and move-in/move-out cleaning.', 6),
  ('mechanics', 'Mechanics', 'Vehicle diagnostics, brake repair, servicing, and emergency fixes.', 7),
  ('other', 'Other home services', 'General handyman and specialized home maintenance.', 8)
ON CONFLICT (slug) DO NOTHING;

-- 2. Users (unified UUID identity across auth, bookings, profiles, and admin)
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL DEFAULT '',
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('customer', 'artisan', 'admin')),
  email_verified BOOLEAN NOT NULL DEFAULT FALSE,
  account_status TEXT NOT NULL DEFAULT 'active' CHECK (account_status IN ('active', 'suspended', 'disabled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email_lower ON users (LOWER(email));
CREATE INDEX IF NOT EXISTS idx_users_role ON users (role);

-- 3. Sessions (HttpOnly opaque token stored as SHA-256 hash)
CREATE TABLE IF NOT EXISTS sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  remember_me BOOLEAN NOT NULL DEFAULT FALSE,
  expires_at TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ,
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions (user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_expires_at ON sessions (expires_at);

-- 4. Single-use Auth Tokens (email verification & password reset)
CREATE TABLE IF NOT EXISTS auth_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  purpose TEXT NOT NULL CHECK (purpose IN ('email_verification', 'password_reset')),
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_auth_tokens_user_purpose ON auth_tokens (user_id, purpose);
CREATE INDEX IF NOT EXISTS idx_auth_tokens_expires_at ON auth_tokens (expires_at);

-- 5. Serverless-safe DB Rate Limiting
CREATE TABLE IF NOT EXISTS auth_rate_limits (
  rate_key TEXT PRIMARY KEY,
  attempts INTEGER NOT NULL DEFAULT 0,
  window_start TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  locked_until TIMESTAMPTZ
);

-- 6. Customer Profiles
CREATE TABLE IF NOT EXISTS customer_profiles (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  default_location TEXT NOT NULL DEFAULT 'Lagos',
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Artisan Profiles
CREATE TABLE IF NOT EXISTS artisan_profiles (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  business_name TEXT,
  primary_service_category TEXT NOT NULL REFERENCES service_categories(slug) DEFAULT 'plumbing',
  service_location TEXT NOT NULL DEFAULT 'Lagos',
  bio TEXT NOT NULL DEFAULT '',
  starting_price TEXT NOT NULL DEFAULT '₦10,000/hr',
  tone TEXT NOT NULL DEFAULT 'teal',
  avatar_url TEXT,
  specialties TEXT[] NOT NULL DEFAULT '{}',
  verification_status TEXT NOT NULL DEFAULT 'PENDING' CHECK (
    verification_status IN (
      'NOT_SUBMITTED',
      'PENDING',
      'UNDER_REVIEW',
      'VERIFIED',
      'REJECTED',
      'MORE_INFORMATION_REQUIRED'
    )
  ),
  artisan_verified BOOLEAN NOT NULL DEFAULT FALSE,
  verification_notes TEXT,
  verified_by UUID REFERENCES users(id) ON DELETE SET NULL,
  verified_at TIMESTAMPTZ,
  rating_avg NUMERIC(3,2) NOT NULL DEFAULT 0.00,
  completed_jobs_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_artisan_profiles_category ON artisan_profiles (primary_service_category);
CREATE INDEX IF NOT EXISTS idx_artisan_profiles_verified ON artisan_profiles (artisan_verified);

-- 8. Private Artisan Verification Documents (only owner + admin can read)
CREATE TABLE IF NOT EXISTS artisan_verification_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  artisan_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  document_type TEXT NOT NULL CHECK (document_type IN ('PASSPORT', 'NATIONAL_ID', 'DRIVERS_LICENCE', 'TRADE_CERTIFICATE')),
  file_name TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  file_size INTEGER NOT NULL,
  storage_data TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_verification_docs_artisan ON artisan_verification_documents (artisan_id);

-- 9. Bookings (full 12-state lifecycle + direct MVP payment + Paystack/Flutterwave ready columns)
CREATE TABLE IF NOT EXISTS bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  artisan_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  service_category TEXT NOT NULL REFERENCES service_categories(slug),
  service_type TEXT NOT NULL DEFAULT '',
  job_description TEXT NOT NULL DEFAULT '',
  service_location TEXT NOT NULL,
  preferred_date TEXT,
  status TEXT NOT NULL DEFAULT 'REQUESTED' CHECK (
    status IN (
      'REQUESTED',
      'ACCEPTED',
      'REJECTED',
      'QUOTE_SUBMITTED',
      'AWAITING_CUSTOMER_APPROVAL',
      'CONFIRMED',
      'ARTISAN_ON_THE_WAY',
      'IN_PROGRESS',
      'AWAITING_CUSTOMER_CONFIRMATION',
      'COMPLETED',
      'CANCELLED',
      'DISPUTED'
    )
  ),
  payment_mode TEXT NOT NULL DEFAULT 'DIRECT_ON_COMPLETION' CHECK (
    payment_mode IN ('DIRECT_ON_COMPLETION', 'PAYSTACK', 'FLUTTERWAVE')
  ),
  payment_status TEXT NOT NULL DEFAULT 'NOT_STARTED' CHECK (
    payment_status IN ('NOT_STARTED', 'PENDING', 'PROCESSING', 'SUCCESSFUL', 'FAILED', 'REFUNDED')
  ),
  payment_provider TEXT,
  payment_reference TEXT,
  estate_gate_code TEXT,
  diagnosis_photo_url TEXT,
  diagnosis_summary TEXT,
  before_photo_url TEXT,
  after_photo_url TEXT,
  estimated_completion TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_bookings_customer ON bookings (customer_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_bookings_artisan ON bookings (artisan_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings (status);

-- 10. Quotations (itemized labor + materials, validity window)
CREATE TABLE IF NOT EXISTS quotations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL UNIQUE REFERENCES bookings(id) ON DELETE CASCADE,
  artisan_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  labor_amount INTEGER NOT NULL DEFAULT 0 CHECK (labor_amount >= 0),
  materials_amount INTEGER NOT NULL DEFAULT 0 CHECK (materials_amount >= 0),
  amount INTEGER NOT NULL CHECK (amount > 0),
  currency TEXT NOT NULL DEFAULT 'NGN',
  notes TEXT NOT NULL DEFAULT '',
  valid_until TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL DEFAULT 'SUBMITTED' CHECK (
    status IN ('SUBMITTED', 'ACCEPTED', 'REJECTED', 'CLARIFICATION_REQUESTED')
  ),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_quotations_artisan ON quotations (artisan_id);

-- 11. Booking Status History (audit trail)
CREATE TABLE IF NOT EXISTS booking_status_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  from_status TEXT,
  to_status TEXT NOT NULL,
  changed_by UUID REFERENCES users(id) ON DELETE SET NULL,
  note TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_booking_history_booking ON booking_status_history (booking_id, created_at ASC);

-- 12. Reviews (one per completed booking)
CREATE TABLE IF NOT EXISTS reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL UNIQUE REFERENCES bookings(id) ON DELETE CASCADE,
  artisan_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  customer_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_reviews_artisan ON reviews (artisan_id, created_at DESC);

-- 13. Disputes
CREATE TABLE IF NOT EXISTS disputes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL UNIQUE REFERENCES bookings(id) ON DELETE CASCADE,
  artisan_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  customer_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  opened_by UUID REFERENCES users(id) ON DELETE SET NULL,
  reason TEXT NOT NULL,
  details TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'OPEN' CHECK (
    status IN ('OPEN', 'UNDER_REVIEW', 'AWAITING_INFORMATION', 'RESOLVED', 'REJECTED', 'CLOSED')
  ),
  resolution_note TEXT,
  resolved_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_disputes_status ON disputes (status);

-- 14. AI Telesales / Voice Dispatch Sessions
CREATE TABLE IF NOT EXISTS telesales_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  channel TEXT NOT NULL DEFAULT 'web_voice' CHECK (channel IN ('web_voice', 'web_chat')),
  transcript JSONB NOT NULL DEFAULT '[]'::jsonb,
  detected_category TEXT,
  detected_location TEXT,
  urgency TEXT NOT NULL DEFAULT 'standard',
  estimated_min_ngn INTEGER,
  estimated_max_ngn INTEGER,
  booking_id UUID REFERENCES bookings(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
