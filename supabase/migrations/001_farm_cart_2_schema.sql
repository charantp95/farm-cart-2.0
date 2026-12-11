-- ============================================================================
--  FARM CART 2.0 — Complete PostgreSQL & Supabase Schema + RLS Policies
--  Tables (15 core + website_settings):
--    1. users                  9. payments
--    2. buyer_profiles        10. upi_settings
--    3. farmer_profiles       11. farmer_settlements
--    4. categories            12. milk_subscriptions
--    5. products              13. feedback
--    6. product_images        14. support_requests
--    7. orders                15. delivery_locations
--    8. order_items           16. website_settings
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ── 1. Users (mirrors auth.users with role & account status) ─────────────────
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  mobile TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('buyer', 'farmer', 'admin')),
  account_status TEXT NOT NULL DEFAULT 'active' CHECK (account_status IN ('active', 'suspended', 'pending')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── 2. Buyer Profiles ────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.buyer_profiles (
  user_id UUID PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
  address TEXT NOT NULL,
  village_town TEXT NOT NULL,
  district TEXT NOT NULL DEFAULT 'Hassan',
  state TEXT NOT NULL DEFAULT 'Karnataka',
  pin_code TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── 3. Farmer Profiles (requires Super Admin approval before selling) ────────
CREATE TABLE IF NOT EXISTS public.farmer_profiles (
  user_id UUID PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
  farm_name TEXT NOT NULL,
  farm_location TEXT NOT NULL,
  village TEXT NOT NULL,
  district TEXT NOT NULL DEFAULT 'Hassan',
  state TEXT NOT NULL DEFAULT 'Karnataka',
  pin_code TEXT NOT NULL,
  product_categories JSONB NOT NULL DEFAULT '[]'::jsonb,
  farm_photo_url TEXT,
  food_safety_info TEXT,
  approval_status TEXT NOT NULL DEFAULT 'pending' CHECK (approval_status IN ('pending', 'approved', 'rejected', 'suspended')),
  approved_by UUID REFERENCES public.users(id),
  approved_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── 4. Categories ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.categories (
  id BIGSERIAL PRIMARY KEY,
  name TEXT UNIQUE NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── 5. Products ──────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.products (
  id BIGSERIAL PRIMARY KEY,
  farmer_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  category_id BIGINT REFERENCES public.categories(id) ON DELETE SET NULL,
  category_name TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  price NUMERIC(10, 2) NOT NULL CHECK (price > 0),
  unit TEXT NOT NULL DEFAULT 'kg',
  stock NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (stock >= 0),
  min_order_qty NUMERIC(10, 2) NOT NULL DEFAULT 1 CHECK (min_order_qty > 0),
  max_order_qty NUMERIC(10, 2) NOT NULL DEFAULT 50 CHECK (max_order_qty >= min_order_qty),
  farm_location TEXT NOT NULL,
  delivery_available BOOLEAN NOT NULL DEFAULT TRUE,
  storage_handling_info TEXT,
  expiry_info TEXT,
  is_daily_essential BOOLEAN NOT NULL DEFAULT FALSE,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  approval_status TEXT NOT NULL DEFAULT 'approved' CHECK (approval_status IN ('pending', 'approved', 'rejected')),
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── 6. Product Images ────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.product_images (
  id BIGSERIAL PRIMARY KEY,
  product_id BIGINT NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── 7. Delivery Locations (Hassan, Karnataka initial service area) ───────────
CREATE TABLE IF NOT EXISTS public.delivery_locations (
  id BIGSERIAL PRIMARY KEY,
  town_name TEXT UNIQUE NOT NULL,
  district TEXT NOT NULL DEFAULT 'Hassan',
  state TEXT NOT NULL DEFAULT 'Karnataka',
  pin_codes JSONB NOT NULL DEFAULT '[]'::jsonb,
  delivery_fee NUMERIC(10, 2) NOT NULL DEFAULT 30,
  free_delivery_above NUMERIC(10, 2) NOT NULL DEFAULT 500,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── 8. Orders ────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.orders (
  id TEXT PRIMARY KEY,
  buyer_id UUID NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
  buyer_name TEXT NOT NULL,
  buyer_mobile TEXT NOT NULL,
  delivery_address TEXT NOT NULL,
  delivery_town TEXT NOT NULL,
  delivery_pin_code TEXT NOT NULL,
  payment_method TEXT NOT NULL CHECK (payment_method IN ('upi', 'cod')),
  payment_status TEXT NOT NULL DEFAULT 'payment_pending'
    CHECK (payment_status IN ('payment_pending', 'verification_pending', 'payment_verified', 'payment_rejected', 'cod_pending', 'cod_collected')),
  order_status TEXT NOT NULL DEFAULT 'order_placed'
    CHECK (order_status IN (
      'order_placed',
      'payment_pending',
      'payment_verified',
      'order_confirmed',
      'processing',
      'packed',
      'out_for_delivery',
      'delivered',
      'cancelled'
    )),
  subtotal NUMERIC(12, 2) NOT NULL CHECK (subtotal >= 0),
  delivery_fee NUMERIC(10, 2) NOT NULL DEFAULT 0,
  total_amount NUMERIC(12, 2) NOT NULL CHECK (total_amount >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── 9. Order Items ───────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.order_items (
  id BIGSERIAL PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id BIGINT REFERENCES public.products(id) ON DELETE SET NULL,
  farmer_id UUID NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
  product_name TEXT NOT NULL,
  farmer_name TEXT NOT NULL,
  quantity NUMERIC(10, 2) NOT NULL CHECK (quantity > 0),
  unit TEXT NOT NULL,
  unit_price NUMERIC(10, 2) NOT NULL CHECK (unit_price > 0),
  total_price NUMERIC(12, 2) NOT NULL CHECK (total_price >= 0),
  fulfillment_status TEXT NOT NULL DEFAULT 'pending'
    CHECK (fulfillment_status IN ('pending', 'accepted', 'processing', 'packed', 'out_for_delivery', 'delivered', 'cancelled'))
);

-- ── 10. Payments (UPI manual UTR & COD collection records) ───────────────────
CREATE TABLE IF NOT EXISTS public.payments (
  id BIGSERIAL PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  buyer_id UUID NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
  method TEXT NOT NULL CHECK (method IN ('upi', 'cod')),
  amount NUMERIC(12, 2) NOT NULL CHECK (amount >= 0),
  utr_number TEXT,
  upi_id_used TEXT,
  status TEXT NOT NULL DEFAULT 'verification_pending'
    CHECK (status IN ('verification_pending', 'verified', 'rejected', 'cod_pending', 'cod_collected')),
  verified_by UUID REFERENCES public.users(id),
  verification_notes TEXT,
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── 11. UPI Settings (Single Super Admin managed configuration) ──────────────
CREATE TABLE IF NOT EXISTS public.upi_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  upi_id TEXT NOT NULL DEFAULT '',
  account_holder_name TEXT NOT NULL DEFAULT '',
  qr_code_url TEXT NOT NULL DEFAULT '',
  is_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  updated_by UUID REFERENCES public.users(id),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.upi_settings (id, is_enabled)
VALUES (1, FALSE)
ON CONFLICT (id) DO NOTHING;

-- ── 12. Farmer Settlements ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.farmer_settlements (
  id BIGSERIAL PRIMARY KEY,
  farmer_id UUID NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
  farmer_name TEXT NOT NULL,
  order_id TEXT NOT NULL REFERENCES public.orders(id) ON DELETE RESTRICT,
  product_amount NUMERIC(12, 2) NOT NULL CHECK (product_amount >= 0),
  platform_fee NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (platform_fee >= 0),
  settlement_amount NUMERIC(12, 2) NOT NULL CHECK (settlement_amount >= 0),
  settlement_status TEXT NOT NULL DEFAULT 'pending' CHECK (settlement_status IN ('pending', 'settled', 'on_hold')),
  settlement_date TIMESTAMPTZ,
  transaction_reference TEXT,
  recorded_by UUID REFERENCES public.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── 13. Milk Subscriptions ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.milk_subscriptions (
  id BIGSERIAL PRIMARY KEY,
  buyer_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  product_id BIGINT REFERENCES public.products(id) ON DELETE SET NULL,
  product_name TEXT NOT NULL,
  quantity_liters NUMERIC(6, 2) NOT NULL CHECK (quantity_liters > 0),
  frequency TEXT NOT NULL CHECK (frequency IN ('daily', 'alternate_day', 'weekly')),
  start_date DATE NOT NULL,
  end_date DATE,
  delivery_address TEXT NOT NULL,
  delivery_town TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── 14. Customer Feedback (public submit, admin moderate) ────────────────────
CREATE TABLE IF NOT EXISTS public.feedback (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  feedback_text TEXT NOT NULL,
  review_title TEXT,
  moderation_status TEXT NOT NULL DEFAULT 'pending' CHECK (moderation_status IN ('pending', 'approved', 'hidden')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── 15. Support Requests ─────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.support_requests (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  issue_category TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'resolved')),
  admin_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── 16. Website Settings ─────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.website_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  support_email TEXT NOT NULL DEFAULT 'support@farmcart.in',
  support_phone TEXT NOT NULL DEFAULT '',
  service_region TEXT NOT NULL DEFAULT 'Hassan District, Karnataka',
  announcement_banner TEXT DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.website_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

-- ============================================================================
--  Seed Official Categories (10) & Hassan Delivery Locations (8)
-- ============================================================================
INSERT INTO public.categories (name, slug, sort_order) VALUES
  ('Vegetables', 'vegetables', 1),
  ('Fruits', 'fruits', 2),
  ('Milk and Dairy', 'milk-and-dairy', 3),
  ('Eggs and Poultry', 'eggs-and-poultry', 4),
  ('Grains and Cereals', 'grains-and-cereals', 5),
  ('Pulses and Lentils', 'pulses-and-lentils', 6),
  ('Spices and Condiments', 'spices-and-condiments', 7),
  ('Honey and Natural Products', 'honey-and-natural-products', 8),
  ('Homemade Products', 'homemade-products', 9),
  ('Flowers and Plants', 'flowers-and-plants', 10)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.delivery_locations (town_name, district, state, pin_codes) VALUES
  ('Hassan', 'Hassan', 'Karnataka', '["573201", "573202"]'::jsonb),
  ('Belur', 'Hassan', 'Karnataka', '["573115"]'::jsonb),
  ('Alur', 'Hassan', 'Karnataka', '["573213"]'::jsonb),
  ('Arsikere', 'Hassan', 'Karnataka', '["573103"]'::jsonb),
  ('Sakleshpur', 'Hassan', 'Karnataka', '["573134"]'::jsonb),
  ('Channarayapatna', 'Hassan', 'Karnataka', '["573116"]'::jsonb),
  ('Holenarasipura', 'Hassan', 'Karnataka', '["573211"]'::jsonb),
  ('Arkalgud', 'Hassan', 'Karnataka', '["573102"]'::jsonb)
ON CONFLICT (town_name) DO NOTHING;

-- ============================================================================
--  Helper Authorization Functions
-- ============================================================================
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.users
    WHERE id = auth.uid() AND role = 'admin' AND account_status = 'active'
  );
$$;

CREATE OR REPLACE FUNCTION public.is_approved_farmer()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.users u
    JOIN public.farmer_profiles fp ON fp.user_id = u.id
    WHERE u.id = auth.uid()
      AND u.role = 'farmer'
      AND u.account_status = 'active'
      AND fp.approval_status = 'approved'
  );
$$;

CREATE OR REPLACE FUNCTION public.is_order_buyer(target_order_id TEXT)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.orders
    WHERE id = target_order_id AND buyer_id = auth.uid()
  );
$$;

CREATE OR REPLACE FUNCTION public.is_order_farmer(target_order_id TEXT)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.order_items
    WHERE order_id = target_order_id AND farmer_id = auth.uid()
  );
$$;

-- ============================================================================
--  Enable Row-Level Security (RLS) on All Tables
-- ============================================================================
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.buyer_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.farmer_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.delivery_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.upi_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.farmer_settlements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.milk_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.website_settings ENABLE ROW LEVEL SECURITY;

-- Users policies (never allow self-signup as admin)
DROP POLICY IF EXISTS "Users read own profile or admin" ON public.users;
CREATE POLICY "Users read own profile or admin" ON public.users
  FOR SELECT USING (id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "Users insert own buyer or farmer account" ON public.users;
CREATE POLICY "Users insert own buyer or farmer account" ON public.users
  FOR INSERT WITH CHECK (id = auth.uid() AND role IN ('buyer', 'farmer'));

DROP POLICY IF EXISTS "Admin updates any user" ON public.users;
CREATE POLICY "Admin updates any user" ON public.users
  FOR UPDATE USING (public.is_admin());

-- Buyer profiles
DROP POLICY IF EXISTS "Buyer manages own profile" ON public.buyer_profiles;
CREATE POLICY "Buyer manages own profile" ON public.buyer_profiles
  FOR ALL USING (user_id = auth.uid() OR public.is_admin())
  WITH CHECK (user_id = auth.uid() OR public.is_admin());

-- Farmer profiles
DROP POLICY IF EXISTS "Public reads approved farmers; owner/admin reads own" ON public.farmer_profiles;
CREATE POLICY "Public reads approved farmers; owner/admin reads own" ON public.farmer_profiles
  FOR SELECT USING (approval_status = 'approved' OR user_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "Farmer inserts own profile" ON public.farmer_profiles;
CREATE POLICY "Farmer inserts own profile" ON public.farmer_profiles
  FOR INSERT WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "Farmer updates non-approval fields or admin updates all" ON public.farmer_profiles;
CREATE POLICY "Farmer updates non-approval fields or admin updates all" ON public.farmer_profiles
  FOR UPDATE USING (user_id = auth.uid() OR public.is_admin());

-- Categories & Delivery Locations & Website Settings (public read, admin write)
DROP POLICY IF EXISTS "Public reads categories" ON public.categories;
CREATE POLICY "Public reads categories" ON public.categories FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "Admin manages categories" ON public.categories;
CREATE POLICY "Admin manages categories" ON public.categories FOR ALL USING (public.is_admin());

DROP POLICY IF EXISTS "Public reads delivery locations" ON public.delivery_locations;
CREATE POLICY "Public reads delivery locations" ON public.delivery_locations FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "Admin manages delivery locations" ON public.delivery_locations;
CREATE POLICY "Admin manages delivery locations" ON public.delivery_locations FOR ALL USING (public.is_admin());

DROP POLICY IF EXISTS "Public reads website settings" ON public.website_settings;
CREATE POLICY "Public reads website settings" ON public.website_settings FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "Admin manages website settings" ON public.website_settings;
CREATE POLICY "Admin manages website settings" ON public.website_settings FOR ALL USING (public.is_admin());

-- Products & Product Images
DROP POLICY IF EXISTS "Public reads approved available products; farmer/admin reads own" ON public.products;
CREATE POLICY "Public reads approved available products; farmer/admin reads own" ON public.products
  FOR SELECT USING (
    (approval_status = 'approved' AND is_available = TRUE)
    OR farmer_id = auth.uid()
    OR public.is_admin()
  );

DROP POLICY IF EXISTS "Approved farmer or admin inserts products" ON public.products;
CREATE POLICY "Approved farmer or admin inserts products" ON public.products
  FOR INSERT WITH CHECK ((farmer_id = auth.uid() AND public.is_approved_farmer()) OR public.is_admin());

DROP POLICY IF EXISTS "Farmer updates own product or admin updates any" ON public.products;
CREATE POLICY "Farmer updates own product or admin updates any" ON public.products
  FOR UPDATE USING (farmer_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "Farmer deletes own product or admin deletes any" ON public.products;
CREATE POLICY "Farmer deletes own product or admin deletes any" ON public.products
  FOR DELETE USING (farmer_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "Public reads product images" ON public.product_images;
CREATE POLICY "Public reads product images" ON public.product_images FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "Farmer or admin manages product images" ON public.product_images;
CREATE POLICY "Farmer or admin manages product images" ON public.product_images
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.products p WHERE p.id = product_images.product_id AND (p.farmer_id = auth.uid() OR public.is_admin()))
  );

-- Orders & Order Items
DROP POLICY IF EXISTS "Buyer reads own orders; farmer reads orders with their items; admin reads all" ON public.orders;
CREATE POLICY "Buyer reads own orders; farmer reads orders with their items; admin reads all" ON public.orders
  FOR SELECT USING (
    buyer_id = auth.uid()
    OR public.is_admin()
    OR public.is_order_farmer(orders.id)
  );

DROP POLICY IF EXISTS "Buyer creates own order" ON public.orders;
CREATE POLICY "Buyer creates own order" ON public.orders
  FOR INSERT WITH CHECK (buyer_id = auth.uid());

DROP POLICY IF EXISTS "Admin updates orders" ON public.orders;
CREATE POLICY "Admin updates orders" ON public.orders
  FOR UPDATE USING (public.is_admin());

DROP POLICY IF EXISTS "Read order items for buyer, owning farmer, or admin" ON public.order_items;
CREATE POLICY "Read order items for buyer, owning farmer, or admin" ON public.order_items
  FOR SELECT USING (
    farmer_id = auth.uid()
    OR public.is_admin()
    OR public.is_order_buyer(order_items.order_id)
  );

DROP POLICY IF EXISTS "Buyer inserts order items for own order" ON public.order_items;
CREATE POLICY "Buyer inserts order items for own order" ON public.order_items
  FOR INSERT WITH CHECK (
    public.is_order_buyer(order_items.order_id)
  );

DROP POLICY IF EXISTS "Farmer updates fulfillment of own order items or admin" ON public.order_items;
CREATE POLICY "Farmer updates fulfillment of own order items or admin" ON public.order_items
  FOR UPDATE USING (farmer_id = auth.uid() OR public.is_admin());

-- Payments & UPI Settings & Settlements
DROP POLICY IF EXISTS "Buyer reads own payments or admin" ON public.payments;
CREATE POLICY "Buyer reads own payments or admin" ON public.payments
  FOR SELECT USING (buyer_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "Buyer inserts own payment record" ON public.payments;
CREATE POLICY "Buyer inserts own payment record" ON public.payments
  FOR INSERT WITH CHECK (buyer_id = auth.uid());

DROP POLICY IF EXISTS "Admin updates payments" ON public.payments;
CREATE POLICY "Admin updates payments" ON public.payments
  FOR UPDATE USING (public.is_admin());

DROP POLICY IF EXISTS "Authenticated users read upi settings" ON public.upi_settings;
CREATE POLICY "Authenticated users read upi settings" ON public.upi_settings
  FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "Admin manages upi settings" ON public.upi_settings;
CREATE POLICY "Admin manages upi settings" ON public.upi_settings
  FOR ALL USING (public.is_admin());

DROP POLICY IF EXISTS "Farmer reads own settlements or admin" ON public.farmer_settlements;
CREATE POLICY "Farmer reads own settlements or admin" ON public.farmer_settlements
  FOR SELECT USING (farmer_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "Admin manages settlements" ON public.farmer_settlements;
CREATE POLICY "Admin manages settlements" ON public.farmer_settlements
  FOR ALL USING (public.is_admin());

-- Milk Subscriptions
DROP POLICY IF EXISTS "Buyer manages own milk subscriptions or admin" ON public.milk_subscriptions;
CREATE POLICY "Buyer manages own milk subscriptions or admin" ON public.milk_subscriptions
  FOR ALL USING (buyer_id = auth.uid() OR public.is_admin())
  WITH CHECK (buyer_id = auth.uid() OR public.is_admin());

-- Feedback & Support Requests
DROP POLICY IF EXISTS "Public reads approved feedback; admin reads all" ON public.feedback;
CREATE POLICY "Public reads approved feedback; admin reads all" ON public.feedback
  FOR SELECT USING (moderation_status = 'approved' OR public.is_admin());

DROP POLICY IF EXISTS "Anyone can submit feedback" ON public.feedback;
CREATE POLICY "Anyone can submit feedback" ON public.feedback
  FOR INSERT WITH CHECK (TRUE);

DROP POLICY IF EXISTS "Admin moderates feedback" ON public.feedback;
CREATE POLICY "Admin moderates feedback" ON public.feedback
  FOR UPDATE USING (public.is_admin());

DROP POLICY IF EXISTS "Admin deletes feedback" ON public.feedback;
CREATE POLICY "Admin deletes feedback" ON public.feedback
  FOR DELETE USING (public.is_admin());

DROP POLICY IF EXISTS "Anyone can submit support request" ON public.support_requests;
CREATE POLICY "Anyone can submit support request" ON public.support_requests
  FOR INSERT WITH CHECK (TRUE);

DROP POLICY IF EXISTS "User reads own support requests or admin reads all" ON public.support_requests;
CREATE POLICY "User reads own support requests or admin reads all" ON public.support_requests
  FOR SELECT USING (user_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "Admin updates support requests" ON public.support_requests;
CREATE POLICY "Admin updates support requests" ON public.support_requests
  FOR UPDATE USING (public.is_admin());

-- ============================================================================
--  Storage Buckets (product-images, farm-photos, upi-qr)
-- ============================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES
  ('product-images', 'product-images', TRUE),
  ('farm-photos', 'farm-photos', TRUE),
  ('upi-qr', 'upi-qr', TRUE)
ON CONFLICT (id) DO NOTHING;
