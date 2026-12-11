import CropMedia from './CropMedia';
import GlassCard from './GlassCard';
import './ProductCard.css';

/**
 * ProductCard — Reusable glassmorphic agricultural produce card.
 */
function ProductCard({
  crop,
  inCartQty = 0,
  isRecentlyAdded = false,
  isCompared = false,
  isWishlisted = false,
  distanceLabel = null,
  onAddToCart,
  onToggleCompare,
  onToggleWishlist,
  onInspectProduct,
  showHub = false,
}) {
  const isOutOfStock = crop.stock <= 0 || crop.isAvailable === false;
  const isMaxStockReached = inCartQty >= crop.stock;

  return (
    <GlassCard
      className={`spatial-product-card ${isCompared ? 'compared' : ''}`}
      hoverable
    >
      <div
        className="product-media-header"
        onClick={() => onInspectProduct && onInspectProduct(crop)}
        style={onInspectProduct ? { cursor: 'pointer' } : undefined}
      >
        <CropMedia crop={crop} />
        <span className="product-cat-pill">{crop.category}</span>
        {onToggleWishlist && (
          <button
            type="button"
            className={`btn-wishlist-badge ${isWishlisted ? 'active' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              onToggleWishlist(crop.id);
            }}
            aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            title={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
          >
            {isWishlisted ? '❤️' : '🤍'}
          </button>
        )}
        {inCartQty > 0 && (
          <span className="product-cart-pill">
            🛒 {inCartQty} {crop.unit} in cart
          </span>
        )}
      </div>

      <div className="product-card-body">
        <h3 className="product-title">{crop.name}</h3>
        <p className="product-desc">{crop.description}</p>

        <div className="product-pricing-row">
          <div className="product-price">
            ₹{crop.price}
            <span className="product-unit">/{crop.unit}</span>
          </div>
          <div className="product-stock">
            {!isOutOfStock ? (
              <span className="in-stock">
                ✓ {crop.stock} {crop.unit} available
              </span>
            ) : (
              <span className="out-of-stock">Out of stock</span>
            )}
          </div>
        </div>

        <div className="product-farmer-meta">
          <span className="farmer-icon">👨‍🌾</span>
          <span>{crop.farmer}</span>
          <span className="farmer-location">
            · {showHub ? crop.publicHub || crop.farmLocation : crop.farmLocation}
          </span>
          {distanceLabel && (
            <span
              className="farmer-dist-tag"
              title="Estimated straight-line distance via Haversine formula"
            >
              📍 {distanceLabel}
            </span>
          )}
        </div>

        <div className="crop-card-actions">
          <button
            type="button"
            className={`btn-add-to-cart ${isRecentlyAdded ? 'added' : ''} ${
              isMaxStockReached ? 'maxed' : ''
            }`}
            onClick={() => onAddToCart(crop)}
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

          {onToggleCompare && (
            <button
              type="button"
              className={`btn-compare-toggle ${isCompared ? 'active' : ''}`}
              onClick={() => onToggleCompare(crop.id)}
              title="Compare side-by-side (up to 4)"
            >
              {isCompared ? '✓' : '⚖️'}
            </button>
          )}
        </div>
      </div>
    </GlassCard>
  );
}

export default ProductCard;
