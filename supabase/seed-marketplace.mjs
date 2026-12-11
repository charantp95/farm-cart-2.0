/**
 * Marketplace Seeding Script — Farmers, Buyers & Product Catalog
 *
 * Provisions verified farmer accounts, buyer accounts, and a full catalog of
 * Hassan-district farm products across official categories.
 *
 * Usage:
 *   SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... node supabase/seed-marketplace.mjs
 *
 * Optional:
 *   SEED_USER_PASSWORD=... (defaults to FarmCart@2026)
 */

import process from 'node:process';
import { createClient } from '@supabase/supabase-js';

const {
  SUPABASE_URL,
  SUPABASE_SERVICE_ROLE_KEY,
  SEED_USER_PASSWORD = 'FarmCart@2026',
} = process.env;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('Missing required env vars: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const FARMERS = [
  {
    full_name: 'Ramesh Gowda',
    email: 'ramesh.gowda@farmcart.in',
    mobile: '9845012341',
    farm_name: 'Hemavathi Valley Farms',
    farm_location: 'Salagame Road, Hassan',
    village: 'Salagame',
    district: 'Hassan',
    state: 'Karnataka',
    pin_code: '573201',
    product_categories: ['Vegetables', 'Fruits', 'Grains and Cereals'],
    food_safety_info: 'Naturally grown with vermicompost and zero synthetic pesticides.',
  },
  {
    full_name: 'Lakshmi Narayana',
    email: 'lakshmi.dairy@farmcart.in',
    mobile: '9845012342',
    farm_name: 'Belur Heritage Dairy & Apiary',
    farm_location: 'Halebeedu Road, Belur',
    village: 'Belur',
    district: 'Hassan',
    state: 'Karnataka',
    pin_code: '573115',
    product_categories: ['Milk and Dairy', 'Honey and Natural Products', 'Homemade Products'],
    food_safety_info: 'Chilled within 30 minutes of milking at 4°C; hygienic glass-bottle handling.',
  },
  {
    full_name: 'Suresh Shetty',
    email: 'suresh.shetty@farmcart.in',
    mobile: '9845012343',
    farm_name: 'Malnad Spice & Estate Gardens',
    farm_location: 'Bisle Ghat Road, Sakleshpur',
    village: 'Sakleshpur',
    district: 'Hassan',
    state: 'Karnataka',
    pin_code: '573134',
    product_categories: ['Spices and Condiments', 'Fruits', 'Flowers and Plants'],
    food_safety_info: 'Shade-grown Malnad estate produce, sun-dried on clean raised beds.',
  },
  {
    full_name: 'Manjula Devi',
    email: 'manjula.farms@farmcart.in',
    mobile: '9845012344',
    farm_name: 'Kaveri Country Poultry & Pulses',
    farm_location: 'Kikkeri Road, Channarayapatna',
    village: 'Channarayapatna',
    district: 'Hassan',
    state: 'Karnataka',
    pin_code: '573116',
    product_categories: ['Eggs and Poultry', 'Pulses and Lentils', 'Grains and Cereals'],
    food_safety_info: 'Free-range country hens fed with natural millets and greens.',
  },
];

const BUYERS = [
  {
    full_name: 'Ananya Rao',
    email: 'ananya.rao@farmcart.in',
    mobile: '9900112231',
    address: '14, Vidyanagar 2nd Cross',
    village_town: 'Hassan',
    district: 'Hassan',
    state: 'Karnataka',
    pin_code: '573202',
  },
  {
    full_name: 'Karthik Kulkarni',
    email: 'karthik.k@farmcart.in',
    mobile: '9900112232',
    address: '82, BM Road, Near Bus Stand',
    village_town: 'Arsikere',
    district: 'Hassan',
    state: 'Karnataka',
    pin_code: '573103',
  },
  {
    full_name: 'Priya Hegde',
    email: 'priya.hegde@farmcart.in',
    mobile: '9900112233',
    address: '5, Hemavathi Extension',
    village_town: 'Holenarasipura',
    district: 'Hassan',
    state: 'Karnataka',
    pin_code: '573211',
  },
];

