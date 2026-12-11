-- ============================================================================
--  004: Attach Product Images in public.product_images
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
    ('Fresh A2 Desi Cow Milk', '/assets/products/a2-cow-milk.jpg'),
    ('Bilona Cultured Cow Ghee', '/assets/products/bilona-ghee.jpg'),
    ('Wild Forest Multiflora Honey', '/assets/products/forest-honey.jpg'),
    ('Traditional Mango Avakaya Pickle', '/assets/products/mango-pickle.jpg'),
    ('Free-Range Nati Brown Eggs', '/assets/products/brown-eggs.jpg'),
    ('Organic Finger Millet (Ragi)', '/assets/products/finger-millet-ragi.jpg'),
    ('Unpolished Toor Dal', '/assets/products/toor-dal.jpg'),
    ('Sakleshpur Green Cardamom', '/assets/products/green-cardamom.png'),
    ('Single-Estate Black Pepper', '/assets/products/black-pepper.jpg'),
    ('Fresh Mysore Jasmine (Mallige) Strings', '/assets/products/mysore-jasmine.jpg')
) AS v(product_name, image_url)
JOIN public.products p ON p.name = v.product_name
WHERE NOT EXISTS (
  SELECT 1 FROM public.product_images pi
  WHERE pi.product_id = p.id AND pi.is_primary = TRUE
);
