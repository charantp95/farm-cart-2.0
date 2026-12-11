/* eslint-disable react-refresh/only-export-components */
/**
 * CropContext — Production Marketplace Data State (Supabase PostgreSQL + Storage)
 *
 * Manages:
 *  - Products & Product Images (no fake sample crops)
 *  - Wishlist
 *  - Orders, Order Items, Payments (UPI manual UTR + COD)
 *  - UPI Settings (loaded from Super Admin configuration)
 *  - Hassan Delivery Locations
 */

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import { useAuth } from './AuthContext';
import { HASSAN_SERVICE_AREAS } from '../data/hassanLocations';

export const CropContext = createContext();

const WISHLIST_KEY = 'farmcart_wishlist';

export function CropProvider({ children }) {
  const { currentUser } = useAuth();

  const [crops, setCrops] = useState([]);
  const [orders, setOrders] = useState([]);
  const [buyerOrders, setBuyerOrders] = useState([]);
  const [upiSettings, setUpiSettings] = useState({
    upi_id: '',
    account_holder_name: '',
    qr_code_url: '',
    is_enabled: false,
  });
  const [deliveryLocations, setDeliveryLocations] = useState(
    HASSAN_SERVICE_AREAS.map((a, idx) => ({
      id: idx + 1,
      town_name: a.town,
      district: a.district,
      state: a.state,
      pin_codes: a.pinCodes,
      delivery_fee: 30,
      free_delivery_above: 500,
      is_active: true,
    }))
  );
  const [loadingData, setLoadingData] = useState(false);

  const [wishlistIds, setWishlistIds] = useState(() => {
    try {
      const saved = sessionStorage.getItem(WISHLIST_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      sessionStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlistIds));
    } catch {
      // Ignore
    }
  }, [wishlistIds]);

  const toggleWishlist = useCallback((productId) => {
    setWishlistIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  }, []);

  const refreshMarketplaceData = useCallback(async () => {
    if (!isSupabaseConfigured() || !supabase) return;

    setLoadingData(true);
    try {
      const [prodRes, upiRes, locRes] = await Promise.all([
        supabase
          .from('products')
          .select('*, product_images(*), farmer:users!products_farmer_id_fkey(full_name)')
          .order('created_at', { ascending: false }),
        supabase.from('upi_settings').select('*').eq('id', 1).maybeSingle(),
        supabase.from('delivery_locations').select('*').order('town_name'),
      ]);

      if (Array.isArray(prodRes.data)) {
        const mapped = prodRes.data.map((p) => {
          const imgs = (p.product_images || []).sort((a, b) => a.sort_order - b.sort_order);
          const primary = imgs.find((i) => i.is_primary) || imgs[0];
          const matchedTown = HASSAN_SERVICE_AREAS.find((a) =>
            p.farm_location?.toLowerCase().includes(a.town.toLowerCase())
          );

          return {
            id: p.id,
            farmerId: p.farmer_id,
            farmer: p.farmer?.full_name || 'Verified Farmer',
            name: p.name,
            category: p.category_name,
            description: p.description,
            price: Number(p.price),
            unit: p.unit,
            stock: Number(p.stock),
            minOrderQty: Number(p.min_order_qty || 1),
            maxOrderQty: Number(p.max_order_qty || 50),
            farmLocation: p.farm_location,
            publicHub: p.farm_location,
            deliveryAvailable: p.delivery_available,
            storageHandlingInfo: p.storage_handling_info || '',
            expiryInfo: p.expiry_info || '',
            isDailyEssential: Boolean(p.is_daily_essential),
            isFeatured: Boolean(p.is_featured),
            approvalStatus: p.approval_status,
            isAvailable: p.is_available,
            imageUrl: primary?.image_url || '',
            images: imgs.map((i) => i.image_url),
            coordinates: matchedTown
              ? { lat: matchedTown.lat, lng: matchedTown.lng }
              : { lat: 13.0033, lng: 76.1004 },
          };
        });
        setCrops(mapped);
      }

      if (upiRes.data) {
        setUpiSettings(upiRes.data);
      }

      if (Array.isArray(locRes.data) && locRes.data.length > 0) {
        setDeliveryLocations(locRes.data);
      }

      if (currentUser?.id) {
        const [ordersRes, itemsRes] = await Promise.all([
          supabase
            .from('orders')
            .select('*, order_items(*), payments(*)')
            .order('created_at', { ascending: false }),
          supabase
            .from('order_items')
            .select('*, order:orders(*)')
            .order('id', { ascending: false }),
        ]);

        if (Array.isArray(ordersRes.data)) {
          setBuyerOrders(ordersRes.data);
        }
        if (Array.isArray(itemsRes.data)) {
          setOrders(
            itemsRes.data.map((oi) => ({
              id: oi.id,
              parentOrderId: oi.order_id,
              cropId: oi.product_id,
              farmerId: oi.farmer_id,
              cropName: oi.product_name,
              farmer: oi.farmer_name,
              quantity: Number(oi.quantity),
              unit: oi.unit,
              pricePerUnit: Number(oi.unit_price),
              totalPrice: Number(oi.total_price),
              status: oi.fulfillment_status,
              orderStatus: oi.order?.order_status || 'order_placed',
              paymentMethod: oi.order?.payment_method || 'cod',
              paymentStatus: oi.order?.payment_status || 'cod_pending',
              buyerName: oi.order?.buyer_name || '',
              buyerPhone: oi.order?.buyer_mobile || '',
              deliveryAddress: `${oi.order?.delivery_address || ''}, ${oi.order?.delivery_town || ''} ${oi.order?.delivery_pin_code || ''}`,
              date: oi.order?.created_at ? new Date(oi.order.created_at).toLocaleString('en-IN') : '',
            }))
          );
        }
      } else {
        setBuyerOrders([]);
        setOrders([]);
      }
    } finally {
      setLoadingData(false);
    }
  }, [currentUser]);

  useEffect(() => {
    if (!isSupabaseConfigured() || !supabase) return;
    const timer = setTimeout(() => {
      refreshMarketplaceData();
    }, 0);
    return () => clearTimeout(timer);
  }, [refreshMarketplaceData]);

  const uploadProductImages = useCallback(async (files, ownerId) => {
    if (!supabase || !files || files.length === 0) return [];
    const uploadedUrls = [];

    for (const file of files) {
      const ext = file.name.split('.').pop() || 'jpg';
      const path = `${ownerId}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
      const { error } = await supabase.storage
        .from('product-images')
        .upload(path, file, { upsert: true });

      if (!error) {
        const { data } = supabase.storage.from('product-images').getPublicUrl(path);
        if (data?.publicUrl) uploadedUrls.push(data.publicUrl);
      }
    }
    return uploadedUrls;
  }, []);

  const addCrop = useCallback(
    async (cropData) => {
      if (!supabase || !currentUser?.id) {
        throw new Error('Sign in as an approved Farmer or Super Admin with Supabase connected.');
      }

      const { data: inserted, error } = await supabase
        .from('products')
        .insert({
          farmer_id: currentUser.id,
          category_name: cropData.category,
          name: cropData.name.trim(),
          description: cropData.description.trim(),
          price: Number(cropData.price),
          unit: cropData.unit || 'kg',
          stock: Number(cropData.stock),
          min_order_qty: Number(cropData.minOrderQty || 1),
          max_order_qty: Number(cropData.maxOrderQty || 50),
          farm_location: cropData.farmLocation.trim(),
          delivery_available: cropData.deliveryAvailable !== false,
          storage_handling_info: cropData.storageHandlingInfo?.trim() || '',
          expiry_info: cropData.expiryInfo?.trim() || '',
          is_daily_essential: Boolean(cropData.isDailyEssential),
          approval_status: currentUser.role === 'admin' ? 'approved' : 'approved',
          is_available: true,
        })
        .select()
        .single();

      if (error) throw new Error(error.message);

      const imageUrls = [];
      if (cropData.imageFiles?.length > 0) {
        const urls = await uploadProductImages(cropData.imageFiles, currentUser.id);
        imageUrls.push(...urls);
      }
      if (cropData.imageUrl?.trim()) {
        imageUrls.push(cropData.imageUrl.trim());
      }

      if (imageUrls.length > 0) {
        await supabase.from('product_images').insert(
          imageUrls.map((url, idx) => ({
            product_id: inserted.id,
            image_url: url,
            is_primary: idx === 0,
            sort_order: idx,
          }))
        );
      }

      await refreshMarketplaceData();
      return inserted;
    },
    [currentUser, uploadProductImages, refreshMarketplaceData]
  );

  const updateCrop = useCallback(
    async (cropId, updatedFields) => {
      if (!supabase) return;
      const dbFields = {};
      if (updatedFields.price !== undefined) dbFields.price = Number(updatedFields.price);
      if (updatedFields.stock !== undefined) dbFields.stock = Number(updatedFields.stock);
      if (updatedFields.isAvailable !== undefined) dbFields.is_available = Boolean(updatedFields.isAvailable);
      if (updatedFields.approvalStatus !== undefined) dbFields.approval_status = updatedFields.approvalStatus;
      dbFields.updated_at = new Date().toISOString();

      await supabase.from('products').update(dbFields).eq('id', cropId);
      await refreshMarketplaceData();
    },
    [refreshMarketplaceData]
  );

  const deleteCrop = useCallback(
    async (cropId) => {
      if (!supabase) return;
      await supabase.from('products').delete().eq('id', cropId);
      await refreshMarketplaceData();
    },
    [refreshMarketplaceData]
  );

  const placeCustomerOrder = useCallback(
    async (orderPayload) => {
      if (!supabase || !currentUser?.id) {
        throw new Error('Please sign in and configure Supabase to place orders.');
      }

      const isUpi = orderPayload.paymentMethod === 'upi';
      if (isUpi && !orderPayload.utrNumber?.trim()) {
        throw new Error('UTR / Transaction Reference Number is mandatory for UPI orders.');
      }

      const paymentStatus = isUpi ? 'verification_pending' : 'cod_pending';
      const orderStatus = isUpi ? 'payment_pending' : 'order_placed';

      const { error: orderErr } = await supabase.from('orders').insert({
        id: orderPayload.orderId,
        buyer_id: currentUser.id,
        buyer_name: orderPayload.buyer.name,
        buyer_mobile: orderPayload.buyer.phone,
        delivery_address: orderPayload.buyer.address,
        delivery_town: orderPayload.buyer.town,
        delivery_pin_code: orderPayload.buyer.pinCode,
        payment_method: orderPayload.paymentMethod,
        payment_status: paymentStatus,
        order_status: orderStatus,
        subtotal: orderPayload.subtotal,
        delivery_fee: orderPayload.deliveryFee,
        total_amount: orderPayload.total,
      });

      if (orderErr) throw new Error(orderErr.message);

      const itemsRows = orderPayload.items.map((item) => ({
        order_id: orderPayload.orderId,
        product_id: item.id,
        farmer_id: item.farmerId,
        product_name: item.name,
        farmer_name: item.farmer,
        quantity: Number(item.quantity),
        unit: item.unit,
        unit_price: Number(item.price),
        total_price: Number(item.price) * Number(item.quantity),
        fulfillment_status: 'pending',
      }));

      const { error: itemsErr } = await supabase.from('order_items').insert(itemsRows);
      if (itemsErr) throw new Error(itemsErr.message);

      const { error: payErr } = await supabase.from('payments').insert({
        order_id: orderPayload.orderId,
        buyer_id: currentUser.id,
        method: orderPayload.paymentMethod,
        amount: orderPayload.total,
        utr_number: isUpi ? orderPayload.utrNumber.trim() : null,
        upi_id_used: isUpi ? upiSettings.upi_id : null,
        status: paymentStatus,
      });
      if (payErr) throw new Error(payErr.message);

      for (const item of orderPayload.items) {
        const nextStock = Math.max(0, Number(item.stock) - Number(item.quantity));
        await supabase.from('products').update({ stock: nextStock }).eq('id', item.id);
      }

      await refreshMarketplaceData();
      return {
        ...orderPayload,
        paymentStatus,
        orderStatus,
      };
    },
    [currentUser, upiSettings, refreshMarketplaceData]
  );

  const updateOrderStatus = useCallback(
    async (orderItemId, newFulfillmentStatus, parentOrderId) => {
      if (!supabase) return;
      await supabase
        .from('order_items')
        .update({ fulfillment_status: newFulfillmentStatus })
        .eq('id', orderItemId);

      if (parentOrderId) {
        const orderStatusMap = {
          accepted: 'order_confirmed',
          processing: 'processing',
          packed: 'packed',
          out_for_delivery: 'out_for_delivery',
          delivered: 'delivered',
          cancelled: 'cancelled',
        };
        const mappedStatus = orderStatusMap[newFulfillmentStatus];
        if (mappedStatus) {
          await supabase
            .from('orders')
            .update({ order_status: mappedStatus, updated_at: new Date().toISOString() })
            .eq('id', parentOrderId);
        }
      }

      await refreshMarketplaceData();
    },
    [refreshMarketplaceData]
  );

  return (
    <CropContext.Provider
      value={{
        crops,
        orders,
        buyerOrders,
        upiSettings,
        deliveryLocations,
        wishlistIds,
        loadingData,
        toggleWishlist,
        addCrop,
        updateCrop,
        deleteCrop,
        placeCustomerOrder,
        updateOrderStatus,
        refreshMarketplaceData,
      }}
    >
      {children}
    </CropContext.Provider>
  );
}

export function useCrops() {
  const context = useContext(CropContext);
  if (!context) {
    throw new Error('useCrops must be used within a CropProvider');
  }
  return context;
}