const PRODUCTS = [
  {
    farmerEmail: 'ramesh.gowda@farmcart.in',
    category_name: 'Vegetables',
    name: 'Nati Tomatoes',
    description: 'Vine-ripened local country tomatoes harvested fresh every morning.',
    price: 38,
    unit: 'kg',
    stock: 120,
    min_order_qty: 1,
    max_order_qty: 20,
    farm_location: 'Salagame Road, Hassan',
    storage_handling_info: 'Store in a cool, airy basket away from direct sunlight.',
    expiry_info: 'Best consumed within 4–5 days of harvest.',
    image_url: '/assets/products/nati-tomatoes.jpg',
    is_daily_essential: true,
    is_featured: true,
  },
  {
    farmerEmail: 'ramesh.gowda@farmcart.in',
    category_name: 'Vegetables',
    name: 'Hassan Baby Potatoes',
    description: 'Thin-skinned, earthy new-crop potatoes ideal for curries and roasting.',
    price: 45,
    unit: 'kg',
    stock: 150,
    min_order_qty: 1,
    max_order_qty: 25,
    farm_location: 'Salagame Road, Hassan',
    storage_handling_info: 'Keep in a dry, dark, ventilated space.',
    expiry_info: 'Stays fresh for up to 14 days.',
    image_url: '/assets/products/baby-potatoes.jpg',
    is_daily_essential: true,
    is_featured: false,
  },
  {
    farmerEmail: 'ramesh.gowda@farmcart.in',
    category_name: 'Vegetables',
    name: 'Tender Green Beans',
    description: 'Crisp, stringless French beans handpicked at peak tenderness.',
    price: 58,
    unit: 'kg',
    stock: 75,
    min_order_qty: 0.5,
    max_order_qty: 10,
    farm_location: 'Salagame Road, Hassan',
    storage_handling_info: 'Refrigerate in a breathable bag.',
    expiry_info: 'Best within 3–4 days.',
    image_url: '/assets/products/green-beans.jpg',
    is_daily_essential: true,
    is_featured: false,
  },
  {
    farmerEmail: 'ramesh.gowda@farmcart.in',
    category_name: 'Fruits',
    name: 'Yelakki Bananas',
    description: 'Sweet, aromatic small Yelakki bananas ripened naturally without carbide.',
    price: 72,
    unit: 'dozen',
    stock: 80,
    min_order_qty: 1,
    max_order_qty: 10,
    farm_location: 'Salagame Road, Hassan',
    storage_handling_info: 'Keep at room temperature; do not refrigerate.',
    expiry_info: 'Consume within 3–5 days.',
    image_url: '/assets/products/yelakki-bananas.jpg',
    is_daily_essential: true,
    is_featured: true,
  },
  {
    farmerEmail: 'suresh.shetty@farmcart.in',
    category_name: 'Fruits',
    name: 'Coorg-Style Sweet Oranges',
    description: 'Juicy, thin-peel hill oranges grown in Sakleshpur estates.',
    price: 95,
    unit: 'kg',
    stock: 65,
    min_order_qty: 1,
    max_order_qty: 15,
    farm_location: 'Bisle Ghat Road, Sakleshpur',
    storage_handling_info: 'Store in a cool dry place or refrigerate for longer freshness.',
    expiry_info: 'Best within 7 days.',
    image_url: '/assets/products/sweet-oranges.jpg',
    is_daily_essential: false,
    is_featured: true,
  },
  {
    farmerEmail: 'lakshmi.dairy@farmcart.in',
    category_name: 'Milk and Dairy',
    name: 'Fresh A2 Desi Cow Milk',
    description: 'Pure Hallikar & Malnad Gidda A2 cow milk, farm-chilled and bottled fresh.',
    price: 80,
    unit: 'L',
    stock: 90,
    min_order_qty: 1,
    max_order_qty: 10,
    farm_location: 'Halebeedu Road, Belur',
    storage_handling_info: 'Keep refrigerated at 4°C immediately upon delivery; boil before use.',
    expiry_info: 'Consume within 24–48 hours.',
    image_url: '/assets/products/a2-cow-milk.jpg',
    is_daily_essential: true,
    is_featured: true,
  },
  {
    farmerEmail: 'lakshmi.dairy@farmcart.in',
    category_name: 'Milk and Dairy',
    name: 'Bilona Cultured Cow Ghee',
    description: 'Slow-churned aromatic ghee made from cultured A2 curd.',
    price: 780,
    unit: '500 ml',
    stock: 40,
    min_order_qty: 1,
    max_order_qty: 5,
    farm_location: 'Halebeedu Road, Belur',
    storage_handling_info: 'Store in an airtight glass jar away from moisture.',
    expiry_info: 'Best before 6 months from packing.',
    image_url: '/assets/products/bilona-ghee.jpg',
    is_daily_essential: false,
    is_featured: true,
  },
  {
    farmerEmail: 'lakshmi.dairy@farmcart.in',
    category_name: 'Honey and Natural Products',
    name: 'Wild Forest Multiflora Honey',
    description: 'Raw, unfiltered forest honey harvested sustainably from Belur-Malnad hives.',
    price: 420,
    unit: '500 g',
    stock: 55,
    min_order_qty: 1,
    max_order_qty: 8,
    farm_location: 'Halebeedu Road, Belur',
    storage_handling_info: 'Store at room temperature; natural crystallization is normal.',
    expiry_info: 'Best before 18 months.',
    image_url: '/assets/products/forest-honey.jpg',
    is_daily_essential: false,
    is_featured: true,
  },
  {
    farmerEmail: 'lakshmi.dairy@farmcart.in',
    category_name: 'Homemade Products',
    name: 'Traditional Mango Avakaya Pickle',
    description: 'Sun-cured raw mango pickle prepared with cold-pressed gingelly oil.',
    price: 240,
    unit: '500 g',
    stock: 35,
    min_order_qty: 1,
    max_order_qty: 6,
    farm_location: 'Halebeedu Road, Belur',
    storage_handling_info: 'Always use a clean, dry spoon.',
    expiry_info: 'Best before 9 months.',
    image_url: '/assets/products/mango-pickle.jpg',
    is_daily_essential: false,
    is_featured: false,
  },
  {
    farmerEmail: 'manjula.farms@farmcart.in',
    category_name: 'Eggs and Poultry',
    name: 'Free-Range Nati Brown Eggs',
    description: 'Nutrient-rich country eggs from pasture-raised hens fed natural grains.',
    price: 130,
    unit: 'dozen',
    stock: 60,
    min_order_qty: 1,
    max_order_qty: 10,
    farm_location: 'Kikkeri Road, Channarayapatna',
    storage_handling_info: 'Refrigerate at 4°C–7°C after delivery.',
    expiry_info: 'Best within 14 days.',
    image_url: '/assets/products/brown-eggs.jpg',
    is_daily_essential: true,
    is_featured: true,
  },
  {
    farmerEmail: 'manjula.farms@farmcart.in',
    category_name: 'Grains and Cereals',
    name: 'Organic Finger Millet (Ragi)',
    description: 'Stone-cleaned, sun-dried Hassan red ragi ideal for mudde and malt.',
    price: 62,
    unit: 'kg',
    stock: 200,
    min_order_qty: 2,
    max_order_qty: 30,
    farm_location: 'Kikkeri Road, Channarayapatna',
    storage_handling_info: 'Store in an airtight container in a cool, dry place.',
    expiry_info: 'Best before 6 months.',
    image_url: '/assets/products/finger-millet-ragi.jpg',
    is_daily_essential: true,
    is_featured: false,
  },
  {
    farmerEmail: 'manjula.farms@farmcart.in',
    category_name: 'Pulses and Lentils',
    name: 'Unpolished Toor Dal',
    description: 'Farm-milled, unpolished pigeon peas with natural aroma and quick cooking.',
    price: 165,
    unit: 'kg',
    stock: 110,
    min_order_qty: 1,
    max_order_qty: 20,
    farm_location: 'Kikkeri Road, Channarayapatna',
    storage_handling_info: 'Keep sealed in a dry pantry container.',
    expiry_info: 'Best before 6 months.',
    image_url: '/assets/products/toor-dal.jpg',
    is_daily_essential: true,
    is_featured: false,
  },
  {
    farmerEmail: 'suresh.shetty@farmcart.in',
    category_name: 'Spices and Condiments',
    name: 'Sakleshpur Green Cardamom',
    description: 'Bold 8mm aromatic green cardamom pods handpicked from Malnad estates.',
    price: 360,
    unit: '100 g',
    stock: 45,
    min_order_qty: 1,
    max_order_qty: 10,
    farm_location: 'Bisle Ghat Road, Sakleshpur',
    storage_handling_info: 'Store in an airtight dark glass jar to preserve essential oils.',
    expiry_info: 'Best before 12 months.',
    image_url: '/assets/products/green-cardamom.png',
    is_daily_essential: false,
    is_featured: true,
  },
  {
    farmerEmail: 'suresh.shetty@farmcart.in',
    category_name: 'Spices and Condiments',
    name: 'Single-Estate Black Pepper',
    description: 'Sun-dried bold Tellicherry-grade black peppercorns with high piperine.',
    price: 190,
    unit: '250 g',
    stock: 70,
    min_order_qty: 1,
    max_order_qty: 12,
    farm_location: 'Bisle Ghat Road, Sakleshpur',
    storage_handling_info: 'Keep sealed in a cool, dry jar.',
    expiry_info: 'Best before 18 months.',
    image_url: '/assets/products/black-pepper.jpg',
    is_daily_essential: false,
    is_featured: false,
  },
  {
    farmerEmail: 'suresh.shetty@farmcart.in',
    category_name: 'Flowers and Plants',
    name: 'Fresh Mysore Jasmine (Mallige) Strings',
    description: 'Fragrant early-morning jasmine buds woven into fresh strings.',
    price: 85,
    unit: 'bundle',
    stock: 50,
    min_order_qty: 1,
    max_order_qty: 10,
    farm_location: 'Bisle Ghat Road, Sakleshpur',
    storage_handling_info: 'Wrap lightly in a damp banana leaf or cloth and keep cool.',
    expiry_info: 'Best used same day.',
    image_url: '/assets/products/mysore-jasmine.jpg',
    is_daily_essential: false,
    is_featured: false,
  },
];

