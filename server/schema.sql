-- ============================================================
--  Stage 7: PostgreSQL / Supabase Database Schema
--  Farmer Marketplace Application
-- ============================================================

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('Buyer', 'Farmer', 'Admin')),
  location TEXT,
  farm_name TEXT,
  public_hub TEXT,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  service_radius_km INTEGER DEFAULT 25,
  status TEXT NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS crops (
  id BIGSERIAL PRIMARY KEY,
  farmer_id UUID REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  price NUMERIC(10, 2) NOT NULL CHECK (price > 0),
  unit TEXT NOT NULL DEFAULT 'kg',
  stock NUMERIC(10, 2) NOT NULL CHECK (stock >= 0),
  farm_location TEXT NOT NULL,
  public_hub TEXT,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  service_radius_km INTEGER DEFAULT 25,
  description TEXT,
  emoji TEXT DEFAULT '🌱',
  image_url TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  buyer_id UUID REFERENCES users(id) ON DELETE SET NULL,
  buyer_name TEXT NOT NULL,
  buyer_phone TEXT NOT NULL,
  delivery_address TEXT NOT NULL,
  payment_method TEXT NOT NULL,
  subtotal NUMERIC(12, 2) NOT NULL,
  delivery_fee NUMERIC(10, 2) NOT NULL DEFAULT 0,
  total NUMERIC(12, 2) NOT NULL,
  status TEXT NOT NULL DEFAULT 'Confirmed' CHECK (status IN ('Confirmed', 'Dispatched', 'Delivered', 'Cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS order_items (
  id BIGSERIAL PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  crop_id BIGINT REFERENCES crops(id) ON DELETE SET NULL,
  crop_name TEXT NOT NULL,
  farmer_name TEXT NOT NULL,
  quantity NUMERIC(10, 2) NOT NULL CHECK (quantity > 0),
  unit TEXT NOT NULL,
  price_per_unit NUMERIC(10, 2) NOT NULL,
  total_price NUMERIC(12, 2) NOT NULL,
  status TEXT NOT NULL DEFAULT 'Confirmed' CHECK (status IN ('Confirmed', 'Dispatched', 'Delivered', 'Cancelled'))
);

CREATE TABLE IF NOT EXISTS market_prices (
  id TEXT PRIMARY KEY,
  crop_name TEXT NOT NULL,
  mandi_name TEXT NOT NULL,
  location TEXT NOT NULL,
  min_price NUMERIC(10, 2) NOT NULL,
  modal_price NUMERIC(10, 2) NOT NULL,
  max_price NUMERIC(10, 2) NOT NULL,
  unit TEXT NOT NULL DEFAULT 'kg',
  observation_date DATE NOT NULL DEFAULT CURRENT_DATE,
  source TEXT
);

-- Production Security Note (Supabase / PostgreSQL RLS):
-- Enable RLS on every table and restrict:
--   • crops INSERT/UPDATE/DELETE to the owning farmer or Admin
--   • market_prices INSERT/UPDATE/DELETE to Admin users only
--   • orders SELECT/UPDATE to the buyer or farmers fulfilling items in that order
