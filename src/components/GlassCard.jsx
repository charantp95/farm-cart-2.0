import './GlassCard.css';

/**
 * GlassCard — Reusable visionOS-style translucent card surface.
 *
 * Props:
 *  - variant: 'default' | 'strong' | 'soft-green'
 *  - hoverable: adds smooth 3D lift on hover
 *  - floating: adds subtle spatial float animation
 */
function GlassCard({
  children,
  className = '',
  variant = 'default',
  hoverable = false,
  floating = false,
  ...props
}) {
  return (
    <div
      className={[
        'glass-card',
        `glass-card-${variant}`,
        hoverable ? 'glass-card-hoverable' : '',
        floating ? 'glass-card-floating' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {children}
    </div>
  );
}

export default GlassCard;
