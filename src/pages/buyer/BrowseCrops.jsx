/**
 * BrowseCrops — The Buyer's main page for finding & comparing crops.
 *
 * Features:
 *  • Search by crop name or farmer name
 *  • Filter by category (Vegetables, Fruits, etc.)
 *  • Sort by name, price, or stock
 *  • Displays custom imageUrl on cards (graceful fallback to emoji)
 *  • Live Mandi Price Benchmark badge from Admin Reference Prices
 *  • Side-by-Side Price Comparison tray & modal (up to 4 crops)
 */

import { useState, useMemo } from 'react';
import { categories } from '../../data/sampleData';
import { useCart } from '../../context/CartContext';
import { useCrops } from '../../context/CropContext';
import { useAdmin } from '../../context/AdminContext';
import { useLocation } from '../../context/LocationContext';
import { calculateDistanceKm, formatDistance } from '../../utils/geoUtils';
import CropMedia from '../../components/CropMedia';
import './BrowseCrops.css';

function getMandiMatch(crop, marketPrices) {
  if (!crop || !Array.isArray(marketPrices)) return null;
  const cleanName = crop.name.trim().toLowerCase();
  return (
    marketPrices.find(
      (mp) =>
        mp.cropName.trim().toLowerCase() === cleanName &&
        mp.unit.toLowerCase() === (crop.unit || '').toLowerCase()
    ) ||
    marketPrices.find((mp) => mp.cropName.trim().toLowerCase() === cleanName) ||
    null
  );
}

function getMandiComparison(crop, mandi) {
  if (!mandi) return null;
  const diff = Number(crop.price) - Number(mandi.modalPrice);
  const pct = mandi.modalPrice > 0 ? Math.round((diff / mandi.modalPrice) * 100) : 0;

  if (diff < 0) {
    return {
      tone: 'below',
      label: `₹${Math.abs(diff)} below Mandi (₹${mandi.modalPrice})`,
      shortLabel: `📉 ₹${Math.abs(diff)} below Mandi`,
      mandiName: mandi.mandiName,
      modalPrice: mandi.modalPrice,
      pct,
    };
  }
  if (diff === 0) {
    return {
      tone: 'fair',
      label: `At Mandi Rate (₹${mandi.modalPrice})`,
      shortLabel: `✓ Matches Mandi (₹${mandi.modalPrice})`,
      mandiName: mandi.mandiName,
      modalPrice: mandi.modalPrice,
      pct: 0,
    };
  }
  return {
    tone: 'above',
    label: `₹${diff} above Mandi (₹${mandi.modalPrice})`,
    shortLabel: `📊 Mandi: ₹${mandi.modalPrice}/${mandi.unit} (+${pct}%)`,
    mandiName: mandi.mandiName,
    modalPrice: mandi.modalPrice,
    pct,
  };
}

