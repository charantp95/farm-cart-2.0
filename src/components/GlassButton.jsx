import './GlassButton.css';

/**
 * GlassButton — Spatial rounded button with Deep Forest, Harvest Amber,
 * or translucent glass variants.
 */
function GlassButton({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      className={[
        'glass-btn',
        `glass-btn-${variant}`,
        `glass-btn-${size}`,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {children}
    </button>
  );
}

export default GlassButton;
