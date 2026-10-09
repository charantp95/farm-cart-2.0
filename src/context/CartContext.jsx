/* eslint-disable react-refresh/only-export-components */
/**
 * CartContext — Central state management for the shopping cart.
 *
 * Capabilities:
 *  - Stores cart items in React state and persists them to localStorage
 *  - Enforces sample stock limits so buyers cannot exceed available stock
 *  - Calculates item counts and totals in Indian Rupees (₹)
 *  - Manages the demo order submission and last placed order details
 */

import { createContext, useContext, useState, useEffect, useCallback } from 'react';

export const CartContext = createContext();

const STORAGE_KEY = 'farmmarket_cart';
const LAST_ORDER_KEY = 'farmmarket_last_order';

// Pure helper to generate simulated order IDs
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
  // Initialize cart from localStorage if available
  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Most recently placed demo order for the confirmation page
  const [lastOrder, setLastOrder] = useState(() => {
    try {
      const saved = localStorage.getItem(LAST_ORDER_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Keep localStorage synchronized whenever cartItems changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Storage unavailable or disabled
    }
  }, [cartItems]);

  /**
   * Add a crop to the cart.
   * If the item is already in the cart, increases quantity by 1
   * up to the maximum available stock.
   */
  const addToCart = useCallback((crop, quantity = 1) => {
    setCartItems((prevItems) => {
      const existing = prevItems.find((item) => item.id === crop.id);

      if (existing) {
        // Enforce stock limit
        const newQty = Math.min(existing.quantity + quantity, crop.stock);
        return prevItems.map((item) =>
          item.id === crop.id ? { ...item, quantity: newQty } : item
        );
      }

      // First time adding this crop
      const initialQty = Math.min(quantity, crop.stock);
      return [...prevItems, { ...crop, quantity: initialQty }];
    });
  }, []);

  /**
   * Update quantity of an item in the cart.
   * Constrains value between 1 and crop.stock.
   */
  const updateQuantity = useCallback((cropId, newQuantity) => {
    setCartItems((prevItems) =>
      prevItems.map((item) => {
        if (item.id === cropId) {
          const validQty = Math.max(1, Math.min(newQuantity, item.stock));
          return { ...item, quantity: validQty };
        }
        return item;
      })
    );
  }, []);

  /**
   * Remove an item completely from the cart.
   */
  const removeFromCart = useCallback((cropId) => {
    setCartItems((prevItems) => prevItems.filter((item) => item.id !== cropId));
  }, []);

  /**
   * Clear all items from the cart.
   */
  const clearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  // ── Calculated values ──
  const totalItemsCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  // Demo standard flat delivery charge (Free if subtotal >= ₹500)
  const deliveryFee = subtotal > 0 ? (subtotal >= 500 ? 0 : 40) : 0;
  const total = subtotal + deliveryFee;

  /**
   * Place a demo order.
   * Saves the order details and clears the active cart.
   */
  const placeDemoOrder = useCallback((buyerDetails) => {
    const order = {
      orderId: createDemoOrderId(),
      date: getFormattedTimestamp(),
      buyer: buyerDetails,
      items: [...cartItems],
      subtotal,
      deliveryFee,
      total,
      status: 'Confirmed (Demo)',
    };

    setLastOrder(order);
    try {
      localStorage.setItem(LAST_ORDER_KEY, JSON.stringify(order));
    } catch {
      // Storage unavailable
    }

    clearCart();
    return order;
  }, [cartItems, subtotal, deliveryFee, total, clearCart]);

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

// Custom hook to consume the cart context anywhere
export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
