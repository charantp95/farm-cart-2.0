import './FarmCartLogo.css';

/**
 * FarmCartLogo — Official Farm Cart brand emblem.
 * Preserves exact original proportions on a Warm Cream / soft-framed badge
 * with zero stretching or distortion.
 */
function FarmCartLogo({ size = 'md', showWordmark = false, className = '' }) {
  return (
    <span className={`farmcart-logo farmcart-logo-${size} ${className}`.trim()}>
      <span className="farmcart-logo-frame">
        <img
          src="/assets/farm-cart-logo.jpg"
          alt="Farm Cart logo"
          className="farmcart-logo-img"
        />
      </span>
      {showWordmark && (
        <span className="farmcart-wordmark">
          <span className="farmcart-word-farm">Farm</span>{' '}
          <span className="farmcart-word-cart">Cart</span>
        </span>
      )}
    </span>
  );
}

export default FarmCartLogo;
