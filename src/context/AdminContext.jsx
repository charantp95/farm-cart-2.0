/* eslint-disable react-refresh/only-export-components */
/**
 * AdminContext — State management for Admin operations:
 *  - User Management (demo farmers and buyers directory, activate/deactivate)
 *  - Market Price References (mandi price benchmark records, add, edit, delete)
 *
 * Persisted in browser localStorage for testing continuity.
 */

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { sampleUsers, sampleMarketPrices } from '../data/sampleData';
import { isApiConfigured, marketplaceApi } from '../services/api';

export const AdminContext = createContext();

const USERS_STORAGE_KEY = 'farmmarket_admin_users';
const MARKET_PRICES_STORAGE_KEY = 'farmmarket_market_prices';

function createReferenceId() {
  return 'MP-' + Math.floor(100 + Math.random() * 900);
}

export function AdminProvider({ children }) {
  // ── Users State ──
  const [users, setUsers] = useState(() => {
    try {
      const saved = localStorage.getItem(USERS_STORAGE_KEY);
      return saved ? JSON.parse(saved) : sampleUsers;
    } catch {
      return sampleUsers;
    }
  });

  // ── Market Price References State ──
  const [marketPrices, setMarketPrices] = useState(() => {
    try {
      const saved = localStorage.getItem(MARKET_PRICES_STORAGE_KEY);
      return saved ? JSON.parse(saved) : sampleMarketPrices;
    } catch {
      return sampleMarketPrices;
    }
  });

  // Sync users to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
    } catch {
      // Storage unavailable
    }
  }, [users]);

  // Sync market prices to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(MARKET_PRICES_STORAGE_KEY, JSON.stringify(marketPrices));
    } catch {
      // Storage unavailable
    }
  }, [marketPrices]);

  /**
   * Toggle a demo user's account status (Active <-> Inactive)
   */
  const toggleUserStatus = useCallback((userId) => {
    setUsers((prevUsers) =>
      prevUsers.map((u) => {
        if (u.id === userId) {
          const nextStatus = u.status === 'Active' ? 'Inactive' : 'Active';
          return { ...u, status: nextStatus };
        }
        return u;
      })
    );
  }, []);

  /**
   * Add a new market price reference record
   */
  const addMarketPrice = useCallback((record) => {
    const newRecord = {
      id: createReferenceId(),
      cropName: record.cropName.trim(),
      mandiName: record.mandiName.trim(),
      location: record.location.trim(),
      minPrice: Number(record.minPrice),
      modalPrice: Number(record.modalPrice),
      maxPrice: Number(record.maxPrice),
      unit: record.unit || 'kg',
      observationDate: record.observationDate || new Date().toISOString().split('T')[0],
      source: record.source?.trim() || 'Official Mandi Survey',
    };

    setMarketPrices((prev) => [newRecord, ...prev]);
    if (isApiConfigured()) {
      marketplaceApi.createMarketPrice(newRecord).catch(() => {});
    }
    return newRecord;
  }, []);

  /**
   * Update an existing market price reference record
   */
  const updateMarketPrice = useCallback((id, updatedFields) => {
    setMarketPrices((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          return {
            ...item,
            ...updatedFields,
            minPrice: updatedFields.minPrice !== undefined ? Number(updatedFields.minPrice) : item.minPrice,
            modalPrice: updatedFields.modalPrice !== undefined ? Number(updatedFields.modalPrice) : item.modalPrice,
            maxPrice: updatedFields.maxPrice !== undefined ? Number(updatedFields.maxPrice) : item.maxPrice,
          };
        }
        return item;
      })
    );
    if (isApiConfigured()) {
      marketplaceApi.updateMarketPrice(id, updatedFields).catch(() => {});
    }
  }, []);

  /**
   * Delete a market price reference record
   */
  const deleteMarketPrice = useCallback((id) => {
    setMarketPrices((prev) => prev.filter((item) => item.id !== id));
    if (isApiConfigured()) {
      marketplaceApi.deleteMarketPrice(id).catch(() => {});
    }
  }, []);

  /**
   * Reset admin data to default samples
   */
  const resetAdminData = useCallback(() => {
    setUsers(sampleUsers);
    setMarketPrices(sampleMarketPrices);
    try {
      localStorage.removeItem(USERS_STORAGE_KEY);
      localStorage.removeItem(MARKET_PRICES_STORAGE_KEY);
    } catch {
      // Ignore
    }
  }, []);

  return (
    <AdminContext.Provider
      value={{
        users,
        marketPrices,
        toggleUserStatus,
        addMarketPrice,
        updateMarketPrice,
        deleteMarketPrice,
        resetAdminData,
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
