/**
 * BrowseCrops — Flipkart-Inspired Buyer Storefront (Shop All, Categories, Wishlist, Compare)
 */

import { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { OFFICIAL_CATEGORIES } from '../../data/hassanLocations';
import { useCart } from '../../context/CartContext';
import { useCrops } from '../../context/CropContext';
import { useLocation } from '../../context/LocationContext';
import { calculateDistanceKm, formatDistance } from '../../utils/geoUtils';
import CropMedia from '../../components/CropMedia';
import FloatingPanel from '../../components/FloatingPanel';
import GlassModal from '../../components/GlassModal';
import ProductCard from '../../components/ProductCard';
import './BrowseCrops.css';

function BrowseCrops() {
  const [searchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'All';

  const { cartItems, addToCart } = useCart();
  const { crops, wishlistIds, toggleWishlist } = useCrops();
  const { customerLocation } = useLocation();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [onlyEssentials, setOnlyEssentials] = useState(false);
  const [onlyWishlist, setOnlyWishlist] = useState(false);
  const [sortBy, setSortBy] = useState('name-asc');
  const [recentlyAddedId, setRecentlyAddedId] = useState(null);
  const [compareIds, setCompareIds] = useState([]);
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [inspectedProduct, setInspectedProduct] = useState(null);

  const allCategories = ['All', ...OFFICIAL_CATEGORIES];

  const comparedCrops = useMemo(
    () => crops.filter((c) => compareIds.includes(c.id)),
    [crops, compareIds]
  );

  const toggleCompare = (cropId) => {
    setCompareIds((prev) => {
      if (prev.includes(cropId)) return prev.filter((id) => id !== cropId);
      if (prev.length >= 4) return [...prev.slice(1), cropId];
      return [...prev, cropId];
    });
  };

  const filteredCrops = crops
    .filter((crop) => {
      if (crop.approvalStatus && crop.approvalStatus !== 'approved') return false;
      const cleanSearch = searchTerm.toLowerCase().trim();
      const matchesSearch =
        !cleanSearch ||
        crop.name.toLowerCase().includes(cleanSearch) ||
        (crop.farmer || '').toLowerCase().includes(cleanSearch) ||
        (crop.category || '').toLowerCase().includes(cleanSearch);

      const matchesCategory =
        selectedCategory === 'All' || crop.category === selectedCategory;

      const matchesEssentials = !onlyEssentials || crop.isDailyEssential;
      const matchesWishlist = !onlyWishlist || wishlistIds.includes(crop.id);

      return matchesSearch && matchesCategory && matchesEssentials && matchesWishlist;
    })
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

  const handleAddToCart = (crop) => {
    addToCart(crop, 1);
    setRecentlyAddedId(crop.id);
    setTimeout(() => {
      setRecentlyAddedId((curr) => (curr === crop.id ? null : curr));
    }, 1200);
  };

  return (
    <div className="browse-crops">
      <div className="browse-header">
        <h1>Shop Farm Cart</h1>
        <p>Browse verified agricultural products from approved farmers in Hassan</p>
      </div>

      <FloatingPanel className="filter-bar">
        <div className="search-box">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search products, categories, or farmers..."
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
            {allCategories.map((cat) => (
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

          <button
            type="button"
            className={`btn-compare-toggle ${onlyEssentials ? 'active' : ''}`}
            onClick={() => setOnlyEssentials((v) => !v)}
          >
            Daily Essentials
          </button>

          <button
            type="button"
            className={`btn-compare-toggle ${onlyWishlist ? 'active' : ''}`}
            onClick={() => setOnlyWishlist((v) => !v)}
          >
            ❤️ Wishlist ({wishlistIds.length})
          </button>
        </div>
      </FloatingPanel>

      <p className="results-count">
        Showing <strong>{filteredCrops.length}</strong> of <strong>{crops.length}</strong>{' '}
        products
      </p>

      {filteredCrops.length > 0 ? (
        <div className="crops-grid">
          {filteredCrops.map((crop) => {
            const cartItem = cartItems.find((i) => i.id === crop.id);
            const inCartQty = cartItem ? cartItem.quantity : 0;

            const distanceLabel =
              customerLocation?.coordinates && crop.coordinates
                ? formatDistance(
                    calculateDistanceKm(
                      customerLocation.coordinates.lat,
                      customerLocation.coordinates.lng,
                      crop.coordinates.lat,
                      crop.coordinates.lng
                    )
                  )
                : null;

            return (
              <ProductCard
                key={crop.id}
                crop={crop}
                inCartQty={inCartQty}
                isRecentlyAdded={recentlyAddedId === crop.id}
                isCompared={compareIds.includes(crop.id)}
                isWishlisted={wishlistIds.includes(crop.id)}
                distanceLabel={distanceLabel}
                onAddToCart={handleAddToCart}
                onToggleCompare={toggleCompare}
                onToggleWishlist={toggleWishlist}
                onInspectProduct={setInspectedProduct}
              />
            );
          })}
        </div>
      ) : (
        <div className="no-results">
          <span className="no-results-icon">🌾</span>
          <h3>
            {crops.length === 0 ? 'No products published yet' : 'No matching products'}
          </h3>
          <p>
            {crops.length === 0
              ? 'Once approved farmers or the Super Admin add products to the database, they will appear here.'
              : 'Try adjusting your search, category, or wishlist filters.'}
          </p>
          {crops.length > 0 && (
            <button
              className="btn-compare-toggle active"
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory('All');
                setOnlyEssentials(false);
                setOnlyWishlist(false);
              }}
            >
              Clear Filters
            </button>
          )}
        </div>
      )}

      {comparedCrops.length > 0 && (
        <div className="compare-floating-bar">
          <div className="compare-bar-left">
            <span className="compare-bar-title">
              ⚖️ Selected ({comparedCrops.length}/4):
            </span>
            <div className="compare-chip-list">
              {comparedCrops.map((c) => (
                <span key={c.id} className="compare-chip">
                  {c.name} (₹{c.price}/{c.unit})
                  <button type="button" onClick={() => toggleCompare(c.id)}>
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

      <GlassModal
        isOpen={isCompareOpen && comparedCrops.length > 0}
        onClose={() => setIsCompareOpen(false)}
        title="⚖️ Side-by-Side Product Comparison"
        subtitle="Compare pricing, stock, farm location, and order limits"
        maxWidth="920px"
      >
        <div className="compare-table-wrap">
          <table className="compare-table">
            <thead>
              <tr>
                <th>Attribute</th>
                {comparedCrops.map((crop) => (
                  <th key={crop.id}>
                    <div className="compare-th-wrap">
                      <div className="compare-th-thumb">
                        <CropMedia crop={crop} />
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
                <td className="attr-col">Stock</td>
                {comparedCrops.map((crop) => (
                  <td key={crop.id}>
                    {crop.stock > 0 ? `${crop.stock} ${crop.unit}` : 'Out of stock'}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="attr-col">Min / Max Order</td>
                {comparedCrops.map((crop) => (
                  <td key={crop.id}>
                    {crop.minOrderQty || 1} – {crop.maxOrderQty || 50} {crop.unit}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="attr-col">Farmer</td>
                {comparedCrops.map((crop) => (
                  <td key={crop.id}>
                    <div>👨‍🌾 {crop.farmer}</div>
                    <small>{crop.farmLocation}</small>
                  </td>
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
                      Add to Cart 🛒
                    </button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </GlassModal>

      <GlassModal
        isOpen={Boolean(inspectedProduct)}
        onClose={() => setInspectedProduct(null)}
        title={inspectedProduct?.name || 'Product Details'}
        subtitle={
          inspectedProduct
            ? `${inspectedProduct.category} · ${inspectedProduct.farmLocation}`
            : ''
        }
        maxWidth="640px"
      >
        {inspectedProduct && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ height: '240px', borderRadius: '16px', overflow: 'hidden' }}>
              <CropMedia crop={inspectedProduct} />
            </div>
            <p style={{ margin: 0 }}>{inspectedProduct.description}</p>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
              <strong>
                Price: ₹{inspectedProduct.price} / {inspectedProduct.unit}
              </strong>
              <span>
                Available Stock: {inspectedProduct.stock} {inspectedProduct.unit}
              </span>
            </div>
            <div style={{ fontSize: '13.5px', color: 'var(--color-text-muted)' }}>
              <div>👨‍🌾 Farmer: {inspectedProduct.farmer}</div>
              <div>
                📦 Order Limits: Min {inspectedProduct.minOrderQty || 1} · Max{' '}
                {inspectedProduct.maxOrderQty || 50} {inspectedProduct.unit}
              </div>
              <div>
                🚚 Delivery:{' '}
                {inspectedProduct.deliveryAvailable !== false
                  ? 'Available in Hassan Service Area'
                  : 'Farm Pickup Only'}
              </div>
              {inspectedProduct.storageHandlingInfo && (
                <div>🧊 Handling: {inspectedProduct.storageHandlingInfo}</div>
              )}
              {inspectedProduct.expiryInfo && (
                <div>⏳ Shelf Life / Expiry: {inspectedProduct.expiryInfo}</div>
              )}
            </div>
            <button
              type="button"
              className="btn-add-to-cart"
              onClick={() => {
                handleAddToCart(inspectedProduct);
                setInspectedProduct(null);
              }}
              disabled={inspectedProduct.stock <= 0}
            >
              Add to Cart 🛒
            </button>
          </div>
        )}
      </GlassModal>
    </div>
  );
}

export default BrowseCrops;
