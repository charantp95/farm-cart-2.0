/**
 * LocationSelectorModal — Interactive Location Picker
 *
 * Provides:
 *  1. Opt-in GPS detection with graceful handling of denial, timeout & unavailable signals
 *  2. Fast 1-click Demo Presets (Nashik, Karnal, Ludhiana, Pune, Mumbai, Delhi)
 *  3. Manual 6-digit PIN code & area entry with validation
 *  4. Clear indication of current location source (GPS, Demo Preset, Manual)
 */

import { useState } from 'react';
import { useLocation } from '../context/LocationContext';
import './LocationSelectorModal.css';

// Approximate coordinates lookup for common PIN code regions
const PIN_COORDINATES_MAP = {
  '422': { lat: 20.0050, lng: 73.7880, district: 'Nashik, Maharashtra' },
  '411': { lat: 18.5314, lng: 73.8446, district: 'Pune, Maharashtra' },
  '400': { lat: 19.0178, lng: 72.8478, district: 'Mumbai, Maharashtra' },
  '132': { lat: 29.6912, lng: 76.9821, district: 'Karnal, Haryana' },
  '141': { lat: 30.9010, lng: 75.8573, district: 'Ludhiana, Punjab' },
  '110': { lat: 28.7145, lng: 77.1772, district: 'Delhi NCR' },
  '282': { lat: 27.1767, lng: 78.0081, district: 'Agra, UP' },
  '522': { lat: 16.3067, lng: 80.4365, district: 'Guntur, AP' },
  '638': { lat: 11.3410, lng: 77.7172, district: 'Erode, Tamil Nadu' },
};

