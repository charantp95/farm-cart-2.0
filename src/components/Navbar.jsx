/**
 * Navbar — Top Navigation Bar with Role-Based Routing & Location Selector
 *
 * Adapts navigation based on the active user session:
 *  - Unauthenticated: Home, Browse, Nearby, Cart | Location Pill | Sign In, Register
 *  - Buyer: Home, Browse, Nearby, Cart | Location Pill | Buyer profile pill, Sign Out
 *  - Farmer: Home, Browse, Nearby, Farmer Dashboard | Location Pill | Farmer profile pill, Sign Out
 *  - Admin: Home, Browse, Nearby, Farmer Dashboard, Admin | Location Pill | Admin pill, Sign Out
 */

import { Link, useLocation as useRouterLocation, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useLocation as useGeoLocation } from '../context/LocationContext';
import './Navbar.css';

function Navbar() {
  const location = useRouterLocation();
  const navigate = useNavigate();
  const { totalItemsCount } = useCart();
  const { currentUser, isAuthenticated, logout } = useAuth();
  const { customerLocation, openLocationModal } = useGeoLocation();

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  // Helper for role icon
  const getRoleIcon = (role) => {
    if (role === 'Farmer') return '👨‍🌾';
    if (role === 'Admin') return '🔧';
    return '🛒';
  };

  const firstName = currentUser?.name ? currentUser.name.split(' ')[0] : '';

  return (
    <nav className="navbar">
      <div className="navbar-container">
        {/* Logo */}
        <Link to="/" className="navbar-logo">
          <span className="logo-icon">🌾</span>
          <span className="logo-text">FarmMarket</span>
        </Link>

        {/* Navigation Links */}
        <div className="navbar-links">
          <Link
            to="/"
            className={`nav-link ${isActive('/') ? 'active' : ''}`}
          >
            Home
          </Link>

          <Link
            to="/browse"
            className={`nav-link ${isActive('/browse') ? 'active' : ''}`}
          >
            Browse Crops
          </Link>

          {/* Nearby Farmers & Hyperlocal Discovery */}
          <Link
            to="/nearby"
            className={`nav-link ${isActive('/nearby') ? 'active' : ''}`}
          >
            Nearby Farmers 📍
          </Link>

          {/* Cart & Orders are visible to Buyers & unauthenticated visitors */}
          {(!currentUser || currentUser.role === 'Buyer') && (
            <>
              <Link
                to="/orders"
                className={`nav-link ${isActive('/orders') ? 'active' : ''}`}
              >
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

          {/* Farmer Portal link — visible to Farmers and Admins */}
          {(currentUser?.role === 'Farmer' || currentUser?.role === 'Admin') && (
            <Link
              to="/farmer"
              className={`nav-link ${isActive('/farmer') ? 'active' : ''}`}
            >
              Farmer Dashboard
            </Link>
          )}

          {/* Admin Panel link — visible only to Admins */}
          {currentUser?.role === 'Admin' && (
            <Link
              to="/admin"
              className={`nav-link ${isActive('/admin') ? 'active' : ''}`}
            >
              Admin Panel
            </Link>
          )}
        </div>

        {/* Auth & Location Actions (Right Side) */}
        <div className="navbar-actions-right">
          {/* Customer Location Button */}
          <button
            className="btn-nav-location"
            onClick={openLocationModal}
            title="Select your area to calculate distance from local farmers"
          >
            <span className="nav-loc-icon">📍</span>
            <span className="nav-loc-name">
              {customerLocation ? customerLocation.name : 'Select Area'}
            </span>
            {customerLocation && (
              <span className="nav-loc-badge">
                {customerLocation.source === 'gps'
                  ? 'GPS'
                  : customerLocation.source === 'preset'
                  ? 'Demo'
                  : 'Manual'}
              </span>
            )}
          </button>

          {/* Auth Section */}
          <div className="navbar-auth">
            {isAuthenticated && currentUser ? (
              <div className="navbar-user-section">
                <span className="nav-user-pill">
                  <span className="user-pill-icon">{getRoleIcon(currentUser.role)}</span>
                  <span className="user-pill-name">{firstName}</span>
                  <span className="user-pill-role">({currentUser.role})</span>
                </span>

                <button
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
                <Link
                  to="/register"
                  className="btn-nav-register"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
