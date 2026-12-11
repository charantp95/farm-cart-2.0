-- ============================================================================
--  004: Attach Generated Product Images in public.product_images
--  Run this in Supabase SQL Editor after seeding products.
-- ============================================================================

INSERT INTO public.product_images (product_id, image_url, is_primary, sort_order)
SELECT p.id, v.image_url, TRUE, 0
FROM (
  VALUES
    ('Nati Tomatoes', '/assets/products/nati-tomatoes.jpg'),
    ('Hassan Baby Potatoes', '/assets/products/baby-potatoes.jpg'),
    ('Tender Green Beans', '/assets/products/green-beans.jpg'),
    ('Yelakki Bananas', '/assets/products/yelakki-bananas.jpg'),
    ('Coorg-Style Sweet Oranges', '/assets/products/sweet-oranges.jpg'),
    ('Fresh A2 Desi Cow Milk', '/assets/products/a2-cow-milk.jpg')
) AS v(product_name, image_url)
JOIN public.products p ON p.name = v.product_name
WHERE NOT EXISTS (
  SELECT 1 FROM public.product_images pi
  WHERE pi.product_id = p.id AND pi.is_primary = TRUE
);
