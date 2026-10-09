/* eslint-disable react-refresh/only-export-components */
/**
 * LocationContext — Customer Geolocation & Area Selection State
 *
 * Manages:
 *  - Customer's active location (GPS detected, demo preset, or manually entered)
 *  - Permission-safe browser geolocation flow (triggered ONLY upon explicit user click)
 *  - Geolocation status & error states (permission denied, timeout, unavailable)
 *  - Modal visibility for the location selector
 *  - LocalStorage persistence for user location preference
 */

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { presetLocations } from '../data/sampleData';

export const LocationContext = createContext();

const LOCATION_STORAGE_KEY = 'farmmarket_customer_location';

export function LocationProvider({ children }) {
  // ── Customer location state ──
  const [customerLocation, setCustomerLocation] = useState(() => {
    try {
      const saved = localStorage.getItem(LOCATION_STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // UI & loading states
  const [isLocating, setIsLocating] = useState(false);
  const [locationError, setLocationError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Sync customer location to localStorage
  useEffect(() => {
    try {
      if (customerLocation) {
        localStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify(customerLocation));
      } else {
        localStorage.removeItem(LOCATION_STORAGE_KEY);
      }
    } catch {
      // Storage unavailable
    }
  }, [customerLocation]);

  /**
   * Request browser geolocation permission.
   * STRICT GUARD: Triggered ONLY when the user explicitly clicks the button.
   * Handles PERMISSION_DENIED, POSITION_UNAVAILABLE, and TIMEOUT gracefully.
   */
  const requestBrowserLocation = useCallback(() => {
    if (!navigator || !navigator.geolocation) {
      setLocationError('Geolocation is not supported by your current browser.');
      return;
    }

    setIsLocating(true);
    setLocationError(null);

    const geoOptions = {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 60000,
    };

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = Number(position.coords.latitude.toFixed(4));
        const lng = Number(position.coords.longitude.toFixed(4));

        const detected = {
          name: 'Current Device Location',
          district: `GPS: ${lat}°, ${lng}°`,
          pincode: '',
          coordinates: { lat, lng },
          source: 'gps', // 'gps' | 'preset' | 'manual'
          timestamp: new Date().toISOString(),
        };

        setCustomerLocation(detected);
        setIsLocating(false);
        setLocationError(null);
      },
      (error) => {
        setIsLocating(false);
        switch (error.code) {
          case error.PERMISSION_DENIED:
            setLocationError(
              'Location permission was denied. You can select a demo hub or enter a PIN code below.'
            );
            break;
          case error.POSITION_UNAVAILABLE:
            setLocationError(
              'Location signal is currently unavailable. Please pick a demo hub or area manually.'
            );
            break;
          case error.TIMEOUT:
            setLocationError(
              'Location request timed out. Please try again or select an area manually.'
            );
            break;
          default:
            setLocationError(
              'Unable to detect location. Please choose a demo area or enter your PIN code.'
            );
        }
      },
      geoOptions
    );
  }, []);

  /**
   * Set location using a preset demo area.
   */
  const selectPresetLocation = useCallback((preset) => {
    const loc = {
      name: preset.name,
      district: preset.district,
      pincode: preset.pincode,
      coordinates: preset.coordinates,
      source: 'preset',
      timestamp: new Date().toISOString(),
    };
    setCustomerLocation(loc);
    setLocationError(null);
    setIsModalOpen(false);
  }, []);

  /**
   * Set location using manual inputs (e.g. PIN code or custom area).
   */
  const setManualLocation = useCallback((manualData) => {
    const loc = {
      name: manualData.name.trim() || `Area PIN ${manualData.pincode}`,
      district: manualData.district?.trim() || 'Selected Area',
      pincode: manualData.pincode?.trim() || '',
      coordinates: manualData.coordinates || { lat: 20.0050, lng: 73.7880 },
      source: 'manual',
      timestamp: new Date().toISOString(),
    };
    setCustomerLocation(loc);
    setLocationError(null);
    setIsModalOpen(false);
  }, []);

  /**
   * Clear active location.
   */
  const clearLocation = useCallback(() => {
    setCustomerLocation(null);
    setLocationError(null);
  }, []);

  const openLocationModal = useCallback(() => {
    setIsModalOpen(true);
    setLocationError(null);
  }, []);

  const closeLocationModal = useCallback(() => {
    setIsModalOpen(false);
  }, []);

  return (
    <LocationContext.Provider
      value={{
        customerLocation,
        isLocating,
        locationError,
        isModalOpen,
        presetLocations,
        requestBrowserLocation,
        selectPresetLocation,
        setManualLocation,
        clearLocation,
        openLocationModal,
        closeLocationModal,
      }}
    >
      {children}
    </LocationContext.Provider>
  );
}

export function useLocation() {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error('useLocation must be used within a LocationProvider');
  }
  return context;
}
