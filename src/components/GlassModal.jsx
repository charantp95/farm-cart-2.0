import './GlassModal.css';

/**
 * GlassModal — Reusable spatial modal with backdrop blur and smooth scale-in.
 */
function GlassModal({ isOpen, onClose, title, subtitle, children, maxWidth = '720px' }) {
  if (!isOpen) return null;

  return (
    <div className="glass-modal-overlay" onClick={onClose}>
      <div
        className="glass-modal-window"
        style={{ maxWidth }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        {(title || onClose) && (
          <div className="glass-modal-header">
            <div>
              {title && <h2 className="glass-modal-title">{title}</h2>}
              {subtitle && <p className="glass-modal-subtitle">{subtitle}</p>}
            </div>
            {onClose && (
              <button
                type="button"
                className="glass-modal-close"
                onClick={onClose}
                aria-label="Close modal"
              >
                ✕
              </button>
            )}
          </div>
        )}
        <div className="glass-modal-body">{children}</div>
      </div>
    </div>
  );
}

export default GlassModal;
