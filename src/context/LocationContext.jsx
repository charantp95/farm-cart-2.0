/* eslint-disable react-refresh/only-export-components */
/**
 * LocationContext — Hassan, Karnataka Service Area & Customer Location State
 *
 * Restricts delivery locations to Hassan and supported nearby towns:
 * Hassan, Belur, Alur, Arsikere, Sakleshpur, Channarayapatna, Holenarasipura, Arkalgud.
 */

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { HASSAN_SERVICE_AREAS } from '../data/hassanLocations';

export const LocationContext = createContext();

const LOCATION_STORAGE_KEY = 'farmcart_hassan_location';

const HASSAN_PRESETS = HASSAN_SERVICE_AREAS.map((area) => ({
  id: `loc-${area.town.toLowerCase()}`,
  name: area.town,
  district: `${area.district}, ${area.state}`,
  pincode: area.pinCodes[0],
  coordinates: { lat: area.lat, lng: area.lng },
  badge: `Delivery Available (${area.pinCodes.join(', ')})`,
}));

export function LocationProvider({ children }) {
  const [customerLocation, setCustomerLocation] = useState(() => {
    try {
      const saved = sessionStorage.getItem(LOCATION_STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [isLocating, setIsLocating] = useState(false);
  const [locationError, setLocationError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    try {
      if (customerLocation) {
        sessionStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify(customerLocation));
      } else {
        sessionStorage.removeItem(LOCATION_STORAGE_KEY);
      }
    } catch {
      // Ignore
    }
  }, [customerLocation]);

  const requestBrowserLocation = useCallback(() => {
    if (!navigator || !navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser.');
      return;
    }

    setIsLocating(true);
    setLocationError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = Number(position.coords.latitude.toFixed(4));
        const lng = Number(position.coords.longitude.toFixed(4));
        setCustomerLocation({
          name: 'Current Device Location',
          district: `Hassan Region (${lat}°, ${lng}°)`,
          pincode: '',
          coordinates: { lat, lng },
          source: 'gps',
          timestamp: new Date().toISOString(),
        });
        setIsLocating(false);
        setLocationError(null);
      },
      (error) => {
        setIsLocating(false);
        if (error.code === error.PERMISSION_DENIED) {
          setLocationError('Location permission denied. Please select a Hassan service town below.');
        } else {
          setLocationError('Unable to detect location. Please select a Hassan service town below.');
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }, []);

  const selectPresetLocation = useCallback((preset) => {
    setCustomerLocation({
      name: preset.name,
      district: preset.district,
      pincode: preset.pincode,
      coordinates: preset.coordinates,
      source: 'preset',
      timestamp: new Date().toISOString(),
    });
    setLocationError(null);
    setIsModalOpen(false);
  }, []);

  const setManualLocation = useCallback((manualData) => {
    const cleanPin = (manualData.pincode || '').trim();
    const matched = HASSAN_SERVICE_AREAS.find(
      (a) =>
        a.pinCodes.includes(cleanPin) ||
        a.town.toLowerCase() === (manualData.name || '').trim().toLowerCase()
    );

    if (!matched) {
      setLocationError(
        'Delivery is currently restricted to Hassan district towns (Hassan, Belur, Alur, Arsikere, Sakleshpur, Channarayapatna, Holenarasipura, Arkalgud).'
      );
      return;
    }

    setCustomerLocation({
      name: matched.town,
      district: `${matched.district}, ${matched.state}`,
      pincode: cleanPin || matched.pinCodes[0],
      coordinates: { lat: matched.lat, lng: matched.lng },
      source: 'manual',
      timestamp: new Date().toISOString(),
    });
    setLocationError(null);
    setIsModalOpen(false);
  }, []);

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
        presetLocations: HASSAN_PRESETS,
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
