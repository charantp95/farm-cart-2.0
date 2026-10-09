/**
 * FarmerDashboard — Professional Farmer/Vendor Management Interface
 *
 * Allows farmers to:
 *  - View overview metrics (total listings, total stock, demo orders, inventory value)
 *  - Add new crop listings with full field validation (rejects <= 0 prices & quantities)
 *  - View, search, update (price & stock), and delete active listings
 *  - Review received demo orders and update their fulfillment status
 */

import { useState } from 'react';
import { useCrops } from '../../context/CropContext';
import { categories, cropUnits } from '../../data/sampleData';
import './FarmerDashboard.css';

function FarmerDashboard() {
  const {
    crops,
    orders,
    addCrop,
    updateCrop,
    deleteCrop,
    updateOrderStatus,
    resetToSampleData,
  } = useCrops();

  // Active dashboard view tab
  const [activeTab, setActiveTab] = useState('listings'); // 'listings' | 'add' | 'orders'

  // Search & filter within the farmer's listings
  const [listingSearch, setListingSearch] = useState('');
  const [listingCategory, setListingCategory] = useState('All');

  // Inline editing state for quick price & stock updates
  const [editingCropId, setEditingCropId] = useState(null);
  const [editPrice, setEditPrice] = useState('');
  const [editStock, setEditStock] = useState('');

  // Farmer Operating Hub & Service Area Settings (Stage 6)
  const [hubSettings, setHubSettings] = useState(() => {
    try {
      const saved = localStorage.getItem('farmmarket_farmer_hub_settings');
      return saved
        ? JSON.parse(saved)
        : {
            farmName: 'Green Harvest Organic Farms',
            locality: 'Nashik, Maharashtra',
            publicHub: 'Lasalgaon Mandi Hub, Nashik',
            privateAddress: 'Plot 42, Gat 118, Ozar Shiwar, Nashik (Confidential)',
            serviceRadiusKm: 25,
            lat: 19.9975,
            lng: 73.7898,
            status: 'Active',
          };
    } catch {
      return {
        farmName: 'Green Harvest Organic Farms',
        locality: 'Nashik, Maharashtra',
        publicHub: 'Lasalgaon Mandi Hub, Nashik',
        privateAddress: 'Plot 42, Gat 118, Ozar Shiwar, Nashik (Confidential)',
        serviceRadiusKm: 25,
        lat: 19.9975,
        lng: 73.7898,
        status: 'Active',
      };
    }
  });

  // Add Crop Form State
  const [formData, setFormData] = useState({
    name: '',
    category: 'Vegetables',
    stock: '',
    unit: 'kg',
    price: '',
    farmLocation: 'Nashik, Maharashtra',
    publicHub: 'Lasalgaon Mandi Hub, Nashik',
    farmer: 'Ramesh Kumar (You)',
    description: '',
    imageUrl: '',
  });

  const [formErrors, setFormErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState('');

  const handleSaveHubSettings = (e) => {
    e.preventDefault();
    try {
      localStorage.setItem('farmmarket_farmer_hub_settings', JSON.stringify(hubSettings));
      // Update any crops belonging to Ramesh Kumar
      crops.forEach((c) => {
        if (c.farmer.includes('Ramesh Kumar')) {
          updateCrop(c.id, {
            publicHub: hubSettings.publicHub,
            serviceRadiusKm: Number(hubSettings.serviceRadiusKm),
            coordinates: { lat: Number(hubSettings.lat), lng: Number(hubSettings.lng) },
          });
        }
      });
      setSuccessMessage('✓ Farm operating hub and service area settings updated successfully!');
      setTimeout(() => setSuccessMessage(''), 4000);
    } catch {
      // Storage unavailable
    }
  };

  // ── Calculated Metrics ──
  const totalListings = crops.length;
  const totalStock = crops.reduce((sum, c) => sum + Number(c.stock || 0), 0);
  const totalOrdersCount = orders.length;
  const totalInventoryValue = crops.reduce(
    (sum, c) => sum + Number(c.price || 0) * Number(c.stock || 0),
    0
  );

  // Filtered listings for table/grid
  const displayedCrops = crops.filter((crop) => {
    const cleanSearch = listingSearch.toLowerCase().trim();
    const matchesSearch =
      crop.name.toLowerCase().includes(cleanSearch) ||
      crop.farmLocation.toLowerCase().includes(cleanSearch);
    const matchesCategory =
      listingCategory === 'All' || crop.category === listingCategory;
    return matchesSearch && matchesCategory;
  });

  // ── Form Validation & Submission ──
  const validateForm = () => {
    const errors = {};

    if (!formData.name.trim()) {
      errors.name = 'Crop name is required.';
    }

    if (!formData.category) {
      errors.category = 'Please select a category.';
    }

    const parsedStock = Number(formData.stock);
    if (!formData.stock || isNaN(parsedStock) || parsedStock <= 0) {
      errors.stock = 'Quantity must be a valid number greater than 0.';
    }

    const parsedPrice = Number(formData.price);
    if (!formData.price || isNaN(parsedPrice) || parsedPrice <= 0) {
      errors.price = 'Price must be a valid number greater than 0.';
    }

    if (!formData.farmLocation.trim()) {
      errors.farmLocation = 'Farm location is required.';
    }

    if (!formData.description.trim()) {
      errors.description = 'Please provide a short description.';
    }

    if (formData.imageUrl.trim() && !formData.imageUrl.startsWith('http')) {
      errors.imageUrl = 'Image URL must start with http:// or https:// (or leave empty).';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleAddCropSubmit = (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    // Add crop via context with location coordinates & public hub
    const added = addCrop({
      ...formData,
      publicHub: hubSettings.publicHub,
      serviceRadiusKm: Number(hubSettings.serviceRadiusKm),
      coordinates: { lat: Number(hubSettings.lat), lng: Number(hubSettings.lng) },
    });

    // Reset form and show success banner
    setFormData({
      name: '',
      category: 'Vegetables',
      stock: '',
      unit: 'kg',
      price: '',
      farmLocation: 'Nashik, Maharashtra',
      publicHub: hubSettings.publicHub,
      farmer: 'Ramesh Kumar (You)',
      description: '',
      imageUrl: '',
    });
    setFormErrors({});
    setSuccessMessage(`✓ "${added.name}" has been successfully added to the marketplace!`);

    setTimeout(() => {
      setSuccessMessage('');
    }, 4000);

    // Switch to listings tab to view the newly created crop
    setActiveTab('listings');
  };

  // ── Quick Edit Handlers ──
  const handleStartEdit = (crop) => {
    setEditingCropId(crop.id);
    setEditPrice(crop.price);
    setEditStock(crop.stock);
  };

  const handleSaveEdit = (cropId) => {
    const p = Number(editPrice);
    const s = Number(editStock);

    if (isNaN(p) || p <= 0) {
      alert('Price must be greater than 0.');
      return;
    }
    if (isNaN(s) || s < 0) {
      alert('Stock cannot be negative.');
      return;
    }

    updateCrop(cropId, { price: p, stock: s });
    setEditingCropId(null);
  };

  const handleCancelEdit = () => {
    setEditingCropId(null);
  };

  // ── Delete Handler ──
  const handleDeleteCrop = (cropId, cropName) => {
    if (window.confirm(`Are you sure you want to remove "${cropName}" from your marketplace listings?`)) {
      deleteCrop(cropId);
    }
  };

  return (
    <div className="farmer-dashboard">
      {/* ── Dashboard Header ── */}
      <div className="farmer-header">
        <div>
          <span className="farmer-badge">👨‍🌾 Farmer Portal</span>
          <h1>Farmer Dashboard</h1>
          <p>Manage your harvest, update stock, set prices, and monitor buyer orders</p>
        </div>
        <div className="header-actions">
          <button
            className="btn-reset-demo"
            onClick={() => {
              if (window.confirm('Reset all demo crop listings and orders back to default sample data?')) {
                resetToSampleData();
              }
            }}
            title="Reset to default sample data"
          >
            ↻ Reset Demo Data
          </button>
        </div>
      </div>

      {/* ── Demo Notice Banner ── */}
      <div className="farmer-notice-banner">
        ℹ️ <strong>Demonstration Interface:</strong> Listings and stock changes are
        synced across this browser session. Newly added crops will appear instantly on the
        <strong> Browse Crops</strong> page.
      </div>

      {successMessage && (
        <div className="success-banner">
          {successMessage}
        </div>
      )}

      {/* ── Metric Summary Cards ── */}
      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-icon-wrap">🌾</div>
          <div className="metric-content">
            <span className="metric-label">Active Listings</span>
            <span className="metric-value">{totalListings}</span>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon-wrap">⚖️</div>
          <div className="metric-content">
            <span className="metric-label">Total Stock Units</span>
            <span className="metric-value">{totalStock.toLocaleString('en-IN')}</span>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon-wrap">📦</div>
          <div className="metric-content">
            <span className="metric-label">Demo Orders</span>
            <span className="metric-value">{totalOrdersCount}</span>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon-wrap">💰</div>
          <div className="metric-content">
            <span className="metric-label">Inventory Valuation</span>
            <span className="metric-value">₹{totalInventoryValue.toLocaleString('en-IN')}</span>
          </div>
        </div>
      </div>

      {/* ── Tab Navigation ── */}
      <div className="dashboard-tabs">
        <button
          className={`tab-btn ${activeTab === 'listings' ? 'active' : ''}`}
          onClick={() => setActiveTab('listings')}
        >
          📋 My Crop Listings ({crops.length})
        </button>
        <button
          className={`tab-btn ${activeTab === 'add' ? 'active' : ''}`}
          onClick={() => setActiveTab('add')}
        >
          ➕ Add New Crop
        </button>
        <button
          className={`tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
          onClick={() => setActiveTab('orders')}
        >
          📦 Orders Received ({orders.length})
        </button>
        <button
          className={`tab-btn ${activeTab === 'location' ? 'active' : ''}`}
          onClick={() => setActiveTab('location')}
        >
          📍 Hub & Coverage ({hubSettings.serviceRadiusKm} km)
        </button>
      </div>

      {/* ══════════════════════════════════════════════════════════
          TAB 1: MY CROP LISTINGS
          ══════════════════════════════════════════════════════════ */}
      {activeTab === 'listings' && (
        <div className="tab-pane">
          <div className="listings-toolbar">
            <div className="search-box-compact">
              <span>🔍</span>
              <input
                type="text"
                placeholder="Search your crops or location..."
                value={listingSearch}
                onChange={(e) => setListingSearch(e.target.value)}
              />
              {listingSearch && (
                <button onClick={() => setListingSearch('')} className="clear-btn">✕</button>
              )}
            </div>

            <div className="toolbar-filters">
              <select
                value={listingCategory}
                onChange={(e) => setListingCategory(e.target.value)}
                className="select-compact"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>{c === 'All' ? 'All Categories' : c}</option>
                ))}
              </select>

              <button
                className="btn-add-shortcut"
                onClick={() => setActiveTab('add')}
              >
                + Add Crop
              </button>
            </div>
          </div>

          {displayedCrops.length > 0 ? (
            <div className="listings-table-container">
              <table className="listings-table">
                <thead>
                  <tr>
                    <th>Crop</th>
                    <th>Category</th>
                    <th>Price / Unit</th>
                    <th>Available Stock</th>
                    <th>Location</th>
                    <th className="actions-header">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {displayedCrops.map((crop) => {
                    const isEditing = editingCropId === crop.id;

                    return (
                      <tr key={crop.id}>
                        {/* Crop Name & Emoji */}
                        <td>
                          <div className="crop-cell">
                            <span className="cell-emoji">{crop.emoji}</span>
                            <div>
                              <strong className="cell-title">{crop.name}</strong>
                              <span className="cell-sub">{crop.description}</span>
                            </div>
                          </div>
                        </td>

                        {/* Category */}
                        <td>
                          <span className="category-pill">{crop.category}</span>
                        </td>

                        {/* Price (Inline editable) */}
                        <td>
                          {isEditing ? (
                            <div className="inline-edit-wrap">
                              <span>₹</span>
                              <input
                                type="number"
                                min="1"
                                className="inline-input"
                                value={editPrice}
                                onChange={(e) => setEditPrice(e.target.value)}
                              />
                              <span className="unit-label">/{crop.unit}</span>
                            </div>
                          ) : (
                            <strong className="cell-price">
                              ₹{crop.price} <span className="unit-label">/{crop.unit}</span>
                            </strong>
                          )}
                        </td>

                        {/* Stock (Inline editable) */}
                        <td>
                          {isEditing ? (
                            <div className="inline-edit-wrap">
                              <input
                                type="number"
                                min="0"
                                className="inline-input"
                                value={editStock}
                                onChange={(e) => setEditStock(e.target.value)}
                              />
                              <span className="unit-label">{crop.unit}</span>
                            </div>
                          ) : (
                            <span className={`stock-status ${crop.stock > 0 ? 'in' : 'out'}`}>
                              {crop.stock > 0 ? `${crop.stock} ${crop.unit}` : 'Out of stock'}
                            </span>
                          )}
                        </td>

                        {/* Location */}
                        <td>
                          <span className="cell-location">{crop.farmLocation}</span>
                        </td>

                        {/* Actions */}
                        <td>
                          <div className="row-actions">
                            {isEditing ? (
                              <>
                                <button
                                  className="btn-action-save"
                                  onClick={() => handleSaveEdit(crop.id)}
                                >
                                  Save ✓
                                </button>
                                <button
                                  className="btn-action-cancel"
                                  onClick={handleCancelEdit}
                                >
                                  Cancel
                                </button>
                              </>
                            ) : (
                              <>
                                <button
                                  className="btn-action-edit"
                                  onClick={() => handleStartEdit(crop)}
                                >
                                  Edit Price/Stock
                                </button>
                                <button
                                  className="btn-action-delete"
                                  onClick={() => handleDeleteCrop(crop.id, crop.name)}
                                >
                                  Delete
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-panel">
              <span className="empty-emoji">🌾</span>
              <h3>No matching crop listings found</h3>
              <p>Try clearing your filter or add a brand new crop to your inventory.</p>
              <button className="btn-add-shortcut" onClick={() => setActiveTab('add')}>
                + Add New Crop
              </button>
            </div>
          )}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════
          TAB 2: ADD NEW CROP FORM
          ══════════════════════════════════════════════════════════ */}
      {activeTab === 'add' && (
        <div className="tab-pane add-crop-pane">
          <div className="form-card">
            <div className="form-card-header">
              <h2>Add New Crop Listing</h2>
              <p>Fill out the harvest details to list your produce in the marketplace</p>
            </div>

            <form onSubmit={handleAddCropSubmit} className="add-crop-form">
              {/* Row 1: Crop Name & Category */}
              <div className="form-row">
                <div className="form-field">
                  <label htmlFor="cropName">Crop Name *</label>
                  <input
                    id="cropName"
                    type="text"
                    placeholder="e.g. Fresh Cauliflower, Organic Mango"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className={formErrors.name ? 'input-error' : ''}
                  />
                  {formErrors.name && <span className="field-error">{formErrors.name}</span>}
                </div>

                <div className="form-field">
                  <label htmlFor="cropCategory">Category *</label>
                  <select
                    id="cropCategory"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  >
                    {categories
                      .filter((c) => c !== 'All')
                      .map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              {/* Row 2: Quantity & Unit */}
              <div className="form-row">
                <div className="form-field">
                  <label htmlFor="cropStock">Available Quantity / Stock *</label>
                  <input
                    id="cropStock"
                    type="number"
                    min="1"
                    step="any"
                    placeholder="e.g. 500"
                    value={formData.stock}
                    onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                    className={formErrors.stock ? 'input-error' : ''}
                  />
                  {formErrors.stock && <span className="field-error">{formErrors.stock}</span>}
                </div>

                <div className="form-field">
                  <label htmlFor="cropUnit">Unit of Measurement *</label>
                  <select
                    id="cropUnit"
                    value={formData.unit}
                    onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                  >
                    {cropUnits.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Row 3: Price & Location */}
              <div className="form-row">
                <div className="form-field">
                  <label htmlFor="cropPrice">Price per Unit (₹ in Indian Rupees) *</label>
                  <div className="currency-input-wrap">
                    <span className="currency-prefix">₹</span>
                    <input
                      id="cropPrice"
                      type="number"
                      min="1"
                      step="any"
                      placeholder="e.g. 45"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      className={formErrors.price ? 'input-error' : ''}
                    />
                  </div>
                  {formErrors.price && <span className="field-error">{formErrors.price}</span>}
                </div>

                <div className="form-field">
                  <label htmlFor="farmLocation">Farm Location / Region *</label>
                  <input
                    id="farmLocation"
                    type="text"
                    placeholder="e.g. Nashik, Maharashtra"
                    value={formData.farmLocation}
                    onChange={(e) => setFormData({ ...formData, farmLocation: e.target.value })}
                    className={formErrors.farmLocation ? 'input-error' : ''}
                  />
                  {formErrors.farmLocation && (
                    <span className="field-error">{formErrors.farmLocation}</span>
                  )}
                </div>
              </div>

              {/* Row 4: Description */}
              <div className="form-field">
                <label htmlFor="cropDescription">Crop Description *</label>
                <textarea
                  id="cropDescription"
                  rows="3"
                  placeholder="Describe your produce (harvest date, quality, organic status, cooking use, etc.)"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className={formErrors.description ? 'input-error' : ''}
                />
                {formErrors.description && (
                  <span className="field-error">{formErrors.description}</span>
                )}
              </div>

              {/* Row 5: Optional Image URL */}
              <div className="form-field">
                <label htmlFor="cropImage">
                  Image URL <span className="optional-tag">(Optional — leaves auto-emoji if empty)</span>
                </label>
                <input
                  id="cropImage"
                  type="url"
                  placeholder="https://example.com/images/crop.jpg"
                  value={formData.imageUrl}
                  onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                  className={formErrors.imageUrl ? 'input-error' : ''}
                />
                {formErrors.imageUrl && (
                  <span className="field-error">{formErrors.imageUrl}</span>
                )}
              </div>

              <div className="form-buttons">
                <button type="submit" className="btn-submit-crop">
                  ✓ Add Crop Listing
                </button>
                <button
                  type="button"
                  className="btn-cancel-crop"
                  onClick={() => setActiveTab('listings')}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════
          TAB 3: ORDERS RECEIVED
          ══════════════════════════════════════════════════════════ */}
      {activeTab === 'orders' && (
        <div className="tab-pane">
          <div className="orders-header-wrap">
            <div>
              <h2>Incoming Buyer Orders (Demo Data)</h2>
              <p>Simulated purchase orders placed for your farm produce</p>
            </div>
            <span className="orders-count-badge">
              {orders.length} Total Orders
            </span>
          </div>

          <div className="orders-grid">
            {orders.map((ord) => (
              <div key={ord.id} className="order-farmer-card">
                <div className="order-farmer-top">
                  <div>
                    <span className="order-id-tag">{ord.id}</span>
                    <span className="order-date-text">{ord.date}</span>
                  </div>
                  <div className="order-status-selector-wrap">
                    <label>Status:</label>
                    <select
                      value={ord.status}
                      onChange={(e) => updateOrderStatus(ord.id, e.target.value)}
                      className={`status-select ${ord.status.toLowerCase()}`}
                    >
                      <option value="Confirmed">Confirmed</option>
                      <option value="Dispatched">Dispatched</option>
                      <option value="Delivered">Delivered</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>

                <div className="order-farmer-body">
                  <div className="order-produce-info">
                    <span className="order-crop-title">
                      {ord.cropName} ({ord.quantity} {ord.unit})
                    </span>
                    <span className="order-amount-pill">
                      ₹{ord.totalPrice.toLocaleString('en-IN')}
                    </span>
                  </div>

                  <div className="order-buyer-details">
                    <div>
                      <strong>Buyer:</strong> {ord.buyerName}
                    </div>
                    <div>
                      <strong>Phone:</strong> {ord.buyerPhone}
                    </div>
                    <div>
                      <strong>Delivery To:</strong> {ord.deliveryAddress}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════
          TAB 4: FARM LOCATION & OPERATING HUB SETTINGS
          ══════════════════════════════════════════════════════════ */}
      {activeTab === 'location' && (
        <div className="tab-pane">
          <div className="hub-settings-panel">
            <div className="panel-header">
              <div className="panel-title-wrap">
                <span className="hub-icon">📍</span>
                <div>
                  <h2>Farm Operating Hub & Coverage Area</h2>
                  <p>
                    Configure your public collection point and delivery radius used for buyer discovery
                  </p>
                </div>
              </div>
            </div>

            {/* Privacy Callout Banner */}
            <div className="privacy-callout-box">
              <span className="callout-icon">🔒</span>
              <div>
                <strong>Farmer Privacy Guard:</strong>
                <p>
                  To protect your home privacy, only your <strong>Public Collection Hub</strong> (e.g. APMC yard or village depot)
                  and operating radius are displayed to buyers. Your <strong>Private Farm Residence</strong> remains strictly confidential.
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveHubSettings} className="hub-form">
              {/* Row 1: Farm Name & Locality */}
              <div className="form-row">
                <div className="form-field">
                  <label htmlFor="farmName">Farm / Business Name *</label>
                  <input
                    id="farmName"
                    type="text"
                    value={hubSettings.farmName}
                    onChange={(e) => setHubSettings({ ...hubSettings, farmName: e.target.value })}
                    required
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="farmLocality">General Region / District *</label>
                  <input
                    id="farmLocality"
                    type="text"
                    value={hubSettings.locality}
                    onChange={(e) => setHubSettings({ ...hubSettings, locality: e.target.value })}
                    required
                  />
                </div>
              </div>

              {/* Row 2: Public Hub vs Private Residence */}
              <div className="form-row">
                <div className="form-field">
                  <label htmlFor="publicHub">
                    Public Collection / Pickup Hub * <span className="public-tag">(Visible to Buyers)</span>
                  </label>
                  <input
                    id="publicHub"
                    type="text"
                    placeholder="e.g. Lasalgaon Mandi Terminal Hub, Nashik"
                    value={hubSettings.publicHub}
                    onChange={(e) => setHubSettings({ ...hubSettings, publicHub: e.target.value })}
                    required
                  />
                  <span className="field-hint">
                    Where buyers or logistics drivers pick up your produce.
                  </span>
                </div>

                <div className="form-field">
                  <label htmlFor="privateAddress">
                    Private Farm Residence <span className="private-tag">(Confidential — Hidden)</span>
                  </label>
                  <input
                    id="privateAddress"
                    type="text"
                    value={hubSettings.privateAddress}
                    onChange={(e) => setHubSettings({ ...hubSettings, privateAddress: e.target.value })}
                  />
                  <span className="field-hint">
                    Kept private for your personal security.
                  </span>
                </div>
              </div>

              {/* Row 3: Service Radius & Availability Status */}
              <div className="form-row">
                <div className="form-field">
                  <label htmlFor="serviceRadius">
                    Service / Delivery Coverage Radius ({hubSettings.serviceRadiusKm} km)
                  </label>
                  <div className="radius-slider-wrap">
                    <input
                      id="serviceRadius"
                      type="range"
                      min="5"
                      max="100"
                      step="5"
                      value={hubSettings.serviceRadiusKm}
                      onChange={(e) => setHubSettings({ ...hubSettings, serviceRadiusKm: Number(e.target.value) })}
                    />
                    <span className="radius-val-badge">{hubSettings.serviceRadiusKm} km</span>
                  </div>
                  <span className="field-hint">
                    Buyers within this straight-line radius will see your produce tagged as nearby.
                  </span>
                </div>

                <div className="form-field">
                  <label htmlFor="operatingStatus">Operating Status</label>
                  <select
                    id="operatingStatus"
                    value={hubSettings.status}
                    onChange={(e) => setHubSettings({ ...hubSettings, status: e.target.value })}
                  >
                    <option value="Active">🟢 Active (Accepting Orders)</option>
                    <option value="Harvesting">🟡 Harvesting (Limited Dispatch)</option>
                    <option value="Paused">⚪ Temporarily Paused</option>
                  </select>
                </div>
              </div>

              {/* Row 4: Coordinates */}
              <div className="form-row">
                <div className="form-field">
                  <label htmlFor="coordLat">Hub Latitude (°N)</label>
                  <input
                    id="coordLat"
                    type="number"
                    step="0.0001"
                    value={hubSettings.lat}
                    onChange={(e) => setHubSettings({ ...hubSettings, lat: Number(e.target.value) })}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="coordLng">Hub Longitude (°E)</label>
                  <input
                    id="coordLng"
                    type="number"
                    step="0.0001"
                    value={hubSettings.lng}
                    onChange={(e) => setHubSettings({ ...hubSettings, lng: Number(e.target.value) })}
                  />
                </div>
              </div>

              {/* Quick Preset Buttons for Farmer Coords */}
              <div className="farmer-coord-presets">
                <span className="preset-label">Quick Set Hub Coordinates:</span>
                <button
                  type="button"
                  className="btn-coord-chip"
                  onClick={() => setHubSettings({ ...hubSettings, lat: 19.9975, lng: 73.7898, locality: 'Nashik, Maharashtra', publicHub: 'Lasalgaon Mandi Hub, Nashik' })}
                >
                  📍 Nashik APMC (19.9975, 73.7898)
                </button>
                <button
                  type="button"
                  className="btn-coord-chip"
                  onClick={() => setHubSettings({ ...hubSettings, lat: 20.1472, lng: 74.2255, locality: 'Lasalgaon, Maharashtra', publicHub: 'Lasalgaon Agri Yard, Nashik' })}
                >
                  📍 Lasalgaon Yard (20.1472, 74.2255)
                </button>
                <button
                  type="button"
                  className="btn-coord-chip"
                  onClick={() => setHubSettings({ ...hubSettings, lat: 18.5314, lng: 73.8446, locality: 'Pune, Maharashtra', publicHub: 'Pune Gultekdi Market Yard' })}
                >
                  📍 Pune Market (18.5314, 73.8446)
                </button>
              </div>

              <div className="form-buttons">
                <button type="submit" className="btn-submit-crop">
                  ✓ Save Hub & Coverage Settings
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default FarmerDashboard;
