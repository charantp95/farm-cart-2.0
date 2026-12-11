/**
 * App — Root component of the Farmer Marketplace.
 *
 * This component sets up the page structure:
 *  • Context Providers: Auth, Location, Crop, Cart, Admin
 *  • Navbar (always visible at the top, includes Location pill)
 *  • LocationSelectorModal (accessible from any page)
 *  • <Routes> — React Router renders the correct page component
 *    depending on the current URL
 *  • Footer (always visible at the bottom)
 *
 * Routes:
 *  /                  → Home (landing page with "Fresh Near You")
 *  /browse            → BrowseCrops (buyer browsing page with distance badges)
 *  /nearby            → NearbyDiscovery (hyperlocal produce & farmers directory)
 *  /cart              → Cart (buyer shopping cart)
 *  /order-confirmation→ OrderConfirmation (demo order receipt)
 *  /login             → Login (auth)
 *  /register          → Register (auth)
 *  /forgot-password   → ForgotPassword (demo reset flow)
 *  /farmer            → FarmerDashboard (protected: Farmer, Admin)
 *  /admin             → AdminDashboard (protected: Admin)
 */

import { Routes, Route, Link } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { LocationProvider } from './context/LocationContext';
import { CropProvider } from './context/CropContext';
import { CartProvider } from './context/CartContext';
import { AdminProvider } from './context/AdminContext';
import Navbar from './components/Navbar';
import SpatialBackground from './components/SpatialBackground';
import ProtectedRoute from './components/ProtectedRoute';
import LocationSelectorModal from './components/LocationSelectorModal';
import Home from './pages/Home';
import BrowseCrops from './pages/buyer/BrowseCrops';
import NearbyDiscovery from './pages/buyer/NearbyDiscovery';
import Cart from './pages/buyer/Cart';
import MyOrders from './pages/buyer/MyOrders';
import MilkSubscription from './pages/buyer/MilkSubscription';
import OrderConfirmation from './pages/buyer/OrderConfirmation';
import FarmerDashboard from './pages/farmer/FarmerDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';
import './App.css';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
      <LocationProvider>
        <CropProvider>
          <CartProvider>
            <AdminProvider>
              <SpatialBackground />
              <div className="app">
                {/* Navigation bar — always visible */}
                <Navbar />

                {/* Global Location Selector Modal */}
                <LocationSelectorModal />

                {/* Main content area — React Router swaps pages here */}
                <main className="main-content">
                  <Routes>
                    {/* Public routes */}
                    <Route path="/" element={<Home />} />
                    <Route path="/browse" element={<BrowseCrops />} />
                    <Route path="/nearby" element={<NearbyDiscovery />} />
                    <Route path="/cart" element={<Cart />} />
                    <Route path="/milk-subscription" element={<MilkSubscription />} />
                    <Route path="/orders" element={<MyOrders />} />
                    <Route path="/order-confirmation" element={<OrderConfirmation />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/forgot-password" element={<ForgotPassword />} />

                    {/* Protected routes */}
                    <Route
                      path="/farmer"
                      element={
                        <ProtectedRoute allowedRoles={['Farmer', 'Admin']}>
                          <FarmerDashboard />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/admin"
                      element={
                        <ProtectedRoute allowedRoles={['Admin']}>
                          <AdminDashboard />
                        </ProtectedRoute>
                      }
                    />

                    {/* Fallback route */}
                    <Route path="*" element={<NotFound />} />
                  </Routes>
                </main>

                {/* Footer — always visible */}
                <footer className="footer">
                  <p>© 2026 Farm Cart — Spatial Agricultural Marketplace · Built with React + Vite</p>
                </footer>
              </div>
            </AdminProvider>
          </CartProvider>
        </CropProvider>
      </LocationProvider>
    </AuthProvider>
    </ThemeProvider>
  );
}

/**
 * NotFound — Fallback page displayed when a route
 * doesn't match any known page URL.
 */
function NotFound() {
  return (
    <div className="coming-soon">
      <span className="coming-soon-emoji">🌾</span>
      <h2>404 — Page Not Found</h2>
      <p>The page you are looking for does not exist or may have been moved.</p>
      <Link to="/" className="btn-home-link">
        Back to Home
      </Link>
    </div>
  );
}

export default App;