function BrowseCrops() {
  const { cartItems, addToCart } = useCart();
  const { crops } = useCrops();
  const { marketPrices } = useAdmin();
  const { customerLocation } = useLocation();

  // ── State for search, category, sorting, feedback & compare ──
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('name-asc');
  const [recentlyAddedId, setRecentlyAddedId] = useState(null);
  const [compareIds, setCompareIds] = useState([]);
  const [isCompareOpen, setIsCompareOpen] = useState(false);

  // Crops actively selected for side-by-side comparison
  const comparedCrops = useMemo(
    () => crops.filter((c) => compareIds.includes(c.id)),
    [crops, compareIds]
  );

  // Toggle crop selection for side-by-side comparison (max 4)
  const toggleCompare = (cropId) => {
    setCompareIds((prev) => {
      if (prev.includes(cropId)) {
        return prev.filter((id) => id !== cropId);
      }
      if (prev.length >= 4) {
        return [...prev.slice(1), cropId];
      }
      return [...prev, cropId];
    });
  };

  // ── Step 1: Filter the crops array ──
  const filteredCrops = crops
    .filter((crop) => {
      const cleanSearch = searchTerm.toLowerCase().trim();
      const matchesSearch =
        crop.name.toLowerCase().includes(cleanSearch) ||
        crop.farmer.toLowerCase().includes(cleanSearch);

      const matchesCategory =
        selectedCategory === 'All' || crop.category === selectedCategory;

      return matchesSearch && matchesCategory;
    })
    // ── Step 2: Sort the filtered results ──
    .sort((a, b) => {
      switch (sortBy) {
        case 'price-asc':
          return a.price - b.price;
        case 'price-desc':
          return b.price - a.price;
        case 'name-asc':
          return a.name.localeCompare(b.name);
        case 'name-desc':
          return b.name.localeCompare(a.name);
        case 'stock-desc':
          return b.stock - a.stock;
        default:
          return 0;
      }
    });

  // Add item to cart and show brief confirmation feedback
  const handleAddToCart = (crop) => {
    addToCart(crop, 1);
    setRecentlyAddedId(crop.id);
    setTimeout(() => {
      setRecentlyAddedId((current) => (current === crop.id ? null : current));
    }, 1200);
  };

  return (
    <div className="browse-crops">
      {/* ── Page Header ── */}
      <div className="browse-header">
        <h1>Browse Crops</h1>
        <p>Discover fresh produce, compare prices against Mandi benchmarks, and order direct</p>
      </div>

      {/* ── Filter Bar ── */}
      <div className="filter-bar">
        <div className="search-box">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search crops or farmers..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          {searchTerm && (
            <button
              className="search-clear"
              onClick={() => setSearchTerm('')}
              aria-label="Clear search"
            >
              ✕
            </button>
          )}
        </div>

        <div className="filter-controls">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="filter-select"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'All' ? 'All Categories' : cat}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="filter-select"
          >
            <option value="name-asc">Name (A → Z)</option>
            <option value="name-desc">Name (Z → A)</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="stock-desc">Stock: High to Low</option>
          </select>
        </div>
      </div>

      {/* ── Results Count ── */}
      <p className="results-count">
        Showing <strong>{filteredCrops.length}</strong> of{' '}
        <strong>{crops.length}</strong> crops
        {selectedCategory !== 'All' && (
          <span className="active-filter">
            {' '}
            in <strong>{selectedCategory}</strong>
            <button
              className="clear-filter"
              onClick={() => setSelectedCategory('All')}
            >
              ✕
            </button>
          </span>
        )}
      </p>

      {/* ── Crops Grid (or empty state) ── */}
      {filteredCrops.length > 0 ? (
        <div className="crops-grid">
          {filteredCrops.map((crop) => {
            const cartItem = cartItems.find((i) => i.id === crop.id);
            const inCartQty = cartItem ? cartItem.quantity : 0;
            const isOutOfStock = crop.stock <= 0;
            const isMaxStockReached = inCartQty >= crop.stock;
            const isRecentlyAdded = recentlyAddedId === crop.id;
            const isCompared = compareIds.includes(crop.id);

            const mandiRecord = getMandiMatch(crop, marketPrices);
            const mandiInfo = getMandiComparison(crop, mandiRecord);

            return (
              <div key={crop.id} className={`crop-card ${isCompared ? 'compared' : ''}`}>
                {/* Card top — custom imageUrl or emoji + category badge + in-cart count */}
                <div className="crop-card-image">
                  <CropMedia crop={crop} emojiClassName="crop-emoji" />
                  <span className="crop-category-badge">{crop.category}</span>
                  {inCartQty > 0 && (
                    <span className="crop-cart-count-badge">
                      🛒 {inCartQty} {crop.unit} in cart
                    </span>
                  )}
                </div>

                {/* Card body */}
                <div className="crop-card-body">
                  <h3 className="crop-name">{crop.name}</h3>
                  <p className="crop-description">{crop.description}</p>

                  {/* Mandi Benchmark Badge */}
                  {mandiInfo && (
                    <div
                      className={`mandi-benchmark-badge mandi-${mandiInfo.tone}`}
                      title={`Reference: ${mandiInfo.mandiName}`}
                    >
                      {mandiInfo.shortLabel}
                    </div>
                  )}

                  <div className="crop-details">
                    <div className="crop-price">
                      ₹{crop.price}
                      <span className="crop-unit">/{crop.unit}</span>
                    </div>
                    <div className="crop-stock">
                      {crop.stock > 0 ? (
                        <span className="in-stock">
                          ✓ {crop.stock} {crop.unit} available
                        </span>
                      ) : (
                        <span className="out-of-stock">Out of stock</span>
                      )}
                    </div>
                  </div>

                  <div className="crop-farmer">
                    <span className="farmer-icon">👨‍🌾</span>
                    <span>{crop.farmer}</span>
                    <span className="farmer-location">· {crop.farmLocation}</span>
                    {customerLocation?.coordinates && crop.coordinates && (
                      <span
                        className="farmer-dist-tag"
                        title="Estimated straight-line distance via Haversine formula"
                      >
                        📍{' '}
                        {formatDistance(
                          calculateDistanceKm(
                            customerLocation.coordinates.lat,
                            customerLocation.coordinates.lng,
                            crop.coordinates.lat,
                            crop.coordinates.lng
                          )
                        )}
                      </span>
                    )}
                  </div>

                  <div className="crop-card-actions">
                    <button
                      className={`btn-add-to-cart ${isRecentlyAdded ? 'added' : ''} ${isMaxStockReached ? 'maxed' : ''}`}
                      onClick={() => handleAddToCart(crop)}
                      disabled={isOutOfStock || isMaxStockReached}
                    >
                      {isRecentlyAdded
                        ? 'Added! ✓'
                        : isOutOfStock
                        ? 'Out of Stock'
                        : isMaxStockReached
                        ? `Max in Cart (${inCartQty})`
                        : inCartQty > 0
                        ? `Add More (${inCartQty})`
                        : 'Add to Cart'}
                    </button>

                    <button
                      type="button"
                      className={`btn-compare-toggle ${isCompared ? 'active' : ''}`}
                      onClick={() => toggleCompare(crop.id)}
                      title={
                        isCompared
                          ? 'Remove from side-by-side comparison'
                          : 'Add to side-by-side price comparison (up to 4)'
                      }
                    >
                      {isCompared ? '✓ Comparing' : '⚖️ Compare'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="no-results">
          <span className="no-results-icon">🔍</span>
          <h3>No crops found</h3>
          <p>Try adjusting your search or filter criteria.</p>
          <button
            className="btn btn-primary"
            onClick={() => {
              setSearchTerm('');
              setSelectedCategory('All');
            }}
          >
            Clear All Filters
          </button>
        </div>
      )}

      {/* ── Floating Compare Bar ── */}
      {comparedCrops.length > 0 && (
        <div className="compare-floating-bar">
          <div className="compare-bar-left">
            <span className="compare-bar-title">
              ⚖️ Selected for Comparison ({comparedCrops.length}/4):
            </span>
            <div className="compare-chip-list">
              {comparedCrops.map((c) => (
                <span key={c.id} className="compare-chip">
                  {c.name} (₹{c.price}/{c.unit})
                  <button
                    type="button"
                    onClick={() => toggleCompare(c.id)}
                    aria-label={`Remove ${c.name}`}
                  >
                    ✕
                  </button>
                </span>
              ))}
            </div>
          </div>
          <div className="compare-bar-actions">
            <button
              type="button"
              className="btn-compare-clear"
              onClick={() => setCompareIds([])}
            >
              Clear
            </button>
            <button
              type="button"
              className="btn-compare-open"
              onClick={() => setIsCompareOpen(true)}
            >
              Compare Side-by-Side →
            </button>
          </div>
        </div>
      )}

      {/* ── Side-by-Side Comparison Modal ── */}
      {isCompareOpen && comparedCrops.length > 0 && (
        <div
          className="compare-modal-overlay"
          onClick={() => setIsCompareOpen(false)}
        >
          <div
            className="compare-modal"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="compare-modal-title"
          >
            <div className="compare-modal-header">
              <div>
                <h2 id="compare-modal-title">⚖️ Side-by-Side Crop & Price Comparison</h2>
                <p>Compare farmer listings alongside official Mandi reference benchmarks</p>
              </div>
              <button
                type="button"
                className="compare-modal-close"
                onClick={() => setIsCompareOpen(false)}
                aria-label="Close comparison"
              >
                ✕
              </button>
            </div>

            <div className="compare-table-wrap">
              <table className="compare-table">
                <thead>
                  <tr>
                    <th>Attribute</th>
                    {comparedCrops.map((crop) => (
                      <th key={crop.id}>
                        <div className="compare-th-wrap">
                          <div className="compare-th-thumb">
                            <CropMedia crop={crop} emojiClassName="compare-th-emoji" />
                          </div>
                          <span>{crop.name}</span>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="attr-col">Price</td>
                    {comparedCrops.map((crop) => (
                      <td key={crop.id} className="price-cell">
                        <strong>₹{crop.price}</strong> / {crop.unit}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="attr-col">Mandi Benchmark</td>
                    {comparedCrops.map((crop) => {
                      const info = getMandiComparison(
                        crop,
                        getMandiMatch(crop, marketPrices)
                      );
                      return (
                        <td key={crop.id}>
                          {info ? (
                            <span className={`mandi-table-pill mandi-${info.tone}`}>
                              {info.label}
                            </span>
                          ) : (
                            <span className="mandi-none">No Mandi ref listed</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                  <tr>
                    <td className="attr-col">Available Stock</td>
                    {comparedCrops.map((crop) => (
                      <td key={crop.id}>
                        {crop.stock > 0
                          ? `${crop.stock} ${crop.unit}`
                          : 'Out of stock'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="attr-col">Farmer & Locality</td>
                    {comparedCrops.map((crop) => (
                      <td key={crop.id}>
                        <div>👨‍🌾 {crop.farmer}</div>
                        <small>{crop.farmLocation}</small>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="attr-col">Distance</td>
                    {comparedCrops.map((crop) => (
                      <td key={crop.id}>
                        {customerLocation?.coordinates && crop.coordinates
                          ? formatDistance(
                              calculateDistanceKm(
                                customerLocation.coordinates.lat,
                                customerLocation.coordinates.lng,
                                crop.coordinates.lat,
                                crop.coordinates.lng
                              )
                            )
                          : 'Set location to view'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="attr-col">Category</td>
                    {comparedCrops.map((crop) => (
                      <td key={crop.id}>{crop.category}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="attr-col">Action</td>
                    {comparedCrops.map((crop) => (
                      <td key={crop.id}>
                        <button
                          type="button"
                          className="btn-compare-cart"
                          onClick={() => handleAddToCart(crop)}
                          disabled={crop.stock <= 0}
                        >
                          {crop.stock > 0 ? 'Add to Cart 🛒' : 'Out of Stock'}
                        </button>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ── Sample data reminder ── */}
      <div className="sample-notice">
        📋 Showing local/demo marketplace data. Stock updates automatically when orders are placed.
      </div>
    </div>
  );
}

export default BrowseCrops;
