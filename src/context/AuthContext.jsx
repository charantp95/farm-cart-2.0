/* eslint-disable react-refresh/only-export-components */
/**
 * AuthContext — Authentication & Session State Management
 *
 * Designed to mirror standard production auth flows (e.g. Supabase Auth)
 * so it can be swapped out with a backend later without rewriting pages.
 *
 * Features:
 *  - Persistent session restoration via sessionStorage / localStorage
 *  - Role-based profiles (Buyer, Farmer, Admin)
 *  - Rejects public registration for Admin roles
 *  - Handles active/inactive account status checks
 *  - Never stores raw sensitive passwords in permanent storage
 */

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { sampleUsers } from '../data/sampleData';

export const AuthContext = createContext();

const SESSION_KEY = 'farmmarket_auth_session';
const REGISTERED_USERS_KEY = 'farmmarket_registered_users';

// Pre-seeded demo credentials for 1-click test evaluation
export const DEMO_CREDENTIALS = [
  {
    role: 'Farmer',
    email: 'farmer@farmmarket.in',
    password: 'password123',
    name: 'Ramesh Kumar',
    location: 'Nashik, Maharashtra',
    id: 'USR-F01',
    description: 'Farmer demo account with existing crop listings',
  },
  {
    role: 'Buyer',
    email: 'buyer@farmmarket.in',
    password: 'password123',
    name: 'Priya Sharma',
    location: 'Pune, Maharashtra',
    id: 'USR-B05',
    description: 'Buyer demo account for purchasing produce',
  },
  {
    role: 'Admin',
    email: 'admin@farmmarket.in',
    password: 'password123',
    name: 'Marketplace Admin',
    location: 'Headquarters, India',
    id: 'USR-ADM01',
    description: 'Platform administrative operator account',
  },
];

