/* eslint-disable react-refresh/only-export-components */
/**
 * CropContext — Central state management for crop listings, inventory stock,
 * farmer orders, and buyer order history.
 *
 * Capabilities:
 *  - Stores crop listings and persists them to localStorage
 *  - Syncs with Stage 7 backend API when VITE_API_URL is configured
 *  - Allows farmers to add, update (price/stock), and delete crops
 *  - Connects buyer checkout directly to crop stock deduction & farmer orders
 *  - Syncs farmer status updates back to buyer order history
 */

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { sampleCrops, sampleFarmerOrders, categoryEmojiMap } from '../data/sampleData';
import { isApiConfigured, marketplaceApi } from '../services/api';

export const CropContext = createContext();

const CROPS_STORAGE_KEY = 'farmmarket_crops';
const ORDERS_STORAGE_KEY = 'farmmarket_farmer_orders';
const BUYER_ORDERS_STORAGE_KEY = 'farmmarket_buyer_orders';

function pickEmoji(category, name) {
  const n = (name || '').toLowerCase();
  if (n.includes('apple')) return '🍎';
  if (n.includes('mango')) return '🥭';
  if (n.includes('banana')) return '🍌';
  if (n.includes('tomato')) return '🍅';
  if (n.includes('potato')) return '🥔';
  if (n.includes('onion')) return '🧅';
  if (n.includes('chilli') || n.includes('pepper')) return '🌶️';
  if (n.includes('rice') || n.includes('wheat') || n.includes('grain')) return '🌾';
  if (n.includes('corn')) return '🌽';
  if (n.includes('carrot')) return '🥕';
  if (n.includes('garlic')) return '🧄';
  return categoryEmojiMap[category] || '🌱';
}

