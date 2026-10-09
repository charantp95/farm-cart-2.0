/* eslint-disable react-refresh/only-export-components */
/**
 * CropContext — Central state management for crop listings and farmer orders.
 *
 * Capabilities:
 *  - Stores crop listings and persists them to localStorage
 *  - Allows farmers to add, update (price/stock), and delete crops
 *  - Automatically reflects changes across the Buyer's Browse page and Cart
 *  - Manages farmer order records and status updates
 *  - Keeps demo data clearly labeled and reset-capable
 */

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { sampleCrops, sampleFarmerOrders, categoryEmojiMap } from '../data/sampleData';

export const CropContext = createContext();

const CROPS_STORAGE_KEY = 'farmmarket_crops';
const ORDERS_STORAGE_KEY = 'farmmarket_farmer_orders';

// Helper to pick a suitable emoji for a new crop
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

  // Sync crops to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(CROPS_STORAGE_KEY, JSON.stringify(crops));
    } catch {
      // Storage unavailable
    }
  }, [crops]);

  // Sync orders to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // Storage unavailable
    }
  }, [orders]);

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
  }, []);

  /**
   * Delete a crop listing.
   */
  const deleteCrop = useCallback((cropId) => {
    setCrops((prev) => prev.filter((c) => c.id !== cropId));
  }, []);

  /**
   * Update the status of an order (e.g., Confirmed -> Dispatched -> Delivered).
   */
  const updateOrderStatus = useCallback((orderId, newStatus) => {
    setOrders((prev) =>
      prev.map((ord) => (ord.id === orderId ? { ...ord, status: newStatus } : ord))
    );
  }, []);

  /**
   * Reset data to the original initial sample crops.
   */
  const resetToSampleData = useCallback(() => {
    setCrops(sampleCrops);
    setOrders(sampleFarmerOrders);
    try {
      localStorage.removeItem(CROPS_STORAGE_KEY);
      localStorage.removeItem(ORDERS_STORAGE_KEY);
    } catch {
      // Ignore
    }
  }, []);

  return (
    <CropContext.Provider
      value={{
        crops,
        orders,
        addCrop,
        updateCrop,
        deleteCrop,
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
