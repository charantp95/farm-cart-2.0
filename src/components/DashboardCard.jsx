import GlassCard from './GlassCard';
import './DashboardCard.css';

/**
 * DashboardCard — Spatial metric card for Farmer and Admin dashboards.
 */
function DashboardCard({ icon, label, value, accent = 'forest', subtext = '' }) {
  return (
    <GlassCard className={`dashboard-card dashboard-card-${accent}`} hoverable>
      <div className="dashboard-card-icon">{icon}</div>
      <div className="dashboard-card-content">
        <span className="dashboard-card-label">{label}</span>
        <span className="dashboard-card-value">{value}</span>
        {subtext && <span className="dashboard-card-sub">{subtext}</span>}
      </div>
    </GlassCard>
  );
}

export default DashboardCard;
