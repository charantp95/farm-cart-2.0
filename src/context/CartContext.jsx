/* eslint-disable react-refresh/only-export-components */
/**
 * CartContext — Central state management for the shopping cart.
 *
 * Capabilities:
 *  - Stores cart items in React state and persists them to localStorage
 *  - Synchronizes available stock limits against live CropContext inventory
 *  - Calculates item counts and totals in Indian Rupees (₹)
 *  - Connects checkout to CropContext so orders deduct stock and create Farmer Orders
 */

import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { useCrops } from './CropContext';

export const CartContext = createContext();

const STORAGE_KEY = 'farmmarket_cart';
const LAST_ORDER_KEY = 'farmmarket_last_order';

function createDemoOrderId() {
  return 'FM-' + Math.floor(100000 + Math.random() * 900000);
}

function getFormattedTimestamp() {
  return new Date().toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export function CartProvider({ children }) {
  const { crops, placeCustomerOrder } = useCrops();

  // Initialize cart from localStorage if available
  const [rawCartItems, setRawCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Most recently placed order for the confirmation page
  const [lastOrder, setLastOrder] = useState(() => {
    try {
      const saved = localStorage.getItem(LAST_ORDER_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Merge cart items with latest crop price & stock from CropContext
  const cartItems = useMemo(() => {
    return rawCartItems.map((item) => {
      const liveCrop = crops.find((c) => c.id === item.id);
      if (!liveCrop) return item;
      const clampedQty = liveCrop.stock > 0 ? Math.min(item.quantity, liveCrop.stock) : 0;
      return {
        ...item,
        price: liveCrop.price,
        stock: liveCrop.stock,
        imageUrl: liveCrop.imageUrl ?? item.imageUrl,
        quantity: clampedQty,
      };
    });
  }, [rawCartItems, crops]);

  // Keep localStorage synchronized whenever cart updates
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(rawCartItems));
    } catch {
      // Storage unavailable or disabled
    }
  }, [rawCartItems]);

  /**
   * Add a crop to the cart, bounded by live stock.
   */
  const addToCart = useCallback(
    (crop, quantity = 1) => {
      const liveCrop = crops.find((c) => c.id === crop.id) || crop;
      if (liveCrop.stock <= 0) return;

      setRawCartItems((prevItems) => {
        const existing = prevItems.find((item) => item.id === crop.id);

        if (existing) {
          const newQty = Math.min(existing.quantity + quantity, liveCrop.stock);
          return prevItems.map((item) =>
            item.id === crop.id ? { ...liveCrop, quantity: newQty } : item
          );
        }

        const initialQty = Math.min(quantity, liveCrop.stock);
        return [...prevItems, { ...liveCrop, quantity: initialQty }];
      });
    },
    [crops]
  );

  /**
   * Update quantity of an item in the cart, bounded between 1 and live stock.
   */
  const updateQuantity = useCallback(
    (cropId, newQuantity) => {
      setRawCartItems((prevItems) =>
        prevItems.map((item) => {
          if (item.id === cropId) {
            const liveCrop = crops.find((c) => c.id === cropId) || item;
            if (liveCrop.stock <= 0) return { ...item, stock: 0, quantity: 0 };
            const validQty = Math.max(1, Math.min(newQuantity, liveCrop.stock));
            return { ...item, stock: liveCrop.stock, quantity: validQty };
          }
          return item;
        })
      );
    },
    [crops]
  );

  /**
   * Remove an item completely from the cart.
   */
  const removeFromCart = useCallback((cropId) => {
    setRawCartItems((prevItems) => prevItems.filter((item) => item.id !== cropId));
  }, []);

  /**
   * Clear all items from the cart.
   */
  const clearCart = useCallback(() => {
    setRawCartItems([]);
  }, []);

  // ── Calculated values ──
  const totalItemsCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const deliveryFee = subtotal > 0 ? (subtotal >= 500 ? 0 : 40) : 0;
  const total = subtotal + deliveryFee;

  /**
   * Place an order:
   *  - Filters valid in-stock items
   *  - Calls placeCustomerOrder (deducts inventory stock + creates Farmer Orders + saves Buyer History)
   *  - Saves lastOrder and clears cart
   */
  const placeDemoOrder = useCallback(
    (buyerDetails) => {
      const orderableItems = cartItems.filter((item) => item.quantity > 0 && item.stock >= item.quantity);
      if (orderableItems.length === 0) {
        return { error: 'Your cart items are currently out of stock. Please update your cart.' };
      }

      const orderSubtotal = orderableItems.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
      );
      const orderDelivery = orderSubtotal >= 500 ? 0 : 40;
      const orderTotal = orderSubtotal + orderDelivery;

      const order = {
        orderId: createDemoOrderId(),
        date: getFormattedTimestamp(),
        buyer: buyerDetails,
        items: orderableItems,
        subtotal: orderSubtotal,
        deliveryFee: orderDelivery,
        total: orderTotal,
        status: 'Confirmed',
      };

      // Deduct stock & log to Farmer Dashboard + Buyer Order History
      placeCustomerOrder(order);

      setLastOrder(order);
      try {
        localStorage.setItem(LAST_ORDER_KEY, JSON.stringify(order));
      } catch {
        // Storage unavailable
      }

      clearCart();
      return order;
    },
    [cartItems, placeCustomerOrder, clearCart]
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        placeDemoOrder,
        lastOrder,
        totalItemsCount,
        subtotal,
        deliveryFee,
        total,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