export function AuthProvider({ children }) {
  // Registered users list in state (initial samples + new signups)
  const [userDirectory, setUserDirectory] = useState(() => {
    try {
      const saved = localStorage.getItem(REGISTERED_USERS_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // Ignore
    }
    // Initialize directory with sample users and credentials
    return sampleUsers.map((u) => {
      const matchingCred = DEMO_CREDENTIALS.find((c) => c.id === u.id);
      return {
        ...u,
        email: matchingCred ? matchingCred.email : `${u.name.toLowerCase().replace(/\s+/g, '.')}@farmmarket.in`,
        // In this demo, sample users accept 'password123'
        passwordHash: 'demo_password123_hash',
      };
    });
  });

  // Current logged in user profile (null if unauthenticated)
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const session = sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY);
      if (session) {
        const parsed = JSON.parse(session);
        // Verify session hasn't expired (2 hours demo session)
        if (parsed.expiresAt && Date.now() < parsed.expiresAt) {
          return parsed.user;
        }
      }
    } catch {
      // Ignore
    }
    return null;
  });

  const [authLoading, setAuthLoading] = useState(false);

  // Sync registered users list to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(REGISTERED_USERS_KEY, JSON.stringify(userDirectory));
    } catch {
      // Ignore
    }
  }, [userDirectory]);

  /**
   * Log in user with email and password.
   * Simulates backend verification, checks account status, and establishes session.
   */
  const login = useCallback(
    async (email, password, rememberMe = true) => {
      setAuthLoading(true);

      // Simulate a realistic 300ms network request
      await new Promise((resolve) => setTimeout(resolve, 300));

      const cleanEmail = email.toLowerCase().trim();

      // Check predefined demo credentials first
      const demoAccount = DEMO_CREDENTIALS.find(
        (c) => c.email.toLowerCase() === cleanEmail && c.password === password
      );

      // Or check user directory
      let matchedUser = null;
      if (demoAccount) {
        matchedUser = {
          id: demoAccount.id,
          name: demoAccount.name,
          email: demoAccount.email,
          role: demoAccount.role,
          location: demoAccount.location,
          status: 'Active',
        };
      } else {
        const found = userDirectory.find((u) => u.email.toLowerCase() === cleanEmail);
        if (found && password === 'password123') {
          matchedUser = found;
        }
      }

      setAuthLoading(false);

      if (!matchedUser) {
        throw new Error('Invalid email or password. You can use the one-click demo credentials below.');
      }

      if (matchedUser.status === 'Inactive') {
        throw new Error('This account has been deactivated by an administrator. Please contact support.');
      }

      // Establish session with 2 hours expiry
      const sessionPayload = {
        user: matchedUser,
        token: 'demo_jwt_token_' + Date.now(),
        expiresAt: Date.now() + 2 * 60 * 60 * 1000,
      };

      try {
        if (rememberMe) {
          localStorage.setItem(SESSION_KEY, JSON.stringify(sessionPayload));
        } else {
          sessionStorage.setItem(SESSION_KEY, JSON.stringify(sessionPayload));
        }
      } catch {
        // Storage unavailable
      }

      setCurrentUser(matchedUser);
      return matchedUser;
    },
    [userDirectory]
  );

  /**
   * Register a new user as either 'Buyer' or 'Farmer'.
   * Disallows public signup as 'Admin'.
   */
  const register = useCallback(
    async (userData) => {
      setAuthLoading(true);
      await new Promise((resolve) => setTimeout(resolve, 350));

      // Security check: Never permit public admin registration
      if (userData.role === 'Admin') {
        setAuthLoading(false);
        throw new Error('Administrator accounts cannot be created via public registration.');
      }

      const cleanEmail = userData.email.toLowerCase().trim();

      // Check if email already registered
      const existing = userDirectory.find((u) => u.email.toLowerCase() === cleanEmail);
      if (existing) {
        setAuthLoading(false);
        throw new Error('An account with this email address already exists. Please log in.');
      }

      const newId = (userData.role === 'Farmer' ? 'USR-F' : 'USR-B') + Math.floor(100 + Math.random() * 900);
      const newUser = {
        id: newId,
        name: userData.name.trim(),
        email: cleanEmail,
        role: userData.role, // 'Buyer' or 'Farmer'
        phone: userData.phone?.trim() || '',
        location: userData.location?.trim() || (userData.city ? `${userData.city.trim()}, India` : 'India'),
        farmDetails: userData.role === 'Farmer' ? {
          farmName: userData.farmName?.trim() || `${userData.name.trim()}'s Farm`,
          primaryCrops: userData.primaryCrops || '',
        } : null,
        deliveryAddress: userData.role === 'Buyer' ? userData.deliveryAddress?.trim() : '',
        status: 'Active',
        joinedDate: new Date().toISOString().split('T')[0],
      };

      // Update directory
      setUserDirectory((prev) => [newUser, ...prev]);

      // Automatically establish session for the newly registered user
      const sessionPayload = {
        user: newUser,
        token: 'demo_jwt_token_' + Date.now(),
        expiresAt: Date.now() + 2 * 60 * 60 * 1000,
      };

      try {
        localStorage.setItem(SESSION_KEY, JSON.stringify(sessionPayload));
      } catch {
        // Ignore
      }

      setCurrentUser(newUser);
      setAuthLoading(false);
      return newUser;
    },
    [userDirectory]
  );

  /**
   * Log out the current user and destroy the active session.
   */
  const logout = useCallback(() => {
    try {
      sessionStorage.removeItem(SESSION_KEY);
      localStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore
    }
    setCurrentUser(null);
  }, []);

  /**
   * Request password reset simulation.
   */
  const requestPasswordReset = useCallback(async (email) => {
    setAuthLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 400));
    setAuthLoading(false);
    return {
      success: true,
      message: `A simulated password reset link has been dispatched to ${email}.`,
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isAuthenticated: !!currentUser,
        authLoading,
        login,
        register,
        logout,
        requestPasswordReset,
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
