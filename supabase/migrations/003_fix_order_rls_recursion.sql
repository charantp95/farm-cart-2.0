-- ============================================================================
--  003: Fix Infinite RLS Recursion Between orders and order_items
--  Run this in Supabase SQL Editor.
-- ============================================================================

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

GRANT EXECUTE ON FUNCTION public.is_order_buyer(TEXT) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.is_order_farmer(TEXT) TO anon, authenticated, service_role;

DROP POLICY IF EXISTS "Buyer reads own orders; farmer reads orders with their items; admin reads all" ON public.orders;
CREATE POLICY "Buyer reads own orders; farmer reads orders with their items; admin reads all" ON public.orders
  FOR SELECT USING (
    buyer_id = auth.uid()
    OR public.is_admin()
    OR public.is_order_farmer(orders.id)
  );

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
