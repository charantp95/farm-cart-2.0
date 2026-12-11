/**
 * FarmerDashboard — Production Farm Cart Farmer Portal (Phase 7 & 10)
 *
 * - Enforces Super Admin approval before farmers can publish products
 * - Multi-image upload to Supabase Storage (product-images)
 * - Farmers manage ONLY their own products, stock, and order fulfillment
 * - Displays real Earnings & Settlement History from Supabase
 */

import { useState, useEffect, useMemo } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../context/AuthContext';
import { useCrops } from '../../context/CropContext';
import { OFFICIAL_CATEGORIES, HASSAN_SERVICE_AREAS } from '../../data/hassanLocations';
import CropMedia from '../../components/CropMedia';
import DashboardCard from '../../components/DashboardCard';
import './FarmerDashboard.css';

const UNITS = ['kg', 'gram', 'liter', 'ml', 'dozen', 'bundle', 'jar', 'box', 'piece'];

function FarmerDashboard() {
  const { currentUser } = useAuth();
  const { crops, orders, addCrop, updateCrop, deleteCrop, updateOrderStatus } = useCrops();

  const [activeTab, setActiveTab] = useState('products'); // 'products' | 'add' | 'orders' | 'earnings' | 'profile'
  const [settlements, setSettlements] = useState([]);
  const [editingCropId, setEditingCropId] = useState(null);
  const [editPrice, setEditPrice] = useState('');
  const [editStock, setEditStock] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [statusBanner, setStatusBanner] = useState('');
  const [formErrors, setFormErrors] = useState({});

  const [formData, setFormData] = useState({
    name: '',
    category: OFFICIAL_CATEGORIES[0],
    description: '',
    price: '',
    unit: 'kg',
    stock: '',
    minOrderQty: '1',
    maxOrderQty: '50',
    farmLocation: currentUser?.farmerProfile?.village || HASSAN_SERVICE_AREAS[0].town,
    deliveryAvailable: true,
    isDailyEssential: false,
    storageHandlingInfo: '',
    expiryInfo: '',
    imageFiles: [],
  });

  const isAdmin = currentUser?.role === 'admin';
  const isApproved = isAdmin || currentUser?.approvalStatus === 'approved';

  // Filter strictly to this farmer's own products & orders (unless Admin)
  const myProducts = useMemo(
    () => (isAdmin ? crops : crops.filter((c) => c.farmerId === currentUser?.id)),
    [crops, currentUser, isAdmin]
  );

  const myOrders = useMemo(
    () => (isAdmin ? orders : orders.filter((o) => o.farmerId === currentUser?.id)),
    [orders, currentUser, isAdmin]
  );

  useEffect(() => {
    if (!supabase || !currentUser?.id) return;
    supabase
      .from('farmer_settlements')
      .select('*')
      .eq('farmer_id', currentUser.id)
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        if (Array.isArray(data)) setSettlements(data);
      });
  }, [currentUser]);

  const totalSales = myOrders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + Number(o.totalPrice || 0), 0);

  const completedOrdersCount = myOrders.filter((o) => o.status === 'delivered').length;
  const settledTotal = settlements
    .filter((s) => s.settlement_status === 'settled')
    .reduce((sum, s) => sum + Number(s.settlement_amount || 0), 0);
  const pendingSettlement = Math.max(0, totalSales - settledTotal);

  const validateAddForm = () => {
    const errs = {};
    if (!formData.name.trim()) errs.name = 'Product name is required.';
    if (!formData.description.trim()) errs.description = 'Description is required.';
    if (!formData.price || Number(formData.price) <= 0) errs.price = 'Price must be > 0.';
    if (formData.stock === '' || Number(formData.stock) < 0) errs.stock = 'Stock cannot be negative.';
    if (Number(formData.minOrderQty) <= 0) errs.minOrderQty = 'Min order qty must be > 0.';
    if (Number(formData.maxOrderQty) < Number(formData.minOrderQty)) {
      errs.maxOrderQty = 'Max order qty must be >= Min order qty.';
    }
    if (!formData.farmLocation.trim()) errs.farmLocation = 'Farm location is required.';
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setStatusBanner('');
    if (!isApproved) {
      setStatusBanner('error:Your farmer account requires Super Admin approval before listing products.');
      return;
    }
    if (!validateAddForm()) return;

    setSubmitting(true);
    try {
      await addCrop(formData);
      setFormData({
        name: '',
        category: OFFICIAL_CATEGORIES[0],
        description: '',
        price: '',
        unit: 'kg',
        stock: '',
        minOrderQty: '1',
        maxOrderQty: '50',
        farmLocation: currentUser?.farmerProfile?.village || HASSAN_SERVICE_AREAS[0].town,
        deliveryAvailable: true,
        isDailyEssential: false,
        storageHandlingInfo: '',
        expiryInfo: '',
        imageFiles: [],
      });
      setStatusBanner('success:Product added to Farm Cart!');
      setActiveTab('products');
    } catch (err) {
      setStatusBanner(`error:${err.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveInlineEdit = async (cropId) => {
    if (Number(editPrice) <= 0 || Number(editStock) < 0) return;
    await updateCrop(cropId, { price: Number(editPrice), stock: Number(editStock) });
    setEditingCropId(null);
  };

  return (
    <div className="farmer-dashboard">
      <div className="farmer-header">
        <div>
          <span className="farmer-badge">👨‍🌾 Farm Cart Farmer Portal</span>
          <h1>Farmer Dashboard</h1>
          <p>
            Manage your own farm products, real product photography, inventory, orders, and
            settlements
          </p>
        </div>
      </div>

      {!isApproved && (
        <div className="farmer-notice-banner">
          ⏳ <strong>Approval Pending:</strong> Your farmer account status is currently{' '}
          <strong>{currentUser?.approvalStatus || 'pending'}</strong>. You can review your
          profile now, and product publishing will unlock once the Super Admin approves your
          farm registration.
        </div>
      )}

      {statusBanner && (
        <div
          className={
            statusBanner.startsWith('error:') ? 'farmer-notice-banner' : 'success-banner'
          }
        >
          {statusBanner.replace(/^(error:|success:)/, '')}
        </div>
      )}

      <div className="metrics-grid">
        <DashboardCard icon="🌾" label="My Products" value={myProducts.length} />
        <DashboardCard icon="📦" label="Incoming Orders" value={myOrders.length} accent="amber" />
        <DashboardCard
          icon="💰"
          label="Total Sales"
          value={`₹${totalSales.toLocaleString('en-IN')}`}
        />
        <DashboardCard
          icon="🏦"
          label="Settled Payments"
          value={`₹${settledTotal.toLocaleString('en-IN')}`}
          subtext={`Pending: ₹${pendingSettlement.toLocaleString('en-IN')}`}
        />
      </div>

      <div className="dashboard-tabs">
        <button
          className={`tab-btn ${activeTab === 'products' ? 'active' : ''}`}
          onClick={() => setActiveTab('products')}
        >
          My Products ({myProducts.length})
        </button>
        <button
          className={`tab-btn ${activeTab === 'add' ? 'active' : ''}`}
          onClick={() => setActiveTab('add')}
          disabled={!isApproved}
        >
          + Add Product
        </button>
        <button
          className={`tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
          onClick={() => setActiveTab('orders')}
        >
          Orders ({myOrders.length})
        </button>
        <button
          className={`tab-btn ${activeTab === 'earnings' ? 'active' : ''}`}
          onClick={() => setActiveTab('earnings')}
        >
          Earnings & Settlements
        </button>
        <button
          className={`tab-btn ${activeTab === 'profile' ? 'active' : ''}`}
          onClick={() => setActiveTab('profile')}
        >
          My Profile
        </button>
      </div>

      {activeTab === 'products' && (
        <div className="tab-pane">
          {myProducts.length === 0 ? (
            <div className="empty-panel">
              <h3>No products listed yet</h3>
              <p>
                {isApproved
                  ? 'Add your first agricultural product with real photographs.'
                  : 'Product creation unlocks once Super Admin approves your farmer profile.'}
              </p>
              {isApproved && (
                <button className="btn-add-shortcut" onClick={() => setActiveTab('add')}>
                  + Add Product
                </button>
              )}
            </div>
          ) : (
            <div className="listings-table-container">
              <table className="listings-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {myProducts.map((crop) => {
                    const isEditing = editingCropId === crop.id;
                    return (
                      <tr key={crop.id}>
                        <td>
                          <div className="crop-cell">
                            <div className="cell-emoji" style={{ overflow: 'hidden' }}>
                              <CropMedia crop={crop} />
                            </div>
                            <div>
                              <strong>{crop.name}</strong>
                              <div className="cell-location">{crop.farmLocation}</div>
                            </div>
                          </div>
                        </td>
                        <td>{crop.category}</td>
                        <td>
                          {isEditing ? (
                            <input
                              type="number"
                              value={editPrice}
                              onChange={(e) => setEditPrice(e.target.value)}
                              className="inline-edit-input"
                            />
                          ) : (
                            `₹${crop.price}/${crop.unit}`
                          )}
                        </td>
                        <td>
                          {isEditing ? (
                            <input
                              type="number"
                              value={editStock}
                              onChange={(e) => setEditStock(e.target.value)}
                              className="inline-edit-input"
                            />
                          ) : (
                            `${crop.stock} ${crop.unit}`
                          )}
                        </td>
                        <td>
                          <button
                            type="button"
                            className="btn-action-edit"
                            onClick={() =>
                              updateCrop(crop.id, { isAvailable: !crop.isAvailable })
                            }
                          >
                            {crop.isAvailable !== false ? 'Available' : 'Unavailable'}
                          </button>
                        </td>
                        <td>
                          <div className="row-actions">
                            {isEditing ? (
                              <>
                                <button
                                  className="btn-action-save"
                                  onClick={() => handleSaveInlineEdit(crop.id)}
                                >
                                  Save
                                </button>
                                <button
                                  className="btn-action-cancel"
                                  onClick={() => setEditingCropId(null)}
                                >
                                  Cancel
                                </button>
                              </>
                            ) : (
                              <>
                                <button
                                  className="btn-action-edit"
                                  onClick={() => {
                                    setEditingCropId(crop.id);
                                    setEditPrice(crop.price);
                                    setEditStock(crop.stock);
                                  }}
                                >
                                  Edit
                                </button>
                                <button
                                  className="btn-action-delete"
                                  onClick={() => deleteCrop(crop.id)}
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
          )}
        </div>
      )}

      {activeTab === 'add' && isApproved && (
        <div className="add-crop-pane">
          <div className="form-card">
            <div className="form-card-header">
              <h2>Add New Agricultural Product</h2>
              <p>Upload genuine product photographs and set pricing & order quantities</p>
            </div>

            <form onSubmit={handleAddSubmit} className="add-crop-form">
              <div className="form-row">
                <div className="form-field">
                  <label>Product Name *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Organic Farm Tomatoes"
                  />
                  {formErrors.name && <span className="field-error">{formErrors.name}</span>}
                </div>

                <div className="form-field">
                  <label>Category *</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  >
                    {OFFICIAL_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-field">
                  <label>Price (₹) *</label>
                  <input
                    type="number"
                    min="1"
                    step="any"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  />
                  {formErrors.price && <span className="field-error">{formErrors.price}</span>}
                </div>

                <div className="form-field">
                  <label>Measurement Unit *</label>
                  <select
                    value={formData.unit}
                    onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                  >
                    {UNITS.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-field">
                  <label>Available Stock *</label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={formData.stock}
                    onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                  />
                  {formErrors.stock && <span className="field-error">{formErrors.stock}</span>}
                </div>

                <div className="form-field">
                  <label>Hassan Farm Location *</label>
                  <select
                    value={formData.farmLocation}
                    onChange={(e) => setFormData({ ...formData, farmLocation: e.target.value })}
                  >
                    {HASSAN_SERVICE_AREAS.map((area) => (
                      <option key={area.town} value={area.town}>
                        {area.town}, Hassan District
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-field">
                  <label>Minimum Order Qty</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.minOrderQty}
                    onChange={(e) => setFormData({ ...formData, minOrderQty: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Maximum Order Qty</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.maxOrderQty}
                    onChange={(e) => setFormData({ ...formData, maxOrderQty: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-field">
                <label>Product Description *</label>
                <textarea
                  rows="3"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Harvest quality, freshness, variety, and farm handling notes"
                />
                {formErrors.description && (
                  <span className="field-error">{formErrors.description}</span>
                )}
              </div>

              <div className="form-field">
                <label>Upload Real Product Photographs (Multiple allowed)</label>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) =>
                    setFormData({ ...formData, imageFiles: Array.from(e.target.files || []) })
                  }
                />
              </div>

              <div className="form-row">
                <div className="form-field">
                  <label>Storage / Handling Info (Optional, recommended for Dairy)</label>
                  <input
                    type="text"
                    value={formData.storageHandlingInfo}
                    onChange={(e) =>
                      setFormData({ ...formData, storageHandlingInfo: e.target.value })
                    }
                    placeholder="e.g. Keep chilled at 4°C"
                  />
                </div>
                <div className="form-field">
                  <label>Expiry / Shelf Life Info (Optional)</label>
                  <input
                    type="text"
                    value={formData.expiryInfo}
                    onChange={(e) => setFormData({ ...formData, expiryInfo: e.target.value })}
                    placeholder="e.g. Best within 48 hours"
                  />
                </div>
              </div>

              <div className="form-row">
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <input
                    type="checkbox"
                    checked={formData.deliveryAvailable}
                    onChange={(e) =>
                      setFormData({ ...formData, deliveryAvailable: e.target.checked })
                    }
                  />
                  Local Delivery Available
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <input
                    type="checkbox"
                    checked={formData.isDailyEssential}
                    onChange={(e) =>
                      setFormData({ ...formData, isDailyEssential: e.target.checked })
                    }
                  />
                  Mark as Daily Essential
                </label>
              </div>

              <div className="form-buttons">
                <button type="submit" className="btn-submit-crop" disabled={submitting}>
                  {submitting ? 'Uploading & Publishing...' : 'Publish Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="tab-pane">
          {myOrders.length === 0 ? (
            <div className="empty-panel">
              <h3>No orders received yet</h3>
              <p>Orders placed by buyers for your products will appear here.</p>
            </div>
          ) : (
            <div className="orders-grid">
              {myOrders.map((ord) => (
                <div key={ord.id} className="order-farmer-card">
                  <div className="order-farmer-top">
                    <div>
                      <span className="order-id-tag">{ord.parentOrderId}</span>
                      <span className="order-date-text">{ord.date}</span>
                    </div>
                    <select
                      value={ord.status}
                      onChange={(e) =>
                        updateOrderStatus(ord.id, e.target.value, ord.parentOrderId)
                      }
                      className="status-select"
                    >
                      <option value="pending">Pending</option>
                      <option value="accepted">Accepted</option>
                      <option value="processing">Processing</option>
                      <option value="packed">Packed</option>
                      <option value="out_for_delivery">Out for Delivery</option>
                      <option value="delivered">Delivered</option>
                    </select>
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
                        <strong>Buyer:</strong> {ord.buyerName} ({ord.buyerPhone})
                      </div>
                      <div>
                        <strong>Address:</strong> {ord.deliveryAddress}
                      </div>
                      <div>
                        <strong>Payment:</strong> {ord.paymentMethod?.toUpperCase()} ·{' '}
                        {ord.paymentStatus?.replace(/_/g, ' ')}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'earnings' && (
        <div className="tab-pane">
          <div className="metrics-grid">
            <DashboardCard icon="✅" label="Delivered Orders" value={completedOrdersCount} />
            <DashboardCard
              icon="⏳"
              label="Pending Settlement"
              value={`₹${pendingSettlement.toLocaleString('en-IN')}`}
              accent="amber"
            />
          </div>

          {settlements.length === 0 ? (
            <div className="empty-panel">
              <h3>No settlement payouts recorded yet</h3>
              <p>
                When the Super Admin settles verified order payouts to your farm, records will
                appear here.
              </p>
            </div>
          ) : (
            <div className="listings-table-container">
              <table className="listings-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Product Amount</th>
                    <th>Fees / Deductions</th>
                    <th>Settlement Amount</th>
                    <th>Status</th>
                    <th>Reference</th>
                  </tr>
                </thead>
                <tbody>
                  {settlements.map((s) => (
                    <tr key={s.id}>
                      <td>{s.order_id}</td>
                      <td>₹{Number(s.product_amount).toLocaleString('en-IN')}</td>
                      <td>₹{Number(s.platform_fee).toLocaleString('en-IN')}</td>
                      <td>
                        <strong>₹{Number(s.settlement_amount).toLocaleString('en-IN')}</strong>
                      </td>
                      <td>{s.settlement_status}</td>
                      <td>{s.transaction_reference || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'profile' && (
        <div className="form-card">
          <h2>Farmer Profile</h2>
          <p>
            <strong>Name:</strong> {currentUser?.name}
          </p>
          <p>
            <strong>Email:</strong> {currentUser?.email}
          </p>
          <p>
            <strong>Mobile:</strong> {currentUser?.mobile}
          </p>
          <p>
            <strong>Farm Name:</strong> {currentUser?.farmerProfile?.farm_name || '—'}
          </p>
          <p>
            <strong>Location:</strong> {currentUser?.farmerProfile?.village},{' '}
            {currentUser?.farmerProfile?.district}, {currentUser?.farmerProfile?.state}{' '}
            {currentUser?.farmerProfile?.pin_code}
          </p>
          <p>
            <strong>Verification Status:</strong>{' '}
            <strong>{currentUser?.approvalStatus || 'pending'}</strong>
          </p>
        </div>
      )}
    </div>
  );
}

export default FarmerDashboard;
