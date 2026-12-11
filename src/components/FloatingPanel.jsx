import './FloatingPanel.css';

/**
 * FloatingPanel — Spatially separated glass bar/panel for search, filters, and controls.
 */
function FloatingPanel({ children, className = '', ...props }) {
  return (
    <div className={`floating-panel ${className}`.trim()} {...props}>
      {children}
    </div>
  );
}

export default FloatingPanel;
