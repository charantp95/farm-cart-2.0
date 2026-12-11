/* eslint-disable react-refresh/only-export-components */
/**
 * CartContext — Production Shopping Cart & Checkout State
 *
 * - Syncs cart limits with live CropContext stock & min/max order quantities
 * - Supports Hassan delivery location fee calculation
 * - Connects checkout to Supabase Orders + Payments (UPI manual UTR / COD)
 */

import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { useCrops } from './CropContext';

export const CartContext = createContext();

const STORAGE_KEY = 'farmcart_cart';
const LAST_ORDER_KEY = 'farmcart_last_order';

function createOrderId() {
  return 'FC-' + Math.floor(100000 + Math.random() * 900000);
}

export function CartProvider({ children }) {
  const { crops, placeCustomerOrder } = useCrops();

  const [rawCartItems, setRawCartItems] = useState(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [lastOrder, setLastOrder] = useState(() => {
    try {
      const saved = sessionStorage.getItem(LAST_ORDER_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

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

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(rawCartItems));
    } catch {
      // Ignore
    }
  }, [rawCartItems]);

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
        const minQty = Number(liveCrop.minOrderQty || 1);
        const initialQty = Math.min(Math.max(quantity, minQty), liveCrop.stock);
        return [...prevItems, { ...liveCrop, quantity: initialQty }];
      });
    },
    [crops]
  );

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

  const removeFromCart = useCallback((cropId) => {
    setRawCartItems((prevItems) => prevItems.filter((item) => item.id !== cropId));
  }, []);

  const clearCart = useCallback(() => {
    setRawCartItems([]);
  }, []);

  const totalItemsCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryFee = subtotal > 0 ? (subtotal >= 500 ? 0 : 30) : 0;
  const total = subtotal + deliveryFee;

  const placeOrder = useCallback(
    async ({ buyer, paymentMethod, utrNumber }) => {
      const orderableItems = cartItems.filter((item) => item.quantity > 0 && item.stock >= item.quantity);
      if (orderableItems.length === 0) {
        throw new Error('Your cart items are currently out of stock.');
      }

      const orderSubtotal = orderableItems.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
      );
      const orderDelivery = orderSubtotal >= 500 ? 0 : 30;
      const orderTotal = orderSubtotal + orderDelivery;

      const orderPayload = {
        orderId: createOrderId(),
        date: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
        buyer,
        paymentMethod,
        utrNumber,
        items: orderableItems,
        subtotal: orderSubtotal,
        deliveryFee: orderDelivery,
        total: orderTotal,
      };

      const savedOrder = await placeCustomerOrder(orderPayload);
      setLastOrder(savedOrder);
      try {
        sessionStorage.setItem(LAST_ORDER_KEY, JSON.stringify(savedOrder));
      } catch {
        // Ignore
      }

      clearCart();
      return savedOrder;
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
        placeOrder,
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