export function CropProvider({ children }) {
  // ── Crops state ──
  const [crops, setCrops] = useState(() => {
    try {
      const saved = localStorage.getItem(CROPS_STORAGE_KEY);
      return saved ? JSON.parse(saved) : sampleCrops;
    } catch {
      return sampleCrops;
    }
  });

  // ── Farmer orders state ──
  const [orders, setOrders] = useState(() => {
    try {
      const saved = localStorage.getItem(ORDERS_STORAGE_KEY);
      return saved ? JSON.parse(saved) : sampleFarmerOrders;
    } catch {
      return sampleFarmerOrders;
    }
  });

  // ── Buyer order history state ──
  const [buyerOrders, setBuyerOrders] = useState(() => {
    try {
      const saved = localStorage.getItem(BUYER_ORDERS_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Track whether Stage 7 backend API is active
  const [apiConnected, setApiConnected] = useState(false);

  // Hydrate from Stage 7 backend API if VITE_API_URL is configured
  useEffect(() => {
    if (!isApiConfigured()) return;

    let cancelled = false;
    async function hydrateFromApi() {
      try {
        const [apiCrops, apiOrders] = await Promise.all([
          marketplaceApi.getCrops(),
          marketplaceApi.getOrders(),
        ]);
        if (!cancelled) {
          if (Array.isArray(apiCrops) && apiCrops.length > 0) {
            setCrops(apiCrops);
          }
          if (Array.isArray(apiOrders?.farmerOrders)) {
            setOrders(apiOrders.farmerOrders);
          }
          if (Array.isArray(apiOrders?.buyerOrders)) {
            setBuyerOrders(apiOrders.buyerOrders);
          }
          setApiConnected(true);
        }
      } catch {
        if (!cancelled) setApiConnected(false);
      }
    }

    hydrateFromApi();
    return () => {
      cancelled = true;
    };
  }, []);

  // Sync crops to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(CROPS_STORAGE_KEY, JSON.stringify(crops));
    } catch {
      // Storage unavailable
    }
  }, [crops]);

  // Sync farmer orders to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // Storage unavailable
    }
  }, [orders]);

  // Sync buyer orders to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(BUYER_ORDERS_STORAGE_KEY, JSON.stringify(buyerOrders));
    } catch {
      // Storage unavailable
    }
  }, [buyerOrders]);

  /**
   * Add a new crop listing.
   */
  const addCrop = useCallback((cropData) => {
    const newCrop = {
      id: Date.now(),
      name: cropData.name.trim(),
      category: cropData.category,
      price: Number(cropData.price),
      unit: cropData.unit || 'kg',
      stock: Number(cropData.stock),
      farmer: cropData.farmer?.trim() || 'Ramesh Kumar (You)',
      farmerId: cropData.farmerId || 1,
      farmLocation: cropData.farmLocation?.trim() || 'Nashik, Maharashtra',
      publicHub: cropData.publicHub?.trim() || 'Lasalgaon Mandi Hub, Nashik',
      coordinates: cropData.coordinates || { lat: 19.9975, lng: 73.7898 },
      serviceRadiusKm: Number(cropData.serviceRadiusKm) || 25,
      description: cropData.description?.trim() || 'Fresh crop straight from farm.',
      emoji: cropData.emoji || pickEmoji(cropData.category, cropData.name),
      imageUrl: cropData.imageUrl?.trim() || '',
      dateAdded: new Date().toISOString().split('T')[0],
    };

    setCrops((prev) => [newCrop, ...prev]);

    if (isApiConfigured()) {
      marketplaceApi.createCrop(newCrop).catch(() => {});
    }

    return newCrop;
  }, []);

  /**
   * Update an existing crop listing (e.g. price, stock, description).
   */
  const updateCrop = useCallback((cropId, updatedFields) => {
    setCrops((prev) =>
      prev.map((c) => {
        if (c.id === cropId) {
          return {
            ...c,
            ...updatedFields,
            price: updatedFields.price !== undefined ? Number(updatedFields.price) : c.price,
            stock: updatedFields.stock !== undefined ? Number(updatedFields.stock) : c.stock,
          };
        }
        return c;
      })
    );

    if (isApiConfigured()) {
      marketplaceApi.updateCrop(cropId, updatedFields).catch(() => {});
    }
  }, []);

  /**
   * Delete a crop listing.
   */
  const deleteCrop = useCallback((cropId) => {
    setCrops((prev) => prev.filter((c) => c.id !== cropId));

    if (isApiConfigured()) {
      marketplaceApi.deleteCrop(cropId).catch(() => {});
    }
  }, []);

  /**
   * Record a customer order:
   *  1. Deducts ordered quantities from live crop stock
   *  2. Appends per-crop orders to Farmer Dashboard's Orders Received list
   *  3. Appends full order to Buyer's Order History
   */
  const placeCustomerOrder = useCallback((order) => {
    const qtyByCropId = new Map();
    order.items.forEach((item) => {
      qtyByCropId.set(item.id, (qtyByCropId.get(item.id) || 0) + Number(item.quantity));
    });

    // 1. Deduct stock from crops
    setCrops((prev) =>
      prev.map((crop) => {
        const orderedQty = qtyByCropId.get(crop.id);
        if (!orderedQty) return crop;
        return {
          ...crop,
          stock: Math.max(0, Number(crop.stock) - orderedQty),
        };
      })
    );

    // 2. Create farmer-facing order line entries
    const newFarmerOrders = order.items.map((item, idx) => ({
      id: order.items.length === 1 ? order.orderId : `${order.orderId}-${idx + 1}`,
      parentOrderId: order.orderId,
      cropId: item.id,
      date: order.date,
      buyerName: order.buyer.name,
      buyerPhone: order.buyer.phone,
      cropName: item.name,
      farmer: item.farmer,
      quantity: Number(item.quantity),
      unit: item.unit,
      pricePerUnit: Number(item.price),
      totalPrice: Number(item.price) * Number(item.quantity),
      status: 'Confirmed',
      deliveryAddress: order.buyer.address,
    }));

    setOrders((prev) => [...newFarmerOrders, ...prev]);

    // 3. Save buyer-facing order summary
    const buyerOrderRecord = {
      ...order,
      status: 'Confirmed',
      farmerOrders: newFarmerOrders.map((fo) => ({
        id: fo.id,
        cropId: fo.cropId,
        cropName: fo.cropName,
        farmer: fo.farmer,
        status: 'Confirmed',
      })),
    };

    setBuyerOrders((prev) => [buyerOrderRecord, ...prev]);

    if (isApiConfigured()) {
      marketplaceApi.submitOrder(buyerOrderRecord).catch(() => {});
    }

    return buyerOrderRecord;
  }, []);

  /**
   * Update the status of an order (e.g., Confirmed -> Dispatched -> Delivered)
   * and reflect it in Buyer Order History.
   */
  const updateOrderStatus = useCallback((farmerOrderId, newStatus) => {
    let matchedParentId = null;

    setOrders((prev) =>
      prev.map((ord) => {
        if (ord.id === farmerOrderId) {
          matchedParentId = ord.parentOrderId || ord.id;
          return { ...ord, status: newStatus };
        }
        return ord;
      })
    );

    setBuyerOrders((prev) =>
      prev.map((bOrder) => {
        const matchesDirect = bOrder.orderId === farmerOrderId || bOrder.orderId === matchedParentId;
        const matchesChild = bOrder.farmerOrders?.some((fo) => fo.id === farmerOrderId);
        if (!matchesDirect && !matchesChild) return bOrder;

        const updatedFarmerOrders = (bOrder.farmerOrders || []).map((fo) =>
          fo.id === farmerOrderId ? { ...fo, status: newStatus } : fo
        );

        return {
          ...bOrder,
          status: updatedFarmerOrders.length <= 1 ? newStatus : updatedFarmerOrders[0].status,
          farmerOrders: updatedFarmerOrders,
        };
      })
    );

    if (isApiConfigured()) {
      marketplaceApi.updateOrderStatus(farmerOrderId, newStatus).catch(() => {});
    }
  }, []);

  /**
   * Reset data to the original initial sample crops & orders.
   */
  const resetToSampleData = useCallback(() => {
    setCrops(sampleCrops);
    setOrders(sampleFarmerOrders);
    setBuyerOrders([]);
    try {
      localStorage.removeItem(CROPS_STORAGE_KEY);
      localStorage.removeItem(ORDERS_STORAGE_KEY);
      localStorage.removeItem(BUYER_ORDERS_STORAGE_KEY);
    } catch {
      // Ignore
    }
  }, []);

  return (
    <CropContext.Provider
      value={{
        crops,
        orders,
        buyerOrders,
        apiConnected,
        addCrop,
        updateCrop,
        deleteCrop,
        placeCustomerOrder,
        updateOrderStatus,
        resetToSampleData,
      }}
    >
      {children}
    </CropContext.Provider>
  );
}

// Hook to access crop context anywhere
export function useCrops() {
  const context = useContext(CropContext);
  if (!context) {
    throw new Error('useCrops must be used within a CropProvider');
  }
  return context;
}