function LocationSelectorModal() {
  const {
    customerLocation,
    isLocating,
    locationError,
    isModalOpen,
    presetLocations,
    requestBrowserLocation,
    selectPresetLocation,
    setManualLocation,
    clearLocation,
    closeLocationModal,
  } = useLocation();

  const [manualPin, setManualPin] = useState('');
  const [manualArea, setManualArea] = useState('');
  const [manualError, setManualError] = useState('');

  if (!isModalOpen) return null;

  const handleManualSubmit = (e) => {
    e.preventDefault();
    setManualError('');

    const cleanPin = manualPin.trim();
    const cleanArea = manualArea.trim();

    if (!cleanPin && !cleanArea) {
      setManualError('Please provide a 6-digit PIN code or an area name.');
      return;
    }

    if (cleanPin && (!/^\d{6}$/.test(cleanPin))) {
      setManualError('PIN code must be exactly 6 digits.');
      return;
    }

    // Lookup prefix or fallback
    const prefix = cleanPin.substring(0, 3);
    const lookup = PIN_COORDINATES_MAP[prefix] || {
      lat: 20.0050,
      lng: 73.7880,
      district: cleanArea || 'India Region',
    };

    setManualLocation({
      name: cleanArea || `PIN Code ${cleanPin}`,
      district: lookup.district,
      pincode: cleanPin,
      coordinates: { lat: lookup.lat, lng: lookup.lng },
    });

    setManualPin('');
    setManualArea('');
  };

  return (
    <div className="location-modal-overlay" onClick={closeLocationModal}>
      <div
        className="location-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="location-modal-title"
      >
        {/* Modal Header */}
        <div className="location-modal-header">
          <div className="header-title-wrap">
            <span className="header-icon">📍</span>
            <div>
              <h2 id="location-modal-title">Select Customer Location</h2>
              <p className="header-subtitle">
                Used to discover nearby farmers and estimate straight-line distances
              </p>
            </div>
          </div>
          <button
            className="modal-close-btn"
            onClick={closeLocationModal}
            aria-label="Close location selector"
          >
            ✕
          </button>
        </div>

        <div className="location-modal-body">
          {/* Active location indicator if one is already selected */}
          {customerLocation && (
            <div className="active-location-card">
              <div className="active-location-info">
                <span className="active-badge">Active Location</span>
                <strong className="active-location-name">{customerLocation.name}</strong>
                <span className="active-location-district">
                  {customerLocation.district} {customerLocation.pincode ? `· PIN ${customerLocation.pincode}` : ''}
                </span>
                <span className="active-location-source">
                  Source:{' '}
                  {customerLocation.source === 'gps' && '🛰️ GPS Detected'}
                  {customerLocation.source === 'preset' && '🏢 Demo Preset'}
                  {customerLocation.source === 'manual' && '🏷️ Manual PIN/Area'}
                </span>
              </div>
              <button
                className="btn-clear-location"
                onClick={clearLocation}
                title="Reset customer location"
              >
                Clear
              </button>
            </div>
          )}

          {/* Option 1: Browser GPS */}
          <div className="location-section">
            <div className="section-title-wrap">
              <span className="section-step">1</span>
              <div>
                <h3>Device Geolocation (GPS)</h3>
                <p>Request approximate coordinates directly from your device browser</p>
              </div>
            </div>

            <button
              className="btn-detect-gps"
              onClick={requestBrowserLocation}
              disabled={isLocating}
            >
              {isLocating ? (
                <>
                  <span className="spinner-inline">⏳</span>
                  Detecting location...
                </>
              ) : (
                <>
                  <span>🛰️</span>
                  Use My Current Location
                </>
              )}
            </button>

            <p className="gps-privacy-note">
              🔒 <strong>Privacy Guard:</strong> We only request location permission when you click above. No background tracking.
            </p>

            {locationError && (
              <div className="location-error-alert" role="alert">
                <span>⚠️</span>
                <div>
                  <strong>Location Notice:</strong>
                  <p>{locationError}</p>
                </div>
              </div>
            )}
          </div>

          {/* Option 2: Demo Presets */}
          <div className="location-section">
            <div className="section-title-wrap">
              <span className="section-step">2</span>
              <div>
                <h3>Quick Demo Hubs (Recommended for Testing)</h3>
                <p>One-click sample locations paired with demo farmers and crops</p>
              </div>
            </div>

            <div className="presets-grid">
              {presetLocations.map((preset) => {
                const isSelected =
                  customerLocation?.source === 'preset' &&
                  customerLocation?.name === preset.name;

                return (
                  <button
                    key={preset.id}
                    className={`preset-card-btn ${isSelected ? 'selected' : ''}`}
                    onClick={() => selectPresetLocation(preset)}
                  >
                    <div className="preset-card-header">
                      <strong>{preset.name}</strong>
                      {isSelected && <span className="preset-active-check">✓ Active</span>}
                    </div>
                    <span className="preset-district">{preset.district} · {preset.pincode}</span>
                    <span className="preset-badge">{preset.badge}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Option 3: Manual PIN / Area */}
          <div className="location-section">
            <div className="section-title-wrap">
              <span className="section-step">3</span>
              <div>
                <h3>Manual Area or PIN Code Entry</h3>
                <p>Enter an Indian 6-digit postal code or locality name</p>
              </div>
            </div>

            <form onSubmit={handleManualSubmit} className="manual-form">
              <div className="manual-inputs-row">
                <div className="input-group">
                  <label htmlFor="manual-pincode">PIN Code (6 digits)</label>
                  <input
                    id="manual-pincode"
                    type="text"
                    maxLength="6"
                    placeholder="e.g. 422002"
                    value={manualPin}
                    onChange={(e) => setManualPin(e.target.value.replace(/\D/g, ''))}
                  />
                </div>

                <div className="input-group flex-2">
                  <label htmlFor="manual-area">Area / Locality Name</label>
                  <input
                    id="manual-area"
                    type="text"
                    placeholder="e.g. Nashik Road, Mahatma Nagar"
                    value={manualArea}
                    onChange={(e) => setManualArea(e.target.value)}
                  />
                </div>
              </div>

              {manualError && <p className="manual-error-text">{manualError}</p>}

              <button type="submit" className="btn-apply-manual">
                Set Custom Location
              </button>
            </form>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="location-modal-footer">
          <p className="distance-disclaimer">
            📐 <strong>Note:</strong> Distances shown across the app are estimated straight-line (crow-flies) distances via the Haversine formula, not exact driving routes.
          </p>
          <button className="btn-modal-done" onClick={closeLocationModal}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

export default LocationSelectorModal;
