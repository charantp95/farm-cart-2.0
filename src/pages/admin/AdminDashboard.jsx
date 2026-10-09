/**
 * AdminDashboard — Professional Marketplace Administration Interface
 *
 * Responsibilities:
 *  1. Dashboard Summary: Total demo farmers, buyers, crop listings, and orders.
 *  2. User Management: View, search, role-filter, and activate/deactivate demo accounts.
 *  3. Listing Management: View, filter, and remove crop listings (syncs with Browse & Farmer views).
 *  4. Market Price References: View, add, edit, and delete mandi reference benchmarks with validation.
 */

import { useState } from 'react';
import { useAdmin } from '../../context/AdminContext';
import { useCrops } from '../../context/CropContext';
import { categories, cropUnits } from '../../data/sampleData';
import './AdminDashboard.css';

function AdminDashboard() {
  const {
    users,
    marketPrices,
    toggleUserStatus,
    addMarketPrice,
    updateMarketPrice,
    deleteMarketPrice,
    resetAdminData,
  } = useAdmin();

  const { crops, orders, deleteCrop, resetToSampleData: resetCropsData } = useCrops();

  // Active dashboard section tab
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'users' | 'listings' | 'prices'

  // ── Tab 1: User Management Filters ──
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('All');
  const [userStatusFilter, setUserStatusFilter] = useState('All');

  // ── Tab 2: Listing Management Filters ──
  const [listingSearch, setListingSearch] = useState('');
  const [listingCategory, setListingCategory] = useState('All');

  // ── Tab 3: Market Prices Form & Edit State ──
  const [showAddPriceForm, setShowAddPriceForm] = useState(false);
  const [editingPriceId, setEditingPriceId] = useState(null);

  const [priceFormData, setPriceFormData] = useState({
    cropName: '',
    mandiName: '',
    location: '',
    minPrice: '',
    modalPrice: '',
    maxPrice: '',
    unit: 'kg',
    observationDate: new Date().toISOString().split('T')[0],
    source: '',
  });

  const [priceFormErrors, setPriceFormErrors] = useState({});
  const [actionSuccessMsg, setActionSuccessMsg] = useState('');

  // ── Summary Metrics ──
  const totalFarmers = users.filter((u) => u.role === 'Farmer').length;
  const totalBuyers = users.filter((u) => u.role === 'Buyer').length;
  const totalListings = crops.length;
  const totalOrders = orders.length;

  // Show temporary banner helper
  const showFeedback = (msg) => {
    setActionSuccessMsg(msg);
    setTimeout(() => {
      setActionSuccessMsg('');
    }, 3500);
  };

  // ── User Management Filtered List ──
  const displayedUsers = users.filter((user) => {
    const q = userSearch.toLowerCase().trim();
    const matchesSearch =
      user.name.toLowerCase().includes(q) ||
      user.id.toLowerCase().includes(q) ||
      user.location.toLowerCase().includes(q);
    const matchesRole = userRoleFilter === 'All' || user.role === userRoleFilter;
    const matchesStatus =
      userStatusFilter === 'All' || user.status === userStatusFilter;
    return matchesSearch && matchesRole && matchesStatus;
  });

  // Handle user account status toggle with confirmation
  const handleToggleUser = (user) => {
    const action = user.status === 'Active' ? 'deactivate' : 'activate';
    if (
      window.confirm(
        `Are you sure you want to ${action} the demo account for ${user.name} (${user.id})?`
      )
    ) {
      toggleUserStatus(user.id);
      showFeedback(`Account ${user.id} (${user.name}) has been ${action}d.`);
    }
  };

  // ── Crop Listings Filtered List ──
  const displayedListings = crops.filter((crop) => {
    const q = listingSearch.toLowerCase().trim();
    const matchesSearch =
      crop.name.toLowerCase().includes(q) ||
      crop.farmer.toLowerCase().includes(q) ||
      crop.farmLocation.toLowerCase().includes(q);
    const matchesCategory =
      listingCategory === 'All' || crop.category === listingCategory;
    return matchesSearch && matchesCategory;
  });

  // Handle removing a listing with confirmation
  const handleRemoveListing = (crop) => {
    if (
      window.confirm(
        `Remove listing "${crop.name}" by ${crop.farmer}? This will immediately remove it from both the Buyer marketplace and Farmer portal.`
      )
    ) {
      deleteCrop(crop.id);
      showFeedback(`Listing "${crop.name}" has been removed from the marketplace.`);
    }
  };

  // ── Market Price Form Validation ──
  const validatePriceForm = (data) => {
    const errors = {};
    if (!data.cropName.trim()) errors.cropName = 'Crop name is required.';
    if (!data.mandiName.trim()) errors.mandiName = 'Mandi / Market name is required.';
    if (!data.location.trim()) errors.location = 'Market location is required.';

    const min = Number(data.minPrice);
    const modal = Number(data.modalPrice);
    const max = Number(data.maxPrice);

    if (!data.minPrice || isNaN(min) || min <= 0) {
      errors.minPrice = 'Min price must be > 0.';
    }
    if (!data.modalPrice || isNaN(modal) || modal <= 0) {
      errors.modalPrice = 'Modal price must be > 0.';
    }
    if (!data.maxPrice || isNaN(max) || max <= 0) {
      errors.maxPrice = 'Max price must be > 0.';
    }

    if (min > 0 && modal > 0 && modal < min) {
      errors.modalPrice = 'Modal price cannot be lower than minimum price.';
    }
    if (modal > 0 && max > 0 && max < modal) {
      errors.maxPrice = 'Maximum price cannot be lower than modal price.';
    }

    if (!data.observationDate) errors.observationDate = 'Observation date is required.';
    if (!data.source.trim()) errors.source = 'Reference source/bulletin is required.';

    setPriceFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handlePriceFormSubmit = (e) => {
    e.preventDefault();

    if (!validatePriceForm(priceFormData)) {
      return;
    }

    if (editingPriceId) {
      // Update existing record
      updateMarketPrice(editingPriceId, priceFormData);
      showFeedback(`Updated mandi reference record for ${priceFormData.cropName}.`);
      setEditingPriceId(null);
    } else {
      // Add new record
      addMarketPrice(priceFormData);
      showFeedback(`Added new mandi reference record for ${priceFormData.cropName}.`);
    }

    // Reset form
    setPriceFormData({
      cropName: '',
      mandiName: '',
      location: '',
      minPrice: '',
      modalPrice: '',
      maxPrice: '',
      unit: 'kg',
      observationDate: new Date().toISOString().split('T')[0],
      source: '',
    });
    setPriceFormErrors({});
    setShowAddPriceForm(false);
  };

  const handleStartEditPrice = (record) => {
    setEditingPriceId(record.id);
    setPriceFormData({
      cropName: record.cropName,
      mandiName: record.mandiName,
      location: record.location,
      minPrice: record.minPrice,
      modalPrice: record.modalPrice,
      maxPrice: record.maxPrice,
      unit: record.unit,
      observationDate: record.observationDate,
      source: record.source,
    });
    setPriceFormErrors({});
    setShowAddPriceForm(true);
  };

  const handleDeletePrice = (record) => {
    if (
      window.confirm(
        `Delete mandi price reference record for "${record.cropName}" at ${record.mandiName}?`
      )
    ) {
      deleteMarketPrice(record.id);
      showFeedback(`Deleted mandi reference record for ${record.cropName}.`);
    }
  };

  // Full demo reset handler
  const handleFullReset = () => {
    if (
      window.confirm(
        'Reset all demo users, market reference prices, crop listings, and demo orders back to initial samples?'
      )
    ) {
      resetAdminData();
      resetCropsData();
      showFeedback('All administrative and catalog demo datasets have been reset to defaults.');
    }
  };

  return (
    <div className="admin-dashboard">
      {/* ── Top Header ── */}
      <div className="admin-header">
        <div>
          <span className="admin-badge">🔧 Platform Administration</span>
          <h1>Admin Dashboard</h1>
          <p>
            Monitor marketplace operations, manage demo accounts, curate listings,
            and maintain mandi price reference benchmarks.
          </p>
        </div>
        <div className="header-actions">
          <button className="btn-reset-demo" onClick={handleFullReset} title="Reset all demo data">
            ↻ Reset Admin & Catalog Data
          </button>
        </div>
      </div>

      {/* ── Global Feedback Notification ── */}
      {actionSuccessMsg && (
        <div className="admin-success-banner">
          ✓ {actionSuccessMsg}
        </div>
      )}

      {/* ── Summary Metric Cards ── */}
      <div className="admin-metrics-grid">
        <div className="admin-metric-card" onClick={() => setActiveTab('users')}>
          <div className="metric-icon-wrap farmers">👨‍🌾</div>
          <div className="metric-content">
            <span className="metric-label">Demo Farmers</span>
            <span className="metric-value">{totalFarmers}</span>
            <span className="metric-sub">Registered accounts</span>
          </div>
        </div>

        <div className="admin-metric-card" onClick={() => setActiveTab('users')}>
          <div className="metric-icon-wrap buyers">🛒</div>
          <div className="metric-content">
            <span className="metric-label">Demo Buyers</span>
            <span className="metric-value">{totalBuyers}</span>
            <span className="metric-sub">Registered buyers</span>
          </div>
        </div>

        <div className="admin-metric-card" onClick={() => setActiveTab('listings')}>
          <div className="metric-icon-wrap listings">🌾</div>
          <div className="metric-content">
            <span className="metric-label">Active Crop Listings</span>
            <span className="metric-value">{totalListings}</span>
            <span className="metric-sub">Marketplace listings</span>
          </div>
        </div>

        <div className="admin-metric-card" onClick={() => setActiveTab('overview')}>
          <div className="metric-icon-wrap orders">📦</div>
          <div className="metric-content">
            <span className="metric-label">Demo Orders</span>
            <span className="metric-value">{totalOrders}</span>
            <span className="metric-sub">Simulated orders</span>
          </div>
        </div>
      </div>

      {/* ── Navigation Tabs ── */}
      <div className="admin-tabs">
        <button
          className={`admin-tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          📊 Overview
        </button>
        <button
          className={`admin-tab-btn ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          👥 User Management ({users.length})
        </button>
        <button
          className={`admin-tab-btn ${activeTab === 'listings' ? 'active' : ''}`}
          onClick={() => setActiveTab('listings')}
        >
          🌾 Crop Listings ({crops.length})
        </button>
        <button
          className={`admin-tab-btn ${activeTab === 'prices' ? 'active' : ''}`}
          onClick={() => setActiveTab('prices')}
        >
          📈 Market Price References ({marketPrices.length})
        </button>
      </div>

      {/* ══════════════════════════════════════════════════════════
          TAB 1: OVERVIEW
          ══════════════════════════════════════════════════════════ */}
      {activeTab === 'overview' && (
        <div className="admin-tab-pane">
          <div className="overview-grid">
            {/* Quick Status Card */}
            <div className="overview-card">
              <h3>System & Data Status</h3>
              <p className="overview-desc">
                Current operational state of the farmer marketplace frontend.
              </p>
              <ul className="status-checklist">
                <li>
                  <span className="check-icon">✓</span>
                  <div>
                    <strong>Local Data Store:</strong> Synchronized with browser localStorage.
                  </div>
                </li>
                <li>
                  <span className="check-icon">✓</span>
                  <div>
                    <strong>Cross-Component Sync:</strong> Listing updates propagate to Buyer Browse and Farmer Portal.
                  </div>
                </li>
                <li>
                  <span className="check-icon">ℹ️</span>
                  <div>
                    <strong>Demo Simulation:</strong> No database or external authentication connected.
                  </div>
                </li>
              </ul>
            </div>

            {/* Quick Actions Card */}
            <div className="overview-card">
              <h3>Quick Administrative Actions</h3>
              <p className="overview-desc">Jump straight to key management modules.</p>
              <div className="quick-actions-btns">
                <button className="btn-quick-nav" onClick={() => setActiveTab('users')}>
                  Manage Demo Users →
                </button>
                <button className="btn-quick-nav" onClick={() => setActiveTab('listings')}>
                  Audit Crop Listings →
                </button>
                <button className="btn-quick-nav" onClick={() => setActiveTab('prices')}>
                  Update Mandi Reference Prices →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════
          TAB 2: USER MANAGEMENT
          ══════════════════════════════════════════════════════════ */}
      {activeTab === 'users' && (
        <div className="admin-tab-pane">
          <div className="admin-notice-box">
            📋 <strong>Demo User Directory:</strong> These accounts represent simulated farmer
            and buyer profiles for college project demonstration. No real passwords or sensitive
            credentials are stored.
          </div>

          <div className="admin-toolbar">
            <div className="admin-search-box">
              <span>🔍</span>
              <input
                type="text"
                placeholder="Search by user name, ID, or location..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
              />
              {userSearch && (
                <button onClick={() => setUserSearch('')} className="clear-btn">✕</button>
              )}
            </div>

            <div className="admin-filters-group">
              <select
                value={userRoleFilter}
                onChange={(e) => setUserRoleFilter(e.target.value)}
                className="admin-select"
              >
                <option value="All">All Roles</option>
                <option value="Farmer">Farmers</option>
                <option value="Buyer">Buyers</option>
              </select>

              <select
                value={userStatusFilter}
                onChange={(e) => setUserStatusFilter(e.target.value)}
                className="admin-select"
              >
                <option value="All">All Statuses</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div className="admin-table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>User ID</th>
                  <th>Name</th>
                  <th>Role</th>
                  <th>Location</th>
                  <th>Joined Date</th>
                  <th>Status</th>
                  <th className="actions-col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {displayedUsers.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <code className="user-id-code">{user.id}</code>
                    </td>
                    <td>
                      <strong className="user-name-text">{user.name}</strong>
                    </td>
                    <td>
                      <span className={`role-pill ${user.role.toLowerCase()}`}>
                        {user.role === 'Farmer' ? '👨‍🌾 Farmer' : '🛒 Buyer'}
                      </span>
                    </td>
                    <td>{user.location}</td>
                    <td>{user.joinedDate}</td>
                    <td>
                      <span className={`status-pill ${user.status.toLowerCase()}`}>
                        {user.status === 'Active' ? '● Active' : '○ Inactive'}
                      </span>
                    </td>
                    <td>
                      <button
                        className={`btn-user-toggle ${user.status === 'Active' ? 'deactivate' : 'activate'}`}
                        onClick={() => handleToggleUser(user)}
                      >
                        {user.status === 'Active' ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════
          TAB 3: CROP LISTING MANAGEMENT
          ══════════════════════════════════════════════════════════ */}
      {activeTab === 'listings' && (
        <div className="admin-tab-pane">
          <div className="admin-notice-box">
            🌾 <strong>Centralized Listing Curator:</strong> Removing a crop listing here
            immediately updates both the Buyer browsing catalog and the Farmer Portal in real-time.
          </div>

          <div className="admin-toolbar">
            <div className="admin-search-box">
              <span>🔍</span>
              <input
                type="text"
                placeholder="Search crops, farmers, or locations..."
                value={listingSearch}
                onChange={(e) => setListingSearch(e.target.value)}
              />
              {listingSearch && (
                <button onClick={() => setListingSearch('')} className="clear-btn">✕</button>
              )}
            </div>

            <div className="admin-filters-group">
              <select
                value={listingCategory}
                onChange={(e) => setListingCategory(e.target.value)}
                className="admin-select"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>{c === 'All' ? 'All Categories' : c}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="admin-table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Crop</th>
                  <th>Farmer</th>
                  <th>Category</th>
                  <th>Price / Unit</th>
                  <th>Available Stock</th>
                  <th>Location</th>
                  <th>Listing Status</th>
                  <th className="actions-col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {displayedListings.map((crop) => (
                  <tr key={crop.id}>
                    <td>
                      <div className="crop-cell">
                        <span className="cell-emoji">{crop.emoji}</span>
                        <strong>{crop.name}</strong>
                      </div>
                    </td>
                    <td>{crop.farmer}</td>
                    <td>
                      <span className="category-pill">{crop.category}</span>
                    </td>
                    <td>
                      <strong className="price-text">₹{crop.price}</strong>
                      <span className="unit-text">/{crop.unit}</span>
                    </td>
                    <td>
                      <span className={crop.stock > 0 ? 'stock-in' : 'stock-out'}>
                        {crop.stock > 0 ? `${crop.stock} ${crop.unit}` : 'Out of stock'}
                      </span>
                    </td>
                    <td>{crop.farmLocation}</td>
                    <td>
                      <span className={`status-pill ${crop.stock > 0 ? 'active' : 'inactive'}`}>
                        {crop.stock > 0 ? '● Active' : '○ Depleted'}
                      </span>
                    </td>
                    <td>
                      <button
                        className="btn-danger-outline"
                        onClick={() => handleRemoveListing(crop)}
                        title="Remove listing from marketplace"
                      >
                        Remove Listing
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════
          TAB 4: MARKET PRICE REFERENCES
          ══════════════════════════════════════════════════════════ */}
      {activeTab === 'prices' && (
        <div className="admin-tab-pane">
          {/* Explicit Mandi Verification Notice */}
          <div className="mandi-disclaimer-box">
            <span className="disclaimer-icon">⚠️</span>
            <div>
              <strong>Illustrative Reference Notice:</strong> Mandi benchmark prices
              displayed below are sample educational reference points to help buyers and farmers
              gauge general market conditions. They must be verified against official daily bulletins
              (e.g., Agmarknet, State APMC portals) before making real transactions. They do not
              represent guaranteed procurement prices or universal statutory minimums.
            </div>
          </div>

          <div className="price-records-header">
            <div>
              <h2>Mandi Price Reference Benchmarks</h2>
              <p>Maintain indicative wholesale market rates across key agricultural hubs</p>
            </div>
            <button
              className="btn-toggle-form"
              onClick={() => {
                setShowAddPriceForm(!showAddPriceForm);
                if (editingPriceId) {
                  setEditingPriceId(null);
                  setPriceFormData({
                    cropName: '',
                    mandiName: '',
                    location: '',
                    minPrice: '',
                    modalPrice: '',
                    maxPrice: '',
                    unit: 'kg',
                    observationDate: new Date().toISOString().split('T')[0],
                    source: '',
                  });
                }
              }}
            >
              {showAddPriceForm ? '✕ Close Form' : '+ Add Mandi Reference'}
            </button>
          </div>

          {/* Add / Edit Form */}
          {showAddPriceForm && (
            <div className="price-form-card">
              <h3>{editingPriceId ? 'Edit Mandi Reference Record' : 'Add New Mandi Price Reference'}</h3>
              <form onSubmit={handlePriceFormSubmit} className="price-form">
                <div className="form-grid-3">
                  <div className="form-field">
                    <label>Crop Name *</label>
                    <input
                      type="text"
                      placeholder="e.g. Tomato, Basmati Rice"
                      value={priceFormData.cropName}
                      onChange={(e) => setPriceFormData({ ...priceFormData, cropName: e.target.value })}
                      className={priceFormErrors.cropName ? 'input-error' : ''}
                    />
                    {priceFormErrors.cropName && (
                      <span className="field-error">{priceFormErrors.cropName}</span>
                    )}
                  </div>

                  <div className="form-field">
                    <label>Market / Mandi Name *</label>
                    <input
                      type="text"
                      placeholder="e.g. Lasalgaon APMC, Azadpur Mandi"
                      value={priceFormData.mandiName}
                      onChange={(e) => setPriceFormData({ ...priceFormData, mandiName: e.target.value })}
                      className={priceFormErrors.mandiName ? 'input-error' : ''}
                    />
                    {priceFormErrors.mandiName && (
                      <span className="field-error">{priceFormErrors.mandiName}</span>
                    )}
                  </div>

                  <div className="form-field">
                    <label>Location / State *</label>
                    <input
                      type="text"
                      placeholder="e.g. Nashik, Maharashtra"
                      value={priceFormData.location}
                      onChange={(e) => setPriceFormData({ ...priceFormData, location: e.target.value })}
                      className={priceFormErrors.location ? 'input-error' : ''}
                    />
                    {priceFormErrors.location && (
                      <span className="field-error">{priceFormErrors.location}</span>
                    )}
                  </div>
                </div>

                <div className="form-grid-4">
                  <div className="form-field">
                    <label>Min Price (₹) *</label>
                    <input
                      type="number"
                      step="any"
                      min="1"
                      placeholder="e.g. 25"
                      value={priceFormData.minPrice}
                      onChange={(e) => setPriceFormData({ ...priceFormData, minPrice: e.target.value })}
                      className={priceFormErrors.minPrice ? 'input-error' : ''}
                    />
                    {priceFormErrors.minPrice && (
                      <span className="field-error">{priceFormErrors.minPrice}</span>
                    )}
                  </div>

                  <div className="form-field">
                    <label>Modal Price (₹) *</label>
                    <input
                      type="number"
                      step="any"
                      min="1"
                      placeholder="e.g. 35"
                      value={priceFormData.modalPrice}
                      onChange={(e) => setPriceFormData({ ...priceFormData, modalPrice: e.target.value })}
                      className={priceFormErrors.modalPrice ? 'input-error' : ''}
                    />
                    {priceFormErrors.modalPrice && (
                      <span className="field-error">{priceFormErrors.modalPrice}</span>
                    )}
                  </div>

                  <div className="form-field">
                    <label>Max Price (₹) *</label>
                    <input
                      type="number"
                      step="any"
                      min="1"
                      placeholder="e.g. 45"
                      value={priceFormData.maxPrice}
                      onChange={(e) => setPriceFormData({ ...priceFormData, maxPrice: e.target.value })}
                      className={priceFormErrors.maxPrice ? 'input-error' : ''}
                    />
                    {priceFormErrors.maxPrice && (
                      <span className="field-error">{priceFormErrors.maxPrice}</span>
                    )}
                  </div>

                  <div className="form-field">
                    <label>Price Unit *</label>
                    <select
                      value={priceFormData.unit}
                      onChange={(e) => setPriceFormData({ ...priceFormData, unit: e.target.value })}
                    >
                      {cropUnits.map((u) => (
                        <option key={u} value={u}>{u}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-grid-2">
                  <div className="form-field">
                    <label>Observation Date *</label>
                    <input
                      type="date"
                      value={priceFormData.observationDate}
                      onChange={(e) => setPriceFormData({ ...priceFormData, observationDate: e.target.value })}
                      className={priceFormErrors.observationDate ? 'input-error' : ''}
                    />
                    {priceFormErrors.observationDate && (
                      <span className="field-error">{priceFormErrors.observationDate}</span>
                    )}
                  </div>

                  <div className="form-field">
                    <label>Source / Bulletin Reference *</label>
                    <input
                      type="text"
                      placeholder="e.g. Maharashtra APMC Daily Bulletin"
                      value={priceFormData.source}
                      onChange={(e) => setPriceFormData({ ...priceFormData, source: e.target.value })}
                      className={priceFormErrors.source ? 'input-error' : ''}
                    />
                    {priceFormErrors.source && (
                      <span className="field-error">{priceFormErrors.source}</span>
                    )}
                  </div>
                </div>

                <div className="form-actions-row">
                  <button type="submit" className="btn-primary-action">
                    {editingPriceId ? '✓ Save Changes' : '+ Save Reference Record'}
                  </button>
                  <button
                    type="button"
                    className="btn-secondary-action"
                    onClick={() => {
                      setShowAddPriceForm(false);
                      setEditingPriceId(null);
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Reference Prices Table */}
          <div className="admin-table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Crop</th>
                  <th>Mandi / Market</th>
                  <th>Location</th>
                  <th>Min / Modal / Max (₹)</th>
                  <th>Unit</th>
                  <th>Observation Date</th>
                  <th>Source</th>
                  <th className="actions-col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {marketPrices.map((record) => (
                  <tr key={record.id}>
                    <td>
                      <strong>{record.cropName}</strong>
                    </td>
                    <td>{record.mandiName}</td>
                    <td>{record.location}</td>
                    <td>
                      <div className="price-triple">
                        <span className="price-min" title="Minimum">₹{record.minPrice}</span>
                        <span className="price-separator">-</span>
                        <span className="price-modal" title="Modal (Standard)">₹{record.modalPrice}</span>
                        <span className="price-separator">-</span>
                        <span className="price-max" title="Maximum">₹{record.maxPrice}</span>
                      </div>
                    </td>
                    <td>/{record.unit}</td>
                    <td>{record.observationDate}</td>
                    <td>
                      <span className="source-tag">{record.source}</span>
                    </td>
                    <td>
                      <div className="row-actions-group">
                        <button
                          className="btn-action-edit"
                          onClick={() => handleStartEditPrice(record)}
                        >
                          Edit
                        </button>
                        <button
                          className="btn-action-delete"
                          onClick={() => handleDeletePrice(record)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;
