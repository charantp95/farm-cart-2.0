/**
 * Register — Account Registration Page
 *
 * Capabilities:
 *  - Supports signup as either 'Buyer' or 'Farmer / Vendor'
 *  - Enforces policy: Public Admin registration is strictly disallowed
 *  - Role-specific profile fields (Farm location/name vs Delivery address)
 *  - Password confirmation validation and strength checking
 *  - Automatically logs in and routes to respective portal upon creation
 */

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Auth.css';

function Register() {
  const { register, authLoading } = useAuth();
  const navigate = useNavigate();

  // Role selection ('Buyer' | 'Farmer') — 'Admin' is NOT selectable
  const [role, setRole] = useState('Buyer');

  // Form fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Role-specific fields
  const [location, setLocation] = useState('');
  const [farmName, setFarmName] = useState('');
  const [primaryCrops, setPrimaryCrops] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');

  const [errorMessage, setErrorMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const validate = () => {
    const errs = {};

    if (!name.trim()) errs.name = 'Full name is required.';

    if (!email.trim()) {
      errs.email = 'Email address is required.';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      errs.email = 'Please enter a valid email address.';
    }

    if (!phone.trim()) {
      errs.phone = 'Phone number is required.';
    }

    if (!password) {
      errs.password = 'Password is required.';
    } else if (password.length < 6) {
      errs.password = 'Password must be at least 6 characters.';
    }

    if (password !== confirmPassword) {
      errs.confirmPassword = 'Passwords do not match.';
    }

    if (role === 'Farmer') {
      if (!location.trim()) errs.location = 'Farm location is required.';
    } else {
      if (!deliveryAddress.trim()) errs.deliveryAddress = 'Delivery address/city is required.';
    }

    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!validate()) return;

    try {
      const newUser = await register({
        name,
        email,
        phone,
        password,
        role,
        location,
        farmName,
        primaryCrops,
        deliveryAddress,
      });

      // Redirect based on the newly registered role
      if (newUser.role === 'Farmer') {
        navigate('/farmer', { replace: true });
      } else {
        navigate('/browse', { replace: true });
      }
    } catch (err) {
      setErrorMessage(err.message || 'Registration failed.');
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card auth-card-wide">
        {/* Header */}
        <div className="auth-header">
          <span className="auth-logo-icon">🌾</span>
          <h1>Create an Account</h1>
          <p>Join the farmer marketplace to buy or sell fresh produce</p>
        </div>

        {errorMessage && (
          <div className="auth-error-banner">
            ⚠️ {errorMessage}
          </div>
        )}

        {/* ── Role Selector ── */}
        <div className="role-selector-wrap">
          <label className="role-selector-title">I want to register as a:</label>
          <div className="role-options-grid">
            <button
              type="button"
              className={`role-choice-btn ${role === 'Buyer' ? 'active' : ''}`}
              onClick={() => setRole('Buyer')}
            >
              <span className="choice-icon">🛒</span>
              <div>
                <strong>Buyer / Consumer</strong>
                <span className="choice-sub">Browse crops, compare prices, order produce</span>
              </div>
            </button>

            <button
              type="button"
              className={`role-choice-btn ${role === 'Farmer' ? 'active' : ''}`}
              onClick={() => setRole('Farmer')}
            >
              <span className="choice-icon">👨‍🌾</span>
              <div>
                <strong>Farmer / Vendor</strong>
                <span className="choice-sub">List crops, set rates, manage harvest orders</span>
              </div>
            </button>
          </div>

          <div className="admin-restriction-note">
            🔒 <strong>Admin Policy:</strong> Platform Administrator accounts cannot be created
            via public registration and must be provisioned securely.
          </div>
        </div>

        {/* ── Registration Form ── */}
        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-row-2">
            <div className="form-group">
              <label htmlFor="regName">Full Name *</label>
              <input
                id="regName"
                type="text"
                placeholder="e.g. Ramesh Kumar"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={fieldErrors.name ? 'input-error' : ''}
              />
              {fieldErrors.name && <span className="field-error-text">{fieldErrors.name}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="regEmail">Email Address *</label>
              <input
                id="regEmail"
                type="email"
                placeholder="e.g. name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={fieldErrors.email ? 'input-error' : ''}
              />
              {fieldErrors.email && <span className="field-error-text">{fieldErrors.email}</span>}
            </div>
          </div>

          <div className="form-row-2">
            <div className="form-group">
              <label htmlFor="regPhone">Phone Number *</label>
              <input
                id="regPhone"
                type="tel"
                placeholder="e.g. +91 98765 43210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={fieldErrors.phone ? 'input-error' : ''}
              />
              {fieldErrors.phone && <span className="field-error-text">{fieldErrors.phone}</span>}
            </div>

            {/* Farmer Specific: Farm Location */}
            {role === 'Farmer' && (
              <div className="form-group">
                <label htmlFor="regLocation">Farm Location (City / State) *</label>
                <input
                  id="regLocation"
                  type="text"
                  placeholder="e.g. Nashik, Maharashtra"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className={fieldErrors.location ? 'input-error' : ''}
                />
                {fieldErrors.location && (
                  <span className="field-error-text">{fieldErrors.location}</span>
                )}
              </div>
            )}

            {/* Buyer Specific: Delivery City / Address */}
            {role === 'Buyer' && (
              <div className="form-group">
                <label htmlFor="regDeliveryAddress">Delivery City / Address *</label>
                <input
                  id="regDeliveryAddress"
                  type="text"
                  placeholder="e.g. Pune, Maharashtra"
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  className={fieldErrors.deliveryAddress ? 'input-error' : ''}
                />
                {fieldErrors.deliveryAddress && (
                  <span className="field-error-text">{fieldErrors.deliveryAddress}</span>
                )}
              </div>
            )}
          </div>

          {/* Farmer Optional Extras */}
          {role === 'Farmer' && (
            <div className="form-row-2">
              <div className="form-group">
                <label htmlFor="regFarmName">
                  Farm Name <span className="optional-tag">(Optional)</span>
                </label>
                <input
                  id="regFarmName"
                  type="text"
                  placeholder="e.g. Green Valley Organic Farms"
                  value={farmName}
                  onChange={(e) => setFarmName(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label htmlFor="regPrimaryCrops">
                  Primary Produce <span className="optional-tag">(Optional)</span>
                </label>
                <input
                  id="regPrimaryCrops"
                  type="text"
                  placeholder="e.g. Tomatoes, Grains, Chillies"
                  value={primaryCrops}
                  onChange={(e) => setPrimaryCrops(e.target.value)}
                />
              </div>
            </div>
          )}

          {/* Password fields */}
          <div className="form-row-2">
            <div className="form-group">
              <label htmlFor="regPassword">Password *</label>
              <div className="password-input-wrap">
                <input
                  id="regPassword"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="At least 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={fieldErrors.password ? 'input-error' : ''}
                />
                <button
                  type="button"
                  className="btn-toggle-pw"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? '🙈' : '👁️'}
                </button>
              </div>
              {fieldErrors.password && (
                <span className="field-error-text">{fieldErrors.password}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="regConfirmPassword">Confirm Password *</label>
              <input
                id="regConfirmPassword"
                type={showPassword ? 'text' : 'password'}
                placeholder="Re-enter password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={fieldErrors.confirmPassword ? 'input-error' : ''}
              />
              {fieldErrors.confirmPassword && (
                <span className="field-error-text">{fieldErrors.confirmPassword}</span>
              )}
            </div>
          </div>

          <div className="auth-privacy-disclaimer">
            📋 <strong>Educational Project Notice:</strong> Mock registration for demonstration
            purposes. Do not enter real-world private passwords.
          </div>

          <button
            type="submit"
            className="btn-auth-submit"
            disabled={authLoading}
          >
            {authLoading ? 'Creating Account...' : `Register as ${role} →`}
          </button>
        </form>

        {/* Footer Link */}
        <div className="auth-footer">
          Already have an account?{' '}
          <Link to="/login" className="auth-footer-link">
            Sign In here
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Register;
