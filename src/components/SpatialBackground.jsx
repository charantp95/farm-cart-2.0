import './SpatialBackground.css';

/**
 * SpatialBackground — visionOS-inspired ambient environment layer.
 * Soft Warm Cream base illuminated with subtle Soft Green, Lavender Ambient,
 * and Harvest Amber light orbs for layered spatial depth.
 */
function SpatialBackground() {
  return (
    <div className="spatial-bg" aria-hidden="true">
      <div className="spatial-orb spatial-orb-green" />
      <div className="spatial-orb spatial-orb-lavender" />
      <div className="spatial-orb spatial-orb-amber" />
      <div className="spatial-orb spatial-orb-sage" />
      <div className="spatial-grid-glow" />
    </div>
  );
}

export default SpatialBackground;
