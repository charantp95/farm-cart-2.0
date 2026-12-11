/**
 * NearbyDiscovery — Fresh Near You (Hassan, Karnataka Service Area)
 *
 * Uses live database products from CropContext and Hassan service area coordinates.
 */

import { useState, useMemo } from 'react';
import { useLocation } from '../../context/LocationContext';
import { useCrops } from '../../context/CropContext';
import { useCart } from '../../context/CartContext';
import { OFFICIAL_CATEGORIES } from '../../data/hassanLocations';
import { calculateDistanceKm, formatDistance } from '../../utils/geoUtils';
import CropMedia from '../../components/CropMedia';
import './NearbyDiscovery.css';

function NearbyDiscovery() {
  const { customerLocation, openLocationModal } = useLocation();
  const { crops } = useCrops();
  const { cartItems, addToCart } = useCart();

  const [radiusFilter, setRadiusFilter] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState('distance-asc');
  const [recentlyAddedId, setRecentlyAddedId] = useState(null);

  const allCategories = ['All', ...OFFICIAL_CATEGORIES];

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
      return { ...crop, distanceKm };
    });
  }, [crops, customerLocation]);

  const filteredCrops = useMemo(() => {
    return processedCrops
      .filter((crop) => {
        if (radiusFilter !== 'all') {
          const maxRadius = Number(radiusFilter);
          if (crop.distanceKm === null || crop.distanceKm > maxRadius) return false;
        }
        if (selectedCategory !== 'All' && crop.category !== selectedCategory) return false;
        if (inStockOnly && crop.stock <= 0) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'distance-asc') {
          if (a.distanceKm === null) return 1;
          if (b.distanceKm === null) return -1;
          return a.distanceKm - b.distanceKm;
        }
        if (sortBy === 'price-asc') return a.price - b.price;
        if (sortBy === 'price-desc') return b.price - a.price;
        return a.name.localeCompare(b.name);
      });
  }, [processedCrops, radiusFilter, selectedCategory, inStockOnly, sortBy]);

  const handleAddToCart = (crop) => {
    addToCart(crop, 1);
    setRecentlyAddedId(crop.id);
    setTimeout(() => {
      setRecentlyAddedId((curr) => (curr === crop.id ? null : curr));
    }, 1200);
  };

  return (
    <div className="nearby-discovery">
      <div className="nearby-header">
        <div className="nearby-header-main">
          <span className="nearby-tag">📍 Hassan Service Area</span>
          <h1>Fresh Near You</h1>
          <p>
            Discover verified produce from farmers serving Hassan, Belur, Alur, Arsikere,
            Sakleshpur, Channarayapatna, Holenarasipura & Arkalgud.
          </p>
        </div>

        <div className="customer-location-card">
          <div className="customer-location-info">
            <span className="loc-label">Selected Hassan Town</span>
            {customerLocation ? (
              <>
                <strong className="loc-name">📍 {customerLocation.name}</strong>
                <span className="loc-details">{customerLocation.district}</span>
              </>
            ) : (
              <>
                <strong className="loc-not-set">Location not set</strong>
                <span className="loc-details">Select a Hassan town to estimate distance</span>
              </>
            )}
          </div>
          <button className="btn-change-location" onClick={openLocationModal}>
            {customerLocation ? 'Change Area 📍' : 'Select Area 📍'}
          </button>
        </div>
      </div>

      <div className="distance-info-banner">
        <span className="info-icon">📐</span>
        <div>
          <strong>Straight-Line Distance Estimate:</strong>
          <p>
            Distances are calculated straight-line via the Haversine formula; actual road
            travel times in Hassan district may vary.
          </p>
        </div>
      </div>

      <div className="nearby-filter-bar">
        <div className="radius-pills-wrap">
          <span className="filter-group-label">Radius:</span>
          <div className="radius-pills">
            {[
              { id: 'all', label: 'All Hassan' },
              { id: '5', label: 'Within 5 km' },
              { id: '15', label: 'Within 15 km' },
              { id: '30', label: 'Within 30 km' },
              { id: '60', label: 'Within 60 km' },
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

        <div className="dropdown-filters-wrap">
          <div className="filter-item">
            <label htmlFor="cat-filter">Category:</label>
            <select
              id="cat-filter"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="filter-select-nearby"
            >
              {allCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'All' ? 'All Categories' : cat}
                </option>
              ))}
            </select>
          </div>

          <label className="checkbox-filter-label">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
            />
            In Stock Only
          </label>

          <div className="filter-item">
            <label htmlFor="sort-filter">Sort:</label>
            <select
              id="sort-filter"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="filter-select-nearby"
            >
              <option value="distance-asc">Nearest First</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="name-asc">Name (A → Z)</option>
            </select>
          </div>
        </div>
      </div>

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
                <div className="nearby-card-top">
                  <div className="nearby-media-box">
                    <CropMedia crop={crop} />
                  </div>
                  <div className="nearby-top-badges">
                    <span className="crop-cat-tag">{crop.category}</span>
                    <span className="distance-badge dist-near">
                      📍 {crop.distanceKm !== null ? formatDistance(crop.distanceKm) : crop.farmLocation}
                    </span>
                  </div>
                </div>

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

                  <div className="farmer-hub-meta">
                    <div className="hub-farmer-name">
                      <span>👨‍🌾</span>
                      <strong>{crop.farmer}</strong>
                    </div>
                    <div className="hub-location-text">
                      <span>📍 Farm:</span> {crop.farmLocation}
                    </div>
                  </div>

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
                      : 'Add to Cart 🛒'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="nearby-empty-state">
          <span className="empty-icon">🌾</span>
          <h3>No nearby products found</h3>
          <p>
            {crops.length === 0
              ? 'No verified farm products are listed yet. Approved farmers and Super Admin can publish products.'
              : 'Try widening your radius or selecting another category.'}
          </p>
        </div>
      )}
    </div>
  );
}

export default NearbyDiscovery;
