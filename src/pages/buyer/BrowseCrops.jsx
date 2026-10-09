/**
 * BrowseCrops — The Buyer's main page for finding crops.
 *
 * Features implemented here:
 *  • Search by crop name or farmer name
 *  • Filter by category (Vegetables, Fruits, etc.)
 *  • Sort by name, price, or stock
 *  • Responsive card grid
 *  • Empty-state message when nothing matches
 *
 * The "Add to Cart" button is present but shows an alert —
 * cart functionality will be built in Stage 2.
 */

import { useState } from 'react';
import { categories } from '../../data/sampleData';
import { useCart } from '../../context/CartContext';
import { useCrops } from '../../context/CropContext';
import { useLocation } from '../../context/LocationContext';
import { calculateDistanceKm, formatDistance } from '../../utils/geoUtils';
import './BrowseCrops.css';

function BrowseCrops() {
  const { cartItems, addToCart } = useCart();
  const { crops } = useCrops();
  const { customerLocation } = useLocation();

  // ── State for search, category, sorting, and feedback ──
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('name-asc');
  const [recentlyAddedId, setRecentlyAddedId] = useState(null);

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
        <p>Discover fresh produce from local farmers across India</p>
      </div>

      {/* ── Filter Bar ── */}
      <div className="filter-bar">
        {/* Search input */}
        <div className="search-box">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search crops or farmers..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          {/* Show a clear button when there is text */}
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

        {/* Category + Sort dropdowns */}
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

            return (
              <div key={crop.id} className="crop-card">
                {/* Card top — emoji + category badge + in-cart count */}
                <div className="crop-card-image">
                  <span className="crop-emoji">{crop.emoji}</span>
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
                    <span className="farmer-location">
                      · {crop.farmLocation}
                    </span>
                    {customerLocation?.coordinates && crop.coordinates && (
                      <span className="farmer-dist-tag" title="Estimated straight-line distance via Haversine formula">
                        📍 {formatDistance(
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
                      ? `Max Stock in Cart (${inCartQty})`
                      : inCartQty > 0
                      ? `Add More (${inCartQty} in cart)`
                      : 'Add to Cart'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Empty state when search/filter matches nothing */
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

      {/* ── Sample data reminder ── */}
      <div className="sample-notice">
        📋 Showing sample data for demonstration. Not connected to a database.
      </div>
    </div>
  );
}

export default BrowseCrops;