async function ensureAuthUser({ email, password, full_name, role }) {
  const { data: created, error: createError } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name, role },
  });

  if (!createError && created?.user) {
    return created.user.id;
  }

  const { data: listed, error: listErr } = await supabase.auth.admin.listUsers({
    page: 1,
    perPage: 1000,
  });
  if (listErr) {
    throw new Error(`Failed to list users while resolving ${email}: ${listErr.message}`);
  }

  const existing = listed.users.find((u) => u.email?.toLowerCase() === email.toLowerCase());
  if (!existing) {
    throw new Error(`Failed to create user ${email}: ${createError?.message}`);
  }

  await supabase.auth.admin.updateUserById(existing.id, {
    password,
    email_confirm: true,
    user_metadata: { full_name, role },
  });

  return existing.id;
}

async function seedMarketplace() {
  console.log('Seeding categories lookup...');
  const { data: categories, error: catErr } = await supabase
    .from('categories')
    .select('id, name');
  if (catErr) {
    throw new Error(`Could not fetch categories: ${catErr.message}`);
  }
  const categoryMap = new Map(categories.map((c) => [c.name, c.id]));

  const farmerIdByEmail = new Map();

  console.log('Provisioning farmer accounts...');
  for (const farmer of FARMERS) {
    const userId = await ensureAuthUser({
      email: farmer.email,
      password: SEED_USER_PASSWORD,
      full_name: farmer.full_name,
      role: 'farmer',
    });

    const { error: userErr } = await supabase.from('users').upsert({
      id: userId,
      full_name: farmer.full_name,
      email: farmer.email,
      mobile: farmer.mobile,
      role: 'farmer',
      account_status: 'active',
    });
    if (userErr) throw new Error(`public.users upsert failed (${farmer.email}): ${userErr.message}`);

    const { error: fpErr } = await supabase.from('farmer_profiles').upsert({
      user_id: userId,
      farm_name: farmer.farm_name,
      farm_location: farmer.farm_location,
      village: farmer.village,
      district: farmer.district,
      state: farmer.state,
      pin_code: farmer.pin_code,
      product_categories: farmer.product_categories,
      food_safety_info: farmer.food_safety_info,
      approval_status: 'approved',
      approved_at: new Date().toISOString(),
    });
    if (fpErr) throw new Error(`farmer_profiles upsert failed (${farmer.email}): ${fpErr.message}`);

    farmerIdByEmail.set(farmer.email, userId);
    console.log(`  + Farmer: ${farmer.full_name} (${farmer.email})`);
  }

  console.log('Provisioning buyer accounts...');
  for (const buyer of BUYERS) {
    const userId = await ensureAuthUser({
      email: buyer.email,
      password: SEED_USER_PASSWORD,
      full_name: buyer.full_name,
      role: 'buyer',
    });

    const { error: userErr } = await supabase.from('users').upsert({
      id: userId,
      full_name: buyer.full_name,
      email: buyer.email,
      mobile: buyer.mobile,
      role: 'buyer',
      account_status: 'active',
    });
    if (userErr) throw new Error(`public.users upsert failed (${buyer.email}): ${userErr.message}`);

    const { error: bpErr } = await supabase.from('buyer_profiles').upsert({
      user_id: userId,
      address: buyer.address,
      village_town: buyer.village_town,
      district: buyer.district,
      state: buyer.state,
      pin_code: buyer.pin_code,
    });
    if (bpErr) throw new Error(`buyer_profiles upsert failed (${buyer.email}): ${bpErr.message}`);

    console.log(`  + Buyer: ${buyer.full_name} (${buyer.email})`);
  }

  console.log('Seeding products...');
  for (const product of PRODUCTS) {
    const farmerId = farmerIdByEmail.get(product.farmerEmail);
    const categoryId = categoryMap.get(product.category_name) ?? null;

    const { data: existingProducts, error: findErr } = await supabase
      .from('products')
      .select('id')
      .eq('farmer_id', farmerId)
      .eq('name', product.name)
      .limit(1);

    if (findErr) {
      throw new Error(`Product lookup failed (${product.name}): ${findErr.message}`);
    }

    const payload = {
      farmer_id: farmerId,
      category_id: categoryId,
      category_name: product.category_name,
      name: product.name,
      description: product.description,
      price: product.price,
      unit: product.unit,
      stock: product.stock,
      min_order_qty: product.min_order_qty,
      max_order_qty: product.max_order_qty,
      farm_location: product.farm_location,
      delivery_available: true,
      storage_handling_info: product.storage_handling_info,
      expiry_info: product.expiry_info,
      is_daily_essential: product.is_daily_essential,
      is_featured: product.is_featured,
      approval_status: 'approved',
      is_available: true,
    };

    let productId;
    if (existingProducts && existingProducts.length > 0) {
      productId = existingProducts[0].id;
      const { error: updErr } = await supabase
        .from('products')
        .update(payload)
        .eq('id', productId);
      if (updErr) throw new Error(`Product update failed (${product.name}): ${updErr.message}`);
    } else {
      const { data: inserted, error: insErr } = await supabase
        .from('products')
        .insert(payload)
        .select('id')
        .single();
      if (insErr) throw new Error(`Product insert failed (${product.name}): ${insErr.message}`);
      productId = inserted.id;
    }

    if (product.image_url && productId) {
      const { data: existingImgs } = await supabase
        .from('product_images')
        .select('id')
        .eq('product_id', productId)
        .eq('is_primary', true)
        .limit(1);

      if (existingImgs && existingImgs.length > 0) {
        await supabase
          .from('product_images')
          .update({ image_url: product.image_url })
          .eq('id', existingImgs[0].id);
      } else {
        await supabase.from('product_images').insert({
          product_id: productId,
          image_url: product.image_url,
          is_primary: true,
          sort_order: 0,
        });
      }
    }

    console.log(`  + Product: ${product.name} (₹${product.price}/${product.unit})`);
  }

  console.log('\nMarketplace seeding complete.');
  console.log(`Default password for seeded accounts: ${SEED_USER_PASSWORD}`);
}

seedMarketplace().catch((err) => {
  console.error('Seeding failed:', err.message);
  process.exit(1);
});
