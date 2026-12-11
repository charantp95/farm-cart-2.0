/**
 * Navbar (GlassNavbar) — Floating visionOS-style Glassmorphic Navigation Pill
 *
 * Includes:
 *  - Official Farm Cart logo
 *  - Role-adaptive links (Public, Buyer, Farmer, Super Admin)
 *  - Light/Dark theme toggle button
 *  - Location selector pill
 *  - Session-based Sign In / Register / Sign Out controls
 */

import { Link, useLocation as useRouterLocation, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useLocation as useGeoLocation } from '../context/LocationContext';
import FarmCartLogo from './FarmCartLogo';
import './Navbar.css';

function Navbar() {
  const location = useRouterLocation();
  const navigate = useNavigate();
  const { totalItemsCount } = useCart();
  const { currentUser, isAuthenticated, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { customerLocation, openLocationModal } = useGeoLocation();

  const userRole = String(currentUser?.role || '').toLowerCase();

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const handleLogout = async () => {
    navigate('/', { replace: true });
    await logout();
  };

  const getRoleIcon = (role) => {
    if (role === 'farmer') return '👨‍🌾';
    if (role === 'admin') return '🛡️';
    return '🛒';
  };

  const firstName = currentUser?.name ? currentUser.name.split(' ')[0] : '';

  return (
    <header className="glass-navbar-wrapper">
      <nav className="glass-navbar" aria-label="Main navigation">
        <div className="navbar-container">
          <Link to="/" className="navbar-logo">
            <FarmCartLogo size="sm" showWordmark />
          </Link>

          <div className="navbar-links">
            <Link to="/" className={`nav-link ${isActive('/') ? 'active' : ''}`}>
              Home
            </Link>

            <Link to="/browse" className={`nav-link ${isActive('/browse') ? 'active' : ''}`}>
              Shop All
            </Link>

            <Link to="/nearby" className={`nav-link ${isActive('/nearby') ? 'active' : ''}`}>
              Fresh Near You
            </Link>

            {(!currentUser || userRole === 'buyer') && (
              <>
                <Link
                  to="/milk-subscription"
                  className={`nav-link ${isActive('/milk-subscription') ? 'active' : ''}`}
                >
                  Milk Subscription
                </Link>
                <Link to="/orders" className={`nav-link ${isActive('/orders') ? 'active' : ''}`}>
                  My Orders
                </Link>
                <Link
                  to="/cart"
                  className={`nav-link nav-link-cart ${isActive('/cart') ? 'active' : ''}`}
                >
                  <span>🛒 Cart</span>
                  {totalItemsCount > 0 && (
                    <span className="cart-badge">{totalItemsCount}</span>
                  )}
                </Link>
              </>
            )}

            {(userRole === 'farmer' || userRole === 'admin') && (
              <Link to="/farmer" className={`nav-link ${isActive('/farmer') ? 'active' : ''}`}>
                Farmer Portal
              </Link>
            )}

            {userRole === 'admin' && (
              <Link to="/admin" className={`nav-link ${isActive('/admin') ? 'active' : ''}`}>
                Super Admin
              </Link>
            )}
          </div>

          <div className="navbar-actions-right">
            <button
              type="button"
              className="btn-theme-toggle"
              onClick={toggleTheme}
              title={isDark ? 'Switch to Light Warm Cream theme' : 'Switch to Dark Forest theme'}
              aria-label="Toggle light and dark theme"
            >
              {isDark ? '☀️' : '🌙'}
            </button>

            <button
              type="button"
              className="btn-nav-location"
              onClick={openLocationModal}
              title="Select your Hassan delivery area"
            >
              <span className="nav-loc-icon">📍</span>
              <span className="nav-loc-name">
                {customerLocation ? customerLocation.name : 'Hassan Area'}
              </span>
            </button>

            <div className="navbar-auth">
              {isAuthenticated && currentUser ? (
                <div className="navbar-user-section">
                  <span className="nav-user-pill">
                    <span className="user-pill-icon">{getRoleIcon(userRole)}</span>
                    <span className="user-pill-name">{firstName}</span>
                    <span className="user-pill-role">({userRole})</span>
                  </span>

                  <button
                    type="button"
                    className="btn-nav-logout"
                    onClick={handleLogout}
                    title="Sign out of your session"
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <div className="navbar-guest-actions">
                  <Link
                    to="/login"
                    className={`nav-link nav-link-login ${isActive('/login') ? 'active' : ''}`}
                  >
                    Sign In
                  </Link>
                  <Link to="/register" className="btn-nav-register">
                    Create Account
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}

export default Navbar;
