/**
 * NearbyDiscovery — Location-Based Farmer & Produce Discovery
 *
 * Allows buyers to:
 *  - View nearby crop listings with live straight-line distance calculations (Haversine formula)
 *  - Filter by distance radius (Within 2 km, 5 km, 15 km, 30 km, 100 km, All)
 *  - Filter by crop category and availability status
 *  - Sort by distance (Nearest First) and price
 *  - Add produce directly to their shopping cart (CartContext)
 *  - Explore the Nearby Farmers Directory with public collection hubs and service areas
 */

import { useState, useMemo } from 'react';
import { useLocation } from '../../context/LocationContext';
import { useCrops } from '../../context/CropContext';
import { useCart } from '../../context/CartContext';
import { sampleFarmers, categories } from '../../data/sampleData';
import { calculateDistanceKm, formatDistance } from '../../utils/geoUtils';
import CropMedia from '../../components/CropMedia';
import './NearbyDiscovery.css';

function NearbyDiscovery() {
  const { customerLocation, openLocationModal } = useLocation();
  const { crops } = useCrops();
  const { cartItems, addToCart } = useCart();

  // Active view tab: 'crops' (Nearby Products) | 'farmers' (Nearby Farmers Directory)
  const [activeTab, setActiveTab] = useState('crops');

  // Filters & sorting
  const [radiusFilter, setRadiusFilter] = useState('all'); // '2' | '5' | '15' | '30' | '100' | 'all'
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [selectedFarmerFilter, setSelectedFarmerFilter] = useState('All');
  const [sortBy, setSortBy] = useState('distance-asc'); // 'distance-asc' | 'price-asc' | 'price-desc' | 'name-asc'

  // Feedback state for Quick Add to Cart
  const [recentlyAddedId, setRecentlyAddedId] = useState(null);

  // ── Calculate Crop Distances and Apply Filters ──
  const processedCrops = useMemo(() => {
    return crops.map((crop) => {
      let distanceKm = null;
      if (customerLocation?.coordinates && crop.coordinates) {
        distanceKm = calculateDistanceKm(
          customerLocation.coordinates.lat,
          customerLocation.coordinates.lng,
          crop.coordinates.lat,
          crop.coordinates.lng
        );
      }
      return {
        ...crop,
        distanceKm,
      };
    });
  }, [crops, customerLocation]);

  // Filtered & sorted crops
  const filteredCrops = useMemo(() => {
    return processedCrops
      .filter((crop) => {
        // Distance filter
        if (radiusFilter !== 'all') {
          const maxRadius = Number(radiusFilter);
          if (crop.distanceKm === null || crop.distanceKm > maxRadius) {
            return false;
          }
        }

        // Category filter
        if (selectedCategory !== 'All' && crop.category !== selectedCategory) {
          return false;
        }

        // In-stock filter
        if (inStockOnly && crop.stock <= 0) {
          return false;
        }

        // Specific farmer filter
        if (selectedFarmerFilter !== 'All' && crop.farmer !== selectedFarmerFilter) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        switch (sortBy) {
          case 'distance-asc':
            if (a.distanceKm === null) return 1;
            if (b.distanceKm === null) return -1;
            return a.distanceKm - b.distanceKm;
          case 'distance-desc':
            if (a.distanceKm === null) return 1;
            if (b.distanceKm === null) return -1;
            return b.distanceKm - a.distanceKm;
          case 'price-asc':
            return a.price - b.price;
          case 'price-desc':
            return b.price - a.price;
          case 'name-asc':
            return a.name.localeCompare(b.name);
          default:
            return 0;
        }
      });
  }, [processedCrops, radiusFilter, selectedCategory, inStockOnly, selectedFarmerFilter, sortBy]);

  // ── Process Farmers with Distances ──
  const processedFarmers = useMemo(() => {
    return sampleFarmers.map((farmer) => {
      let distanceKm = null;
      if (customerLocation?.coordinates && farmer.coordinates) {
        distanceKm = calculateDistanceKm(
          customerLocation.coordinates.lat,
          customerLocation.coordinates.lng,
          farmer.coordinates.lat,
          farmer.coordinates.lng
        );
      }
      return {
        ...farmer,
        distanceKm,
      };
    }).sort((a, b) => {
      if (a.distanceKm === null) return 1;
      if (b.distanceKm === null) return -1;
      return a.distanceKm - b.distanceKm;
    });
  }, [customerLocation]);

  // Quick Add to Cart handler
  const handleAddToCart = (crop) => {
    addToCart(crop, 1);
    setRecentlyAddedId(crop.id);
    setTimeout(() => {
      setRecentlyAddedId((curr) => (curr === crop.id ? null : curr));
    }, 1200);
  };

  return (
    <div className="nearby-discovery">
      {/* ── Page Header ── */}
      <div className="nearby-header">
        <div className="nearby-header-main">
          <span className="nearby-tag">📍 Hyperlocal Discovery</span>
          <h1>Fresh Produce & Nearby Farmers</h1>
          <p>
            Explore farm-fresh crops grown near your area, direct from local producers.
          </p>
        </div>

        {/* Current Location Badge & Trigger */}
        <div className="customer-location-card">
          <div className="customer-location-info">
            <span className="loc-label">Your Current Location</span>
            {customerLocation ? (
              <>
                <strong className="loc-name">
                  📍 {customerLocation.name}
                </strong>
                <span className="loc-details">
                  {customerLocation.district}{' '}
                  {customerLocation.pincode ? `· PIN ${customerLocation.pincode}` : ''}
                </span>
                <span className="loc-source-badge">
                  {customerLocation.source === 'gps' && '🛰️ GPS Detected'}
                  {customerLocation.source === 'preset' && '🏢 Demo Preset Area'}
                  {customerLocation.source === 'manual' && '🏷️ Manual PIN/Area'}
                </span>
              </>
            ) : (
              <>
                <strong className="loc-not-set">Location not set</strong>
                <span className="loc-details">Set your area to calculate real straight-line distances</span>
              </>
            )}
          </div>
          <button className="btn-change-location" onClick={openLocationModal}>
            {customerLocation ? 'Change Location 📍' : 'Set Location 📍'}
          </button>
        </div>
      </div>

      {/* ── Distance Notice Banner ── */}
      <div className="distance-info-banner">
        <span className="info-icon">📐</span>
        <div>
          <strong>Straight-Line Distance Calculation:</strong>
          <p>
            Distances are computed straight-line (&ldquo;as the crow flies&rdquo;) using the Haversine formula
            between your location and the farmer&rsquo;s public collection hub. Actual driving and delivery routes will vary.
          </p>
        </div>
      </div>

      {/* ── View Tab Switcher ── */}
      <div className="discovery-tabs">
        <button
          className={`disc-tab ${activeTab === 'crops' ? 'active' : ''}`}
          onClick={() => setActiveTab('crops')}
        >
          🥦 Nearby Crops ({filteredCrops.length})
        </button>
        <button
          className={`disc-tab ${activeTab === 'farmers' ? 'active' : ''}`}
          onClick={() => setActiveTab('farmers')}
        >
          👨‍🌾 Nearby Farmers Directory ({processedFarmers.length})
        </button>
      </div>

      {/* ════════════════════════════════════════════════════════════════
          TAB 1: NEARBY CROPS
          ════════════════════════════════════════════════════════════════ */}
      {activeTab === 'crops' && (
        <div className="crops-tab-view">
          {/* Filter & Sort Controls */}
          <div className="nearby-filter-bar">
            {/* Radius Filters */}
            <div className="radius-pills-wrap">
              <span className="filter-group-label">Distance:</span>
              <div className="radius-pills">
                {[
                  { id: 'all', label: 'All Distances' },
                  { id: '2', label: 'Within 2 km' },
                  { id: '5', label: 'Within 5 km' },
                  { id: '15', label: 'Within 15 km' },
                  { id: '30', label: 'Within 30 km' },
                  { id: '100', label: 'Within 100 km' },
                ].map((pill) => (
                  <button
                    key={pill.id}
                    className={`radius-pill ${radiusFilter === pill.id ? 'active' : ''}`}
                    onClick={() => setRadiusFilter(pill.id)}
                  >
                    {pill.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Dropdown Filters & Sort */}
            <div className="dropdown-filters-wrap">
              {/* Category */}
              <div className="filter-item">
                <label htmlFor="cat-filter">Category:</label>
                <select
                  id="cat-filter"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="filter-select-nearby"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat === 'All' ? 'All Categories' : cat}
                    </option>
                  ))}
                </select>
              </div>

              {/* Farmer Filter */}
              <div className="filter-item">
                <label htmlFor="farmer-filter">Farmer:</label>
                <select
                  id="farmer-filter"
                  value={selectedFarmerFilter}
                  onChange={(e) => setSelectedFarmerFilter(e.target.value)}
                  className="filter-select-nearby"
                >
                  <option value="All">All Farmers</option>
                  {sampleFarmers.map((f) => (
                    <option key={f.id} value={f.name}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* In-Stock Toggle */}
              <label className="checkbox-filter-label">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                />
                In Stock Only
              </label>

              {/* Sort By */}
              <div className="filter-item">
                <label htmlFor="sort-filter">Sort:</label>
                <select
                  id="sort-filter"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="filter-select-nearby"
                >
                  <option value="distance-asc">Nearest First</option>
                  <option value="distance-desc">Furthest First</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="name-asc">Crop Name (A → Z)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Results Summary & Clear */}
          <div className="results-summary-row">
            <span>
              Showing <strong>{filteredCrops.length}</strong> produce listings
              {radiusFilter !== 'all' && ` within ${radiusFilter} km`}
              {selectedCategory !== 'All' && ` in ${selectedCategory}`}
              {selectedFarmerFilter !== 'All' && ` by ${selectedFarmerFilter}`}
            </span>

            {(radiusFilter !== 'all' ||
              selectedCategory !== 'All' ||
              selectedFarmerFilter !== 'All' ||
              inStockOnly) && (
              <button
                className="btn-clear-nearby-filters"
                onClick={() => {
                  setRadiusFilter('all');
                  setSelectedCategory('All');
                  setSelectedFarmerFilter('All');
                  setInStockOnly(false);
                }}
              >
                Clear Filters ✕
              </button>
            )}
          </div>

          {/* Crops Grid */}
          {filteredCrops.length > 0 ? (
            <div className="nearby-crops-grid">
              {filteredCrops.map((crop) => {
                const cartItem = cartItems.find((i) => i.id === crop.id);
                const inCartQty = cartItem ? cartItem.quantity : 0;
                const isOutOfStock = crop.stock <= 0;
                const isMaxStock = inCartQty >= crop.stock;
                const isRecentlyAdded = recentlyAddedId === crop.id;

                return (
                  <div key={crop.id} className="nearby-crop-card">
                    {/* Card Top */}
                    <div className="nearby-card-top">
                      <div className="nearby-media-box">
                        <CropMedia crop={crop} emojiClassName="nearby-emoji" />
                      </div>
                      <div className="nearby-top-badges">
                        <span className="crop-cat-tag">{crop.category}</span>
                        {crop.distanceKm !== null ? (
                          <span
                            className={`distance-badge ${
                              crop.distanceKm <= 5
                                ? 'dist-near'
                                : crop.distanceKm <= 30
                                ? 'dist-mid'
                                : 'dist-far'
                            }`}
                          >
                            📍 {formatDistance(crop.distanceKm)}
                          </span>
                        ) : (
                          <span className="distance-badge dist-unset">
                            📍 Distance pending
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Card Body */}
                    <div className="nearby-card-body">
                      <h3 className="nearby-crop-title">{crop.name}</h3>
                      <p className="nearby-crop-desc">{crop.description}</p>

                      <div className="nearby-price-stock-row">
                        <div className="nearby-price">
                          ₹{crop.price}
                          <span className="unit-label">/{crop.unit}</span>
                        </div>
                        <div className="nearby-stock">
                          {crop.stock > 0 ? (
                            <span className="stock-ok">✓ {crop.stock} {crop.unit} available</span>
                          ) : (
                            <span className="stock-zero">Out of stock</span>
                          )}
                        </div>
                      </div>

                      {/* Farmer Hub Information */}
                      <div className="farmer-hub-meta">
                        <div className="hub-farmer-name">
                          <span>👨‍🌾</span>
                          <strong>{crop.farmer}</strong>
                        </div>
                        <div className="hub-location-text">
                          <span>🏬 Public Hub:</span> {crop.publicHub || crop.farmLocation}
                        </div>
                      </div>

                      {/* Add to Cart Action */}
                      <button
                        className={`btn-nearby-cart ${isRecentlyAdded ? 'added' : ''} ${
                          isMaxStock ? 'maxed' : ''
                        }`}
                        onClick={() => handleAddToCart(crop)}
                        disabled={isOutOfStock || isMaxStock}
                      >
                        {isRecentlyAdded
                          ? 'Added! ✓'
                          : isOutOfStock
                          ? 'Out of Stock'
                          : isMaxStock
                          ? `Max in Cart (${inCartQty})`
                          : inCartQty > 0
                          ? `Add More (${inCartQty} in cart)`
                          : 'Add to Cart 🛒'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="nearby-empty-state">
              <span className="empty-icon">🔍</span>
              <h3>No produce found in this distance radius</h3>
              <p>
                Try widening your distance filter (e.g. Within 30 km or All Distances) or choose a different demo area.
              </p>
              <div className="empty-actions">
                <button
                  className="btn btn-primary"
                  onClick={() => {
                    setRadiusFilter('all');
                    setSelectedCategory('All');
                    setSelectedFarmerFilter('All');
                  }}
                >
                  Show All Distances
                </button>
                <button className="btn btn-secondary" onClick={openLocationModal}>
                  Change Location
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════
          TAB 2: NEARBY FARMERS DIRECTORY
          ════════════════════════════════════════════════════════════════ */}
      {activeTab === 'farmers' && (
        <div className="farmers-tab-view">
          <div className="farmers-directory-grid">
            {processedFarmers.map((farmer) => (
              <div key={farmer.id} className="nearby-farmer-card">
                <div className="farmer-card-header">
                  <div className="farmer-identity">
                    <span className="farmer-avatar-icon">👨‍🌾</span>
                    <div>
                      <h3 className="farmer-display-name">{farmer.name}</h3>
                      <span className="farmer-estate-name">{farmer.farmName}</span>
                    </div>
                  </div>

                  {farmer.distanceKm !== null ? (
                    <span
                      className={`farmer-dist-pill ${
                        farmer.distanceKm <= 5
                          ? 'dist-near'
                          : farmer.distanceKm <= 30
                          ? 'dist-mid'
                          : 'dist-far'
                      }`}
                    >
                      📍 {formatDistance(farmer.distanceKm)}
                    </span>
                  ) : (
                    <span className="farmer-dist-pill dist-unset">Distance pending</span>
                  )}
                </div>

                <div className="farmer-card-details">
                  <div className="farmer-detail-item">
                    <span className="detail-label">🏬 Public Collection Hub:</span>
                    <span className="detail-val">{farmer.publicHub}</span>
                  </div>
                  <div className="farmer-detail-item">
                    <span className="detail-label">📍 General Locality:</span>
                    <span className="detail-val">{farmer.location}</span>
                  </div>
                  <div className="farmer-detail-item">
                    <span className="detail-label">🚚 Service Area Radius:</span>
                    <span className="detail-val">{farmer.serviceRadiusKm} km coverage</span>
                  </div>
                  <div className="farmer-detail-item">
                    <span className="detail-label">🟢 Operating Status:</span>
                    <span className={`status-pill status-${farmer.availabilityStatus.toLowerCase()}`}>
                      {farmer.availabilityStatus}
                    </span>
                  </div>
                </div>

                {/* Supported Produce Tags */}
                <div className="farmer-crops-section">
                  <span className="crops-heading">Supported Produce:</span>
                  <div className="farmer-crop-tags">
                    {farmer.supportedCrops.map((cropName) => (
                      <span key={cropName} className="crop-tag">
                        {cropName}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Filter Produce by this Farmer Button */}
                <button
                  className="btn-filter-farmer-produce"
                  onClick={() => {
                    setSelectedFarmerFilter(farmer.name);
                    setActiveTab('crops');
                  }}
                >
                  View {farmer.name}&rsquo;s Produce ({farmer.crops}) →
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Demo notice */}
      <div className="nearby-demo-notice">
        📋 <strong>College Project Demo:</strong> Farmers, coordinates, and distances are sample data.
        In a production system, distances are paired with verified GIS points, route optimization APIs, and direct mandi collection routes.
      </div>
    </div>
  );
}

export default NearbyDiscovery;
