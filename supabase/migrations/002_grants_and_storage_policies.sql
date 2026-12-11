-- ============================================================================
--  002: Schema & Table Grants + Storage Bucket Policies
--  Run this in Supabase SQL Editor so anon, authenticated, and service_role
--  can access public tables (protected by RLS) and upload images to Storage.
-- ============================================================================

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated, service_role;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO anon, authenticated, service_role;

-- Allow public read on Farm Cart storage buckets
DROP POLICY IF EXISTS "Public read product-images" ON storage.objects;
CREATE POLICY "Public read product-images" ON storage.objects
  FOR SELECT USING (bucket_id IN ('product-images', 'farm-photos', 'upi-qr'));

-- Allow authenticated users to upload to product-images, farm-photos, and upi-qr
DROP POLICY IF EXISTS "Authenticated upload farmcart media" ON storage.objects;
CREATE POLICY "Authenticated upload farmcart media" ON storage.objects
  FOR INSERT WITH CHECK (
    auth.role() = 'authenticated'
    AND bucket_id IN ('product-images', 'farm-photos', 'upi-qr')
  );

DROP POLICY IF EXISTS "Authenticated update farmcart media" ON storage.objects;
CREATE POLICY "Authenticated update farmcart media" ON storage.objects
  FOR UPDATE USING (
    auth.role() = 'authenticated'
    AND bucket_id IN ('product-images', 'farm-photos', 'upi-qr')
  );
