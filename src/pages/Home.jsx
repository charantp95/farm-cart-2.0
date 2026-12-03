/**
 * Home — The landing page visitors see first.
 *
 * Sections:
 *  1. Hero banner  – tagline + call-to-action buttons
 *  2. Fresh Near You – location-based local produce highlights
 *  3. Features     – three cards explaining the marketplace
 *  4. Stats        – quick marketplace numbers (sample data)
 *  5. Notice       – reminder that this uses sample data
 */

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLocation } from '../context/LocationContext';
import { useCrops } from '../context/CropContext';
import { useCart } from '../context/CartContext';
import { calculateDistanceKm, formatDistance } from '../utils/geoUtils';
import CropMedia from '../components/CropMedia';
import './Home.css';

function Home() {
  const { customerLocation, openLocationModal, selectPresetLocation, presetLocations } = useLocation();
  const { crops } = useCrops();
  const { cartItems, addToCart } = useCart();
  const [addedCropId, setAddedCropId] = useState(null);

  // Compute nearby crops
  const nearbyCrops = crops
    .map((crop) => {
      let distanceKm = null;
      if (customerLocation?.coordinates && crop.coordinates) {
        distanceKm = calculateDistanceKm(
          customerLocation.coordinates.lat,
          customerLocation.coordinates.lng,
          crop.coordinates.lat,
          crop.coordinates.lng
        );
      }
      return { ...crop, distanceKm };
    })
    .sort((a, b) => {
      if (a.distanceKm === null) return 1;
      if (b.distanceKm === null) return -1;
      return a.distanceKm - b.distanceKm;
    })
    .slice(0, 4);

  const handleQuickAdd = (crop) => {
    addToCart(crop, 1);
    setAddedCropId(crop.id);
    setTimeout(() => {
      setAddedCropId((c) => (c === crop.id ? null : c));
    }, 1200);
  };

  return (
    <div className="home">
      {/* ── Hero Section ── */}
      <section className="hero">
        <div className="hero-content">
          <h1 className="hero-title">
            Fresh from the Farm,
            <br />
            <span className="hero-highlight">Straight to You</span>
          </h1>
          <p className="hero-subtitle">
            Connect directly with local farmers. Browse fresh crops, compare
            prices, and discover produce harvested near your area.
          </p>
          <div className="hero-buttons">
            <Link to="/browse" className="btn btn-primary">
              Browse Crops
            </Link>
            <Link to="/nearby" className="btn btn-secondary">
              Find Nearby Farmers 📍
            </Link>
          </div>
        </div>

        {/* Decorative emoji grid (purely visual) */}
        <div className="hero-visual">
          <div className="hero-emoji-grid">
            <span className="hero-emoji">🌾</span>
            <span className="hero-emoji">🍅</span>
            <span className="hero-emoji">🥭</span>
            <span className="hero-emoji">🌽</span>
            <span className="hero-emoji">🥔</span>
            <span className="hero-emoji">🌶️</span>
          </div>
        </div>
      </section>

      {/* ── Fresh Near You Section ── */}
      <section className="fresh-near-you-section">
        <div className="section-container">
          <div className="section-header-row">
            <div>
              <span className="section-pill">📍 Hyperlocal</span>
              <h2 className="section-heading">Fresh Near You</h2>
              <p className="section-subheading">
                Discover quality crops available from regional farmer collection hubs
              </p>
            </div>

            {/* Location selector banner / trigger */}
            <div className="home-loc-indicator">
              {customerLocation ? (
                <div className="loc-status-box">
                  <span className="loc-status-label">Your Location:</span>
                  <strong className="loc-status-title">📍 {customerLocation.name}</strong>
                  <button className="btn-text-change" onClick={openLocationModal}>
                    Change Area
                  </button>
                </div>
              ) : (
                <div className="loc-prompt-box">
                  <span>📍 Know your distance from farms</span>
                  <button className="btn-set-loc-mini" onClick={openLocationModal}>
                    Set Location
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Quick preset chips if location not set */}
          {!customerLocation && (
            <div className="quick-presets-strip">
              <span className="strip-label">Quick Demo Hubs:</span>
              {presetLocations.slice(0, 4).map((p) => (
                <button
                  key={p.id}
                  className="preset-chip-btn"
                  onClick={() => selectPresetLocation(p)}
                >
                  📍 {p.name}
                </button>
              ))}
            </div>
          )}

          {/* Nearby Produce Cards Grid */}
          <div className="fresh-cards-grid">
            {nearbyCrops.map((crop) => {
              const inCart = cartItems.find((i) => i.id === crop.id);
              const inCartQty = inCart ? inCart.quantity : 0;
              const isAdded = addedCropId === crop.id;
              const isMax = inCartQty >= crop.stock;

              return (
                <div key={crop.id} className="fresh-card">
                  <div className="fresh-card-top">
                    <div className="fresh-media-box">
                      <CropMedia crop={crop} emojiClassName="fresh-emoji" />
                    </div>
                    {crop.distanceKm !== null ? (
                      <span className="fresh-dist-badge">
                        📍 {formatDistance(crop.distanceKm)}
                      </span>
                    ) : (
                      <span className="fresh-dist-badge unset">📍 {crop.farmLocation.split(',')[0]}</span>
                    )}
                  </div>

                  <div className="fresh-card-body">
                    <span className="fresh-cat">{crop.category}</span>
                    <h3 className="fresh-title">{crop.name}</h3>
                    <p className="fresh-farmer">👨‍🌾 {crop.farmer}</p>
                    <p className="fresh-hub">🏬 {crop.publicHub || crop.farmLocation}</p>

                    <div className="fresh-price-row">
                      <span className="fresh-price">₹{crop.price}/{crop.unit}</span>
                      <span className="fresh-stock">{crop.stock} {crop.unit} in stock</span>
                    </div>

                    <button
                      className={`btn-fresh-cart ${isAdded ? 'added' : ''} ${isMax ? 'maxed' : ''}`}
                      onClick={() => handleQuickAdd(crop)}
                      disabled={crop.stock <= 0 || isMax}
                    >
                      {isAdded ? 'Added! ✓' : isMax ? 'Max in Cart' : 'Add to Cart 🛒'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="fresh-section-footer">
            <Link to="/nearby" className="btn-explore-nearby">
              Explore All Nearby Produce & Farmers Directory →
            </Link>
          </div>
        </div>
      </section>

      {/* ── Features Section ── */}
      <section className="features">
        <h2 className="section-title">Why Choose FarmMarket?</h2>
        <div className="features-grid">
          <div className="feature-card">
            <span className="feature-icon">🌱</span>
            <h3>Farm Fresh</h3>
            <p>
              Browse crops sourced directly from local farmers. No middlemen,
              just fresh produce.
            </p>
          </div>
          <div className="feature-card">
            <span className="feature-icon">💰</span>
            <h3>Best Prices</h3>
            <p>
              Compare prices across farmers and get the best deals on quality
              produce.
            </p>
          </div>
          <div className="feature-card">
            <span className="feature-icon">🛒</span>
            <h3>Easy Ordering</h3>
            <p>
              Simple cart and checkout process. Place orders in just a few
              clicks.
            </p>
          </div>
        </div>
      </section>

      {/* ── Stats Section (sample numbers) ── */}
      <section className="stats">
        <div className="stat-item">
          <span className="stat-number">50+</span>
          <span className="stat-label">Local Farmers</span>
        </div>
        <div className="stat-item">
          <span className="stat-number">200+</span>
          <span className="stat-label">Crop Listings</span>
        </div>
        <div className="stat-item">
          <span className="stat-number">1000+</span>
          <span className="stat-label">Happy Buyers</span>
        </div>
        <div className="stat-item">
          <span className="stat-number">15+</span>
          <span className="stat-label">Categories</span>
        </div>
      </section>

      {/* ── Sample Data Notice ── */}
      <div className="sample-data-notice">
        <p>
          📋 This marketplace uses <strong>sample data</strong> for
          demonstration purposes.
        </p>
      </div>
    </div>
  );
}

export default Home;
