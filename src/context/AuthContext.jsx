/* eslint-disable react-refresh/only-export-components */
/**
 * AuthContext — Production Supabase Authentication & Session State
 *
 * Security & Session Rules:
 *  - Uses Supabase Auth backed by sessionStorage (no "Remember Me" persistence)
 *  - Never stores passwords or admin credentials in frontend code
 *  - Public registration supports Buyer (immediate access) and Farmer (pending Super Admin approval)
 *  - Public Admin registration is strictly disabled
 */

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';

export const AuthContext = createContext();

function normalizeRole(role) {
  if (!role) return 'buyer';
  return String(role).toLowerCase();
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(() => Boolean(supabase));
  const supabaseReady = isSupabaseConfigured();

  const loadUserProfile = useCallback(async (authUser) => {
    if (!authUser || !supabase) {
      setCurrentUser(null);
      return null;
    }

    const { data: userRow, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', authUser.id)
      .maybeSingle();

    if (error || !userRow) {
      const fallbackRole = normalizeRole(authUser.user_metadata?.role || 'buyer');
      const basicProfile = {
        id: authUser.id,
        email: authUser.email,
        name: authUser.user_metadata?.full_name || authUser.email?.split('@')[0] || 'User',
        mobile: authUser.user_metadata?.mobile || '',
        role: fallbackRole,
        accountStatus: 'active',
        approvalStatus: fallbackRole === 'farmer' ? 'pending' : 'approved',
      };
      setCurrentUser(basicProfile);
      return basicProfile;
    }

    let buyerProfile = null;
    let farmerProfile = null;

    if (userRow.role === 'buyer') {
      const { data } = await supabase
        .from('buyer_profiles')
        .select('*')
        .eq('user_id', authUser.id)
        .maybeSingle();
      buyerProfile = data || null;
    } else if (userRow.role === 'farmer') {
      const { data } = await supabase
        .from('farmer_profiles')
        .select('*')
        .eq('user_id', authUser.id)
        .maybeSingle();
      farmerProfile = data || null;
    }

    const fullUser = {
      id: userRow.id,
      email: userRow.email,
      name: userRow.full_name,
      mobile: userRow.mobile,
      role: normalizeRole(userRow.role),
      accountStatus: userRow.account_status,
      approvalStatus: farmerProfile?.approval_status || (userRow.role === 'farmer' ? 'pending' : 'approved'),
      buyerProfile,
      farmerProfile,
      location:
        buyerProfile?.village_town ||
        farmerProfile?.farm_location ||
        'Hassan, Karnataka',
    };

    setCurrentUser(fullUser);
    return fullUser;
  }, []);

  useEffect(() => {
    if (!supabase) return;

    let active = true;

    supabase.auth.getSession().then(async ({ data }) => {
      if (!active) return;
      if (data?.session?.user) {
        await loadUserProfile(data.session.user);
      } else {
        setCurrentUser(null);
      }
      if (active) setAuthLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        loadUserProfile(session.user);
      } else {
        setCurrentUser(null);
      }
    });

    return () => {
      active = false;
      listener?.subscription?.unsubscribe();
    };
  }, [loadUserProfile]);

  const login = useCallback(async (email, password) => {
    if (!supabase) {
      throw new Error(
        'Supabase is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file.'
      );
    }

    setAuthLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });

      if (error) {
        throw new Error(error.message);
      }

      const profile = await loadUserProfile(data.user);
      if (profile?.accountStatus === 'suspended') {
        await supabase.auth.signOut();
        setCurrentUser(null);
        throw new Error('This account has been suspended by the Super Admin.');
      }

      return profile;
    } finally {
      setAuthLoading(false);
    }
  }, [loadUserProfile]);

  const register = useCallback(async (formData) => {
    if (!supabase) {
      throw new Error(
        'Supabase is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file.'
      );
    }

    const cleanRole = normalizeRole(formData.role);
    if (cleanRole !== 'buyer' && cleanRole !== 'farmer') {
      throw new Error('Public registration is only available for Buyer and Farmer accounts.');
    }

    setAuthLoading(true);
    try {
      const cleanEmail = formData.email.trim().toLowerCase();
      const { data: authData, error: signUpError } = await supabase.auth.signUp({
        email: cleanEmail,
        password: formData.password,
        options: {
          data: {
            full_name: formData.name.trim(),
            mobile: formData.mobile.trim(),
            role: cleanRole,
          },
        },
      });

      if (signUpError) {
        throw new Error(signUpError.message);
      }

      const userId = authData.user?.id;
      if (!userId) {
        throw new Error('Account creation did not return a user ID.');
      }

      const { error: userInsertErr } = await supabase.from('users').insert({
        id: userId,
        full_name: formData.name.trim(),
        email: cleanEmail,
        mobile: formData.mobile.trim(),
        role: cleanRole,
        account_status: 'active',
      });

      if (userInsertErr) {
        throw new Error(userInsertErr.message);
      }

      if (cleanRole === 'buyer') {
        const { error: buyerErr } = await supabase.from('buyer_profiles').insert({
          user_id: userId,
          address: formData.address.trim(),
          village_town: formData.villageTown.trim(),
          district: formData.district.trim(),
          state: formData.state.trim(),
          pin_code: formData.pinCode.trim(),
        });
        if (buyerErr) throw new Error(buyerErr.message);
      } else {
        let farmPhotoUrl = '';
        if (formData.farmPhotoFile) {
          const ext = formData.farmPhotoFile.name.split('.').pop() || 'jpg';
          const filePath = `${userId}/farm-${Date.now()}.${ext}`;
          const { error: uploadErr } = await supabase.storage
            .from('farm-photos')
            .upload(filePath, formData.farmPhotoFile, { upsert: true });
          if (!uploadErr) {
            const { data: pub } = supabase.storage.from('farm-photos').getPublicUrl(filePath);
            farmPhotoUrl = pub?.publicUrl || '';
          }
        }

        const { error: farmerErr } = await supabase.from('farmer_profiles').insert({
          user_id: userId,
          farm_name: formData.farmName.trim(),
          farm_location: formData.farmLocation.trim(),
          village: formData.village.trim(),
          district: formData.district.trim(),
          state: formData.state.trim(),
          pin_code: formData.pinCode.trim(),
          product_categories: formData.productCategories || [],
          farm_photo_url: farmPhotoUrl,
          food_safety_info: formData.foodSafetyInfo?.trim() || '',
          approval_status: 'pending',
        });
        if (farmerErr) throw new Error(farmerErr.message);
      }

      if (authData.session?.user) {
        return await loadUserProfile(authData.session.user);
      }

      return {
        id: userId,
        email: cleanEmail,
        name: formData.name.trim(),
        role: cleanRole,
        emailConfirmationRequired: true,
      };
    } finally {
      setAuthLoading(false);
    }
  }, [loadUserProfile]);

  const logout = useCallback(async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setCurrentUser(null);
  }, []);

  const requestPasswordReset = useCallback(async (email) => {
    if (!supabase) {
      throw new Error(
        'Supabase is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file.'
      );
    }

    setAuthLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
        redirectTo: `${window.location.origin}/login`,
      });
      if (error) throw new Error(error.message);
      return { success: true };
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!supabase) return null;
    const { data } = await supabase.auth.getUser();
    if (data?.user) {
      return await loadUserProfile(data.user);
    }
    return null;
  }, [loadUserProfile]);

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isAuthenticated: Boolean(currentUser),
        authLoading,
        supabaseReady,
        login,
        register,
        logout,
        requestPasswordReset,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
