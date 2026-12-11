/**
 * Secure Server-Side Super Admin Provisioning Script
 */

import process from 'node:process';
import { createClient } from '@supabase/supabase-js';

const {
  SUPABASE_URL,
  SUPABASE_SERVICE_ROLE_KEY,
  SUPER_ADMIN_EMAIL,
  SUPER_ADMIN_PASSWORD,
  SUPER_ADMIN_NAME = 'Farm Cart Super Admin',
  SUPER_ADMIN_MOBILE = '',
} = process.env;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY || !SUPER_ADMIN_EMAIL || !SUPER_ADMIN_PASSWORD) {
  console.error(
    'Missing required env vars: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, SUPER_ADMIN_EMAIL, SUPER_ADMIN_PASSWORD'
  );
  process.exit(1);
}

const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function seedSuperAdmin() {
  let userId = null;

  const { data: created, error: createError } = await supabaseAdmin.auth.admin.createUser({
    email: SUPER_ADMIN_EMAIL,
    password: SUPER_ADMIN_PASSWORD,
    email_confirm: true,
    user_metadata: {
      full_name: SUPER_ADMIN_NAME,
      role: 'admin',
    },
  });

  if (createError) {
    // If user already exists in auth.users, look them up and update password/profile
    const { data: listed, error: listErr } = await supabaseAdmin.auth.admin.listUsers();
    if (listErr) {
      console.error('Failed to create or list auth user:', createError.message);
      process.exit(1);
    }
    const existing = listed.users.find(
      (u) => u.email?.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase()
    );
    if (!existing) {
      console.error('Failed to create Super Admin auth user:', createError.message);
      process.exit(1);
    }
    userId = existing.id;
    await supabaseAdmin.auth.admin.updateUserById(userId, {
      password: SUPER_ADMIN_PASSWORD,
      email_confirm: true,
    });
  } else {
    userId = created.user.id;
  }

  const { error: profileError } = await supabaseAdmin.from('users').upsert({
    id: userId,
    full_name: SUPER_ADMIN_NAME,
    email: SUPER_ADMIN_EMAIL,
    mobile: SUPER_ADMIN_MOBILE,
    role: 'admin',
    account_status: 'active',
  });

  if (profileError) {
    console.error('Failed to insert Super Admin into public.users:', profileError.message);
    process.exit(1);
  }

  console.log(`Super Admin provisioned cleanly for ${SUPER_ADMIN_EMAIL} (${userId}).`);
}

seedSuperAdmin();
