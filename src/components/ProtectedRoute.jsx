/**
 * ProtectedRoute — Route Guarding for Authenticated & Role-Restricted Pages
 *
 * Capabilities:
 *  - Intercepts unauthenticated users and redirects them to /login with state
 *  - Enforces role requirements (e.g. only 'Farmer' or 'Admin' can access /farmer)
 *  - Displays a clean unauthorized notice if role does not match
 *
 * ⚠️ Architectural Note:
 * Client-side route guarding ensures clean navigation and user experience.
 * In production, true data authorization MUST be enforced on the backend
 * (such as Supabase Row-Level Security / RLS policies or verified JWT claims).
 */

import { Navigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './ProtectedRoute.css';

function ProtectedRoute({ children, allowedRoles }) {
  const { currentUser, isAuthenticated } = useAuth();
  const location = useLocation();

  // 1. Unauthenticated check -> Redirect to Login
  if (!isAuthenticated || !currentUser) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location.pathname,
          message: 'Please sign in to access this page.',
        }}
      />
    );
  }

  // 2. Role restriction check -> Show Friendly Access Denied screen
  if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
    return (
      <div className="unauthorized-page">
        <div className="unauthorized-card">
          <span className="unauthorized-icon">🔒</span>
          <h2>Access Denied — Role Required</h2>
          <p>
            You are signed in as <strong>{currentUser.name}</strong> with the{' '}
            <span className="role-badge">{currentUser.role}</span> role.
          </p>
          <p className="unauthorized-sub">
            This section is restricted to accounts with the following role(s):{' '}
            <strong>{allowedRoles.join(' or ')}</strong>.
          </p>

          <div className="unauthorized-actions">
            {currentUser.role === 'Buyer' && (
              <Link to="/browse" className="btn-unauth-primary">
                Go to Browse Crops
              </Link>
            )}
            {currentUser.role === 'Farmer' && (
              <Link to="/farmer" className="btn-unauth-primary">
                Go to Farmer Dashboard
              </Link>
            )}
            {currentUser.role === 'Admin' && (
              <Link to="/admin" className="btn-unauth-primary">
                Go to Admin Dashboard
              </Link>
            )}
            <Link to="/" className="btn-unauth-secondary">
              Back to Home
            </Link>
          </div>

          <div className="security-notice-box">
            ℹ️ <strong>Architecture Note:</strong> Client-side route protection provides
            seamless UX feedback. In production, real security relies on server-side
            token authorization and database Row-Level Security (RLS).
          </div>
        </div>
      </div>
    );
  }

  // Authorized
  return children;
}

export default ProtectedRoute;
