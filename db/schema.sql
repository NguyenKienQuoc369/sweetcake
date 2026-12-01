-- =====================================================================
-- SWEET Pâtisserie — PostgreSQL Schema (Neon / Supabase / Vercel Postgres)
-- Ready to apply as soon as the production database platform is finalized.
-- =====================================================================

CREATE TABLE IF NOT EXISTS sweet_products (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  payload JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sweet_orders (
  id TEXT PRIMARY KEY,
  status TEXT NOT NULL CHECK (status IN ('PROCESSING', 'CONFIRMED', 'COMPLETED', 'CANCELLED')),
  customer_phone TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  total_amount INTEGER NOT NULL,
  payload JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sweet_orders_status ON sweet_orders (status);
CREATE INDEX IF NOT EXISTS idx_sweet_orders_created_at ON sweet_orders (created_at DESC);

CREATE TABLE IF NOT EXISTS sweet_settings (
  id TEXT PRIMARY KEY DEFAULT 'default',
  payload JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
