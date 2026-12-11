/**
 * ProtectedRoute — Role-Based Route Guarding
 *
 * Enforces session authentication and normalized role matching ('buyer', 'farmer', 'admin').
 * Backend security is enforced via Supabase Row-Level Security (RLS) policies.
 */

import { Navigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './ProtectedRoute.css';

function ProtectedRoute({ children, allowedRoles }) {
  const { currentUser, isAuthenticated, authLoading } = useAuth();
  const location = useLocation();

  if (authLoading) {
    return (
      <div className="unauthorized-page">
        <div className="unauthorized-card">
          <h2>Verifying Session...</h2>
          <p>Checking your Farm Cart authentication status.</p>
        </div>
      </div>
    );
  }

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

  const userRole = String(currentUser.role || '').toLowerCase();
  const normalizedAllowed = (allowedRoles || []).map((r) => String(r).toLowerCase());

  if (normalizedAllowed.length > 0 && !normalizedAllowed.includes(userRole)) {
    return (
      <div className="unauthorized-page">
        <div className="unauthorized-card">
          <span className="unauthorized-icon">🔒</span>
          <h2>Access Restricted</h2>
          <p>
            You are signed in as <strong>{currentUser.name}</strong> ({userRole}).
          </p>
          <p className="unauthorized-sub">
            This portal requires one of the following roles:{' '}
            <strong>{allowedRoles.join(' or ')}</strong>.
          </p>

          <div className="unauthorized-actions">
            {userRole === 'buyer' && (
              <Link to="/browse" className="btn-unauth-primary">
                Go to Buyer Portal
              </Link>
            )}
            {userRole === 'farmer' && (
              <Link to="/farmer" className="btn-unauth-primary">
                Go to Farmer Portal
              </Link>
            )}
            {userRole === 'admin' && (
              <Link to="/admin" className="btn-unauth-primary">
                Go to Super Admin Portal
              </Link>
            )}
            <Link to="/" className="btn-unauth-secondary">
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return children;
}

export default ProtectedRoute;
