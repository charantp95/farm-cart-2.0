/**
 * Register — Farm Cart 3-Tier Account Selection (Buyer, Farmer, Admin Restricted)
 *
 * - Buyers register independently and gain immediate Buyer Portal access.
 * - Farmers submit full farm & food-safety details + farm photo and await Super Admin approval.
 * - Public Admin registration is strictly disabled.
 */

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import FarmCartLogo from '../../components/FarmCartLogo';
import './Auth.css';

const OFFICIAL_CATEGORIES = [
  'Vegetables',
  'Fruits',
  'Milk and Dairy',
  'Eggs and Poultry',
  'Grains and Cereals',
  'Pulses and Lentils',
  'Spices and Condiments',
  'Honey and Natural Products',
  'Homemade Products',
  'Flowers and Plants',
];

function Register() {
  const { register, authLoading, supabaseReady } = useAuth();
  const navigate = useNavigate();

  // 3 Account Types shown on Create Account: 'buyer' | 'farmer' | 'admin'
  const [role, setRole] = useState('buyer');

  // Shared fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Shared location fields
  const [district, setDistrict] = useState('Hassan');
  const [stateName, setStateName] = useState('Karnataka');
  const [pinCode, setPinCode] = useState('');

  // Buyer-specific
  const [address, setAddress] = useState('');
  const [villageTown, setVillageTown] = useState('');

  // Farmer-specific
  const [farmName, setFarmName] = useState('');
  const [farmLocation, setFarmLocation] = useState('');
  const [village, setVillage] = useState('');
  const [productCategories, setProductCategories] = useState([]);
  const [farmPhotoFile, setFarmPhotoFile] = useState(null);
  const [foodSafetyInfo, setFoodSafetyInfo] = useState('');

  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const toggleCategory = (cat) => {
    setProductCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const validate = () => {
    const errs = {};

    if (!name.trim()) errs.name = 'Full name is required.';
    if (!email.trim() || !/\S+@\S+\.\S+/.test(email)) {
      errs.email = 'Valid email address is required.';
    }
    if (!mobile.trim() || mobile.replace(/\D/g, '').length < 10) {
      errs.mobile = 'Valid 10-digit mobile number is required.';
    }
    if (!password || password.length < 6) {
      errs.password = 'Password must be at least 6 characters.';
    }
    if (password !== confirmPassword) {
      errs.confirmPassword = 'Passwords do not match.';
    }
    if (!district.trim()) errs.district = 'District is required.';
    if (!stateName.trim()) errs.stateName = 'State is required.';
    if (!/^\d{6}$/.test(pinCode.trim())) {
      errs.pinCode = 'Valid 6-digit PIN code is required.';
    }

    if (role === 'buyer') {
      if (!address.trim()) errs.address = 'Delivery address is required.';
      if (!villageTown.trim()) errs.villageTown = 'Village or town is required.';
    } else if (role === 'farmer') {
      if (!farmName.trim()) errs.farmName = 'Farm or business name is required.';
      if (!farmLocation.trim()) errs.farmLocation = 'Farm location is required.';
      if (!village.trim()) errs.village = 'Village/town is required.';
      if (productCategories.length === 0) {
        errs.productCategories = 'Select at least one product category.';
      }
    }

    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');
    if (role === 'admin' || !validate()) return;

    try {
      const created = await register({
        role,
        name,
        email,
        mobile,
        password,
        address,
        villageTown,
        district,
        state: stateName,
        pinCode,
        farmName,
        farmLocation,
        village,
        productCategories,
        farmPhotoFile,
        foodSafetyInfo,
      });

      if (created.emailConfirmationRequired) {
        setSuccessMessage(
          'Account created! Please check your email to confirm your account, then sign in.'
        );
        return;
      }

      if (created.role === 'farmer') {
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
        <div className="auth-header">
          <div className="auth-logo-wrap">
            <FarmCartLogo size="lg" />
          </div>
          <h1>Create Your Farm Cart Account</h1>
          <p>Select your account type to get started</p>
        </div>

        {!supabaseReady && (
          <div className="auth-notice-banner">
            ℹ️ Database connection pending: Add <code>VITE_SUPABASE_URL</code> and{' '}
            <code>VITE_SUPABASE_ANON_KEY</code> to <code>.env</code> to activate live registration.
          </div>
        )}

        {errorMessage && <div className="auth-error-banner">⚠️ {errorMessage}</div>}
        {successMessage && <div className="auth-notice-banner">✓ {successMessage}</div>}

        {/* 3 Account Types Selector */}
        <div className="role-selector-3col">
          <button
            type="button"
            className={`role-option-btn ${role === 'buyer' ? 'selected' : ''}`}
            onClick={() => setRole('buyer')}
          >
            <span className="role-opt-icon">🛒</span>
            <div>
              <strong>Buyer</strong>
              <span>Shop fresh produce</span>
            </div>
          </button>

          <button
            type="button"
            className={`role-option-btn ${role === 'farmer' ? 'selected' : ''}`}
            onClick={() => setRole('farmer')}
          >
            <span className="role-opt-icon">👨‍🌾</span>
            <div>
              <strong>Farmer</strong>
              <span>Sell farm harvests</span>
            </div>
          </button>

          <button
            type="button"
            className={`role-option-btn ${role === 'admin' ? 'selected' : ''}`}
            onClick={() => setRole('admin')}
          >
            <span className="role-opt-icon">🛡️</span>
            <div>
              <strong>Admin</strong>
              <span>Super Admin only</span>
            </div>
          </button>
        </div>

        {role === 'admin' ? (
          <div className="admin-restricted-box">
            <h3>🛡️ Super Admin Registration Restricted</h3>
            <p>
              Public administrator registration is disabled for marketplace security. The
              initial Super Admin account is provisioned privately via server configuration.
            </p>
            <Link to="/login" className="btn-auth-submit">
              Go to Admin Sign In →
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-row-2col">
              <div className="form-group">
                <label htmlFor="regName">Full Name *</label>
                <input
                  id="regName"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  className={fieldErrors.name ? 'input-error' : ''}
                />
                {fieldErrors.name && <span className="field-error-text">{fieldErrors.name}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="regMobile">Mobile Number *</label>
                <input
                  id="regMobile"
                  type="tel"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="10-digit mobile number"
                  className={fieldErrors.mobile ? 'input-error' : ''}
                />
                {fieldErrors.mobile && (
                  <span className="field-error-text">{fieldErrors.mobile}</span>
                )}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="regEmail">Email Address *</label>
              <input
                id="regEmail"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className={fieldErrors.email ? 'input-error' : ''}
              />
              {fieldErrors.email && <span className="field-error-text">{fieldErrors.email}</span>}
            </div>

            {role === 'buyer' ? (
              <>
                <div className="form-group">
                  <label htmlFor="buyerAddress">Delivery Address *</label>
                  <input
                    id="buyerAddress"
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="House / Street / Landmark"
                    className={fieldErrors.address ? 'input-error' : ''}
                  />
                  {fieldErrors.address && (
                    <span className="field-error-text">{fieldErrors.address}</span>
                  )}
                </div>

                <div className="form-row-2col">
                  <div className="form-group">
                    <label htmlFor="buyerVillage">Village / Town *</label>
                    <input
                      id="buyerVillage"
                      type="text"
                      value={villageTown}
                      onChange={(e) => setVillageTown(e.target.value)}
                      placeholder="e.g. Hassan, Belur, Sakleshpur"
                      className={fieldErrors.villageTown ? 'input-error' : ''}
                    />
                    {fieldErrors.villageTown && (
                      <span className="field-error-text">{fieldErrors.villageTown}</span>
                    )}
                  </div>

                  <div className="form-group">
                    <label htmlFor="regPin">PIN Code *</label>
                    <input
                      id="regPin"
                      type="text"
                      maxLength="6"
                      value={pinCode}
                      onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ''))}
                      placeholder="e.g. 573201"
                      className={fieldErrors.pinCode ? 'input-error' : ''}
                    />
                    {fieldErrors.pinCode && (
                      <span className="field-error-text">{fieldErrors.pinCode}</span>
                    )}
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="form-row-2col">
                  <div className="form-group">
                    <label htmlFor="farmName">Farm / Business Name *</label>
                    <input
                      id="farmName"
                      type="text"
                      value={farmName}
                      onChange={(e) => setFarmName(e.target.value)}
                      placeholder="e.g. Malnad Organic Farm"
                      className={fieldErrors.farmName ? 'input-error' : ''}
                    />
                    {fieldErrors.farmName && (
                      <span className="field-error-text">{fieldErrors.farmName}</span>
                    )}
                  </div>

                  <div className="form-group">
                    <label htmlFor="farmLoc">Farm Location *</label>
                    <input
                      id="farmLoc"
                      type="text"
                      value={farmLocation}
                      onChange={(e) => setFarmLocation(e.target.value)}
                      placeholder="Road / Taluk / Area"
                      className={fieldErrors.farmLocation ? 'input-error' : ''}
                    />
                    {fieldErrors.farmLocation && (
                      <span className="field-error-text">{fieldErrors.farmLocation}</span>
                    )}
                  </div>
                </div>

                <div className="form-row-2col">
                  <div className="form-group">
                    <label htmlFor="farmerVillage">Village / Town *</label>
                    <input
                      id="farmerVillage"
                      type="text"
                      value={village}
                      onChange={(e) => setVillage(e.target.value)}
                      placeholder="e.g. Alur, Belur, Arsikere"
                      className={fieldErrors.village ? 'input-error' : ''}
                    />
                    {fieldErrors.village && (
                      <span className="field-error-text">{fieldErrors.village}</span>
                    )}
                  </div>

                  <div className="form-group">
                    <label htmlFor="farmerPin">PIN Code *</label>
                    <input
                      id="farmerPin"
                      type="text"
                      maxLength="6"
                      value={pinCode}
                      onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ''))}
                      placeholder="e.g. 573201"
                      className={fieldErrors.pinCode ? 'input-error' : ''}
                    />
                    {fieldErrors.pinCode && (
                      <span className="field-error-text">{fieldErrors.pinCode}</span>
                    )}
                  </div>
                </div>

                <div className="form-group">
                  <label>Product Categories * (select all you grow/sell)</label>
                  <div className="category-chips-grid">
                    {OFFICIAL_CATEGORIES.map((cat) => (
                      <button
                        type="button"
                        key={cat}
                        className={`cat-chip-btn ${
                          productCategories.includes(cat) ? 'active' : ''
                        }`}
                        onClick={() => toggleCategory(cat)}
                      >
                        {productCategories.includes(cat) ? '✓ ' : ''}
                        {cat}
                      </button>
                    ))}
                  </div>
                  {fieldErrors.productCategories && (
                    <span className="field-error-text">{fieldErrors.productCategories}</span>
                  )}
                </div>

                <div className="form-row-2col">
                  <div className="form-group">
                    <label htmlFor="farmPhoto">Farm Photograph (Optional)</label>
                    <input
                      id="farmPhoto"
                      type="file"
                      accept="image/*"
                      onChange={(e) => setFarmPhotoFile(e.target.files?.[0] || null)}
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="foodSafety">Food Safety / FSSAI / Organic Info</label>
                    <input
                      id="foodSafety"
                      type="text"
                      value={foodSafetyInfo}
                      onChange={(e) => setFoodSafetyInfo(e.target.value)}
                      placeholder="Optional certification or hygiene notes"
                    />
                  </div>
                </div>

                <div className="auth-notice-banner">
                  ℹ️ Farmer accounts require <strong>Super Admin approval</strong> before listing
                  and selling products on Farm Cart.
                </div>
              </>
            )}

            <div className="form-row-2col">
              <div className="form-group">
                <label htmlFor="regDistrict">District *</label>
                <input
                  id="regDistrict"
                  type="text"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className={fieldErrors.district ? 'input-error' : ''}
                />
                {fieldErrors.district && (
                  <span className="field-error-text">{fieldErrors.district}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="regState">State *</label>
                <input
                  id="regState"
                  type="text"
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  className={fieldErrors.stateName ? 'input-error' : ''}
                />
                {fieldErrors.stateName && (
                  <span className="field-error-text">{fieldErrors.stateName}</span>
                )}
              </div>
            </div>

            <div className="form-row-2col">
              <div className="form-group">
                <label htmlFor="regPassword">Password *</label>
                <div className="password-input-wrap">
                  <input
                    id="regPassword"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min. 6 characters"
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
                <label htmlFor="regConfirm">Confirm Password *</label>
                <input
                  id="regConfirm"
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className={fieldErrors.confirmPassword ? 'input-error' : ''}
                />
                {fieldErrors.confirmPassword && (
                  <span className="field-error-text">{fieldErrors.confirmPassword}</span>
                )}
              </div>
            </div>

            <button type="submit" className="btn-auth-submit" disabled={authLoading}>
              {authLoading
                ? 'Creating Account...'
                : role === 'farmer'
                ? 'Submit Farmer Registration →'
                : 'Create Buyer Account →'}
            </button>
          </form>
        )}

        <div className="auth-footer">
          Already have an account?{' '}
          <Link to="/login" className="auth-footer-link">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Register;
