/* eslint-disable react-refresh/only-export-components */
/**
 * AdminContext — Production Super Admin State Management (Supabase)
 *
 * Manages real database records only (no fabricated users, orders, or reviews).
 */

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import { useAuth } from './AuthContext';

export const AdminContext = createContext();

export function AdminProvider({ children }) {
  const { currentUser } = useAuth();
  const isAdmin = currentUser?.role === 'admin';

  const [buyers, setBuyers] = useState([]);
  const [farmers, setFarmers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [allOrders, setAllOrders] = useState([]);
  const [payments, setPayments] = useState([]);
  const [settlements, setSettlements] = useState([]);
  const [feedbackList, setFeedbackList] = useState([]);
  const [supportRequests, setSupportRequests] = useState([]);
  const [websiteSettings, setWebsiteSettings] = useState({
    support_email: 'support@farmcart.in',
    support_phone: '',
    service_region: 'Hassan District, Karnataka',
    announcement_banner: '',
  });
  const [loadingAdmin, setLoadingAdmin] = useState(false);

  const refreshAdminData = useCallback(async () => {
    if (!isSupabaseConfigured() || !supabase || !isAdmin) return;

    setLoadingAdmin(true);
    try {
      const [
        usersRes,
        buyerProfRes,
        farmerProfRes,
        catRes,
        ordersRes,
        payRes,
        settleRes,
        fbRes,
        supRes,
        webRes,
      ] = await Promise.all([
        supabase.from('users').select('*').order('created_at', { ascending: false }),
        supabase.from('buyer_profiles').select('*'),
        supabase.from('farmer_profiles').select('*'),
        supabase.from('categories').select('*').order('sort_order'),
        supabase.from('orders').select('*, order_items(*)').order('created_at', { ascending: false }),
        supabase.from('payments').select('*').order('created_at', { ascending: false }),
        supabase.from('farmer_settlements').select('*').order('created_at', { ascending: false }),
        supabase.from('feedback').select('*').order('created_at', { ascending: false }),
        supabase.from('support_requests').select('*').order('created_at', { ascending: false }),
        supabase.from('website_settings').select('*').eq('id', 1).maybeSingle(),
      ]);

      const usersData = usersRes.data || [];
      const buyerMap = new Map((buyerProfRes.data || []).map((b) => [b.user_id, b]));
      const farmerMap = new Map((farmerProfRes.data || []).map((f) => [f.user_id, f]));

      setBuyers(
        usersData
          .filter((u) => u.role === 'buyer')
          .map((u) => ({ ...u, profile: buyerMap.get(u.id) || null }))
      );

      setFarmers(
        usersData
          .filter((u) => u.role === 'farmer')
          .map((u) => ({ ...u, profile: farmerMap.get(u.id) || null }))
      );

      if (Array.isArray(catRes.data)) setCategories(catRes.data);
      if (Array.isArray(ordersRes.data)) setAllOrders(ordersRes.data);
      if (Array.isArray(payRes.data)) setPayments(payRes.data);
      if (Array.isArray(settleRes.data)) setSettlements(settleRes.data);
      if (Array.isArray(fbRes.data)) setFeedbackList(fbRes.data);
      if (Array.isArray(supRes.data)) setSupportRequests(supRes.data);
      if (webRes.data) setWebsiteSettings(webRes.data);
    } finally {
      setLoadingAdmin(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (!isSupabaseConfigured() || !supabase || !isAdmin) return;
    const timer = setTimeout(() => {
      refreshAdminData();
    }, 0);
    return () => clearTimeout(timer);
  }, [isAdmin, refreshAdminData]);

  const setUserAccountStatus = useCallback(
    async (userId, accountStatus) => {
      if (!supabase) return;
      await supabase.from('users').update({ account_status: accountStatus }).eq('id', userId);
      await refreshAdminData();
    },
    [refreshAdminData]
  );

  const setFarmerApproval = useCallback(
    async (farmerUserId, approvalStatus) => {
      if (!supabase || !currentUser?.id) return;
      await supabase
        .from('farmer_profiles')
        .update({
          approval_status: approvalStatus,
          approved_by: currentUser.id,
          approved_at: new Date().toISOString(),
        })
        .eq('user_id', farmerUserId);
      await refreshAdminData();
    },
    [currentUser, refreshAdminData]
  );

  const verifyPayment = useCallback(
    async (paymentId, orderId, decision, notes = '') => {
      if (!supabase || !currentUser?.id) return;
      const isApproved = decision === 'verified';
      await supabase
        .from('payments')
        .update({
          status: isApproved ? 'verified' : 'rejected',
          verified_by: currentUser.id,
          verification_notes: notes,
          verified_at: new Date().toISOString(),
        })
        .eq('id', paymentId);

      await supabase
        .from('orders')
        .update({
          payment_status: isApproved ? 'payment_verified' : 'payment_rejected',
          order_status: isApproved ? 'order_confirmed' : 'cancelled',
          updated_at: new Date().toISOString(),
        })
        .eq('id', orderId);

      await refreshAdminData();
    },
    [currentUser, refreshAdminData]
  );

  const markCodCollected = useCallback(
    async (paymentId, orderId) => {
      if (!supabase || !currentUser?.id) return;
      await supabase
        .from('payments')
        .update({
          status: 'cod_collected',
          verified_by: currentUser.id,
          verified_at: new Date().toISOString(),
        })
        .eq('id', paymentId);

      await supabase
        .from('orders')
        .update({ payment_status: 'cod_collected', updated_at: new Date().toISOString() })
        .eq('id', orderId);

      await refreshAdminData();
    },
    [currentUser, refreshAdminData]
  );

  const updateOrderStatusAdmin = useCallback(
    async (orderId, orderStatus) => {
      if (!supabase) return;
      await supabase
        .from('orders')
        .update({ order_status: orderStatus, updated_at: new Date().toISOString() })
        .eq('id', orderId);
      await refreshAdminData();
    },
    [refreshAdminData]
  );

  const saveUpiSettings = useCallback(
    async ({ upiId, accountHolderName, isEnabled, qrFile, existingQrUrl }) => {
      if (!supabase || !currentUser?.id) return;
      let qrCodeUrl = existingQrUrl || '';

      if (qrFile) {
        const ext = qrFile.name.split('.').pop() || 'png';
        const path = `upi-qr-${Date.now()}.${ext}`;
        const { error: upErr } = await supabase.storage
          .from('upi-qr')
          .upload(path, qrFile, { upsert: true });
        if (!upErr) {
          const { data } = supabase.storage.from('upi-qr').getPublicUrl(path);
          qrCodeUrl = data?.publicUrl || qrCodeUrl;
        }
      }

      await supabase.from('upi_settings').upsert({
        id: 1,
        upi_id: upiId.trim(),
        account_holder_name: accountHolderName.trim(),
        qr_code_url: qrCodeUrl,
        is_enabled: Boolean(isEnabled),
        updated_by: currentUser.id,
        updated_at: new Date().toISOString(),
      });
    },
    [currentUser]
  );

  const recordSettlement = useCallback(
    async (payload) => {
      if (!supabase || !currentUser?.id) return;
      await supabase.from('farmer_settlements').insert({
        farmer_id: payload.farmerId,
        farmer_name: payload.farmerName,
        order_id: payload.orderId,
        product_amount: Number(payload.productAmount),
        platform_fee: Number(payload.platformFee || 0),
        settlement_amount: Number(payload.settlementAmount),
        settlement_status: payload.status || 'settled',
        settlement_date: payload.status === 'settled' ? new Date().toISOString() : null,
        transaction_reference: payload.transactionReference?.trim() || null,
        recorded_by: currentUser.id,
      });
      await refreshAdminData();
    },
    [currentUser, refreshAdminData]
  );

  const addCategory = useCallback(
    async (name) => {
      if (!supabase || !name.trim()) return;
      const slug = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
      await supabase.from('categories').insert({ name: name.trim(), slug });
      await refreshAdminData();
    },
    [refreshAdminData]
  );

  const toggleLocationActive = useCallback(
    async (locId, isActive) => {
      if (!supabase) return;
      await supabase.from('delivery_locations').update({ is_active: isActive }).eq('id', locId);
    },
    []
  );

  const moderateFeedback = useCallback(
    async (id, moderationStatus) => {
      if (!supabase) return;
      await supabase
        .from('feedback')
        .update({ moderation_status: moderationStatus })
        .eq('id', id);
      await refreshAdminData();
    },
    [refreshAdminData]
  );

  const updateSupportStatus = useCallback(
    async (id, status) => {
      if (!supabase) return;
      await supabase
        .from('support_requests')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', id);
      await refreshAdminData();
    },
    [refreshAdminData]
  );

  const saveWebsiteSettings = useCallback(
    async (settings) => {
      if (!supabase) return;
      await supabase.from('website_settings').upsert({
        id: 1,
        ...settings,
        updated_at: new Date().toISOString(),
      });
      await refreshAdminData();
    },
    [refreshAdminData]
  );

  return (
    <AdminContext.Provider
      value={{
        buyers,
        farmers,
        categories,
        allOrders,
        payments,
        settlements,
        feedbackList,
        supportRequests,
        websiteSettings,
        loadingAdmin,
        refreshAdminData,
        setUserAccountStatus,
        setFarmerApproval,
        verifyPayment,
        markCodCollected,
        updateOrderStatusAdmin,
        saveUpiSettings,
        recordSettlement,
        addCategory,
        toggleLocationActive,
        moderateFeedback,
        updateSupportStatus,
        saveWebsiteSettings,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error('useAdmin must be used within an AdminProvider');
  }
  return context;
}
