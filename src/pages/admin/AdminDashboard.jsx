/**
 * AdminDashboard — Farm Cart Super Admin Portal (13 Modules)
 *
 * Displays only live database records from Supabase (zero fake/demo entries).
 */

import { useState } from 'react';
import { useAdmin } from '../../context/AdminContext';
import { useCrops } from '../../context/CropContext';
import { ORDER_STATUS_TIMELINE } from '../../data/hassanLocations';
import DashboardCard from '../../components/DashboardCard';
import './AdminDashboard.css';

const ADMIN_TABS = [
  { id: 'buyers', label: '1. Buyers' },
  { id: 'farmers', label: '2. Farmers' },
  { id: 'products', label: '3. Products' },
  { id: 'categories', label: '4. Categories' },
  { id: 'orders', label: '5. Orders' },
  { id: 'payments', label: '6. UPI Verification' },
  { id: 'upi', label: '7. UPI Settings' },
  { id: 'cod', label: '8. COD' },
  { id: 'settlements', label: '9. Settlements' },
  { id: 'locations', label: '10. Hassan Areas' },
  { id: 'feedback', label: '11. Feedback' },
  { id: 'support', label: '12. Support' },
  { id: 'settings', label: '13. Settings' },
];

function AdminDashboard() {
  const {
    buyers,
    farmers,
    categories,
    allOrders,
    payments,
    settlements,
    feedbackList,
    supportRequests,
    websiteSettings,
    setUserAccountStatus,
    setFarmerApproval,
    verifyPayment,
    markCodCollected,
    updateOrderStatusAdmin,
    saveUpiSettings,
    recordSettlement,
    addCategory,
    toggleLocationActive,
    moderateFeedback,
    updateSupportStatus,
    saveWebsiteSettings,
  } = useAdmin();

  const { crops, upiSettings, deliveryLocations, updateCrop, deleteCrop, refreshMarketplaceData } =
    useCrops();

  const [activeTab, setActiveTab] = useState('farmers');
  const [banner, setBanner] = useState('');

  // UPI Settings Form
  const [upiId, setUpiId] = useState(upiSettings?.upi_id || '');
  const [upiHolder, setUpiHolder] = useState(upiSettings?.account_holder_name || '');
  const [upiEnabled, setUpiEnabled] = useState(Boolean(upiSettings?.is_enabled));
  const [upiQrFile, setUpiQrFile] = useState(null);

  // Category Form
  const [newCategoryName, setNewCategoryName] = useState('');

  // Settlement Form
  const [settleFarmerId, setSettleFarmerId] = useState('');
  const [settleOrderId, setSettleOrderId] = useState('');
  const [settleAmount, setSettleAmount] = useState('');
  const [settleFee, setSettleFee] = useState('0');
  const [settleRef, setSettleRef] = useState('');

  // Website Settings Form
  const [siteForm, setSiteForm] = useState(websiteSettings);

  // Metrics
  const approvedFarmersCount = farmers.filter((f) => f.profile?.approval_status === 'approved').length;
  const pendingFarmersCount = farmers.filter((f) => f.profile?.approval_status === 'pending').length;
  const activeProductsCount = crops.filter((c) => c.isAvailable !== false).length;
  const pendingOrdersCount = allOrders.filter(
    (o) => o.order_status !== 'delivered' && o.order_status !== 'cancelled'
  ).length;
  const confirmedPaymentsCount = payments.filter(
    (p) => p.status === 'verified' || p.status === 'cod_collected'
  ).length;
  const pendingVerifyCount = payments.filter((p) => p.status === 'verification_pending').length;
  const codOrdersCount = allOrders.filter((o) => o.payment_method === 'cod').length;
  const totalRevenue = allOrders
    .filter((o) => o.payment_status === 'payment_verified' || o.payment_status === 'cod_collected')
    .reduce((sum, o) => sum + Number(o.total_amount || 0), 0);
  const settledAmount = settlements
    .filter((s) => s.settlement_status === 'settled')
    .reduce((sum, s) => sum + Number(s.settlement_amount || 0), 0);

  const notify = (msg) => {
    setBanner(msg);
    setTimeout(() => setBanner(''), 4000);
  };

  const handleSaveUpi = async (e) => {
    e.preventDefault();
    await saveUpiSettings({
      upiId,
      accountHolderName: upiHolder,
      isEnabled: upiEnabled,
      qrFile: upiQrFile,
      existingQrUrl: upiSettings?.qr_code_url || '',
    });
    await refreshMarketplaceData();
    notify('UPI Settings saved to database.');
  };

  const handleRecordSettlement = async (e) => {
    e.preventDefault();
    const farmer = farmers.find((f) => f.id === settleFarmerId);
    if (!farmer || !settleOrderId || !settleAmount) return;
    const net = Math.max(0, Number(settleAmount) - Number(settleFee || 0));
    await recordSettlement({
      farmerId: farmer.id,
      farmerName: farmer.full_name,
      orderId: settleOrderId,
      productAmount: Number(settleAmount),
      platformFee: Number(settleFee || 0),
      settlementAmount: net,
      status: 'settled',
      transactionReference: settleRef,
    });
    setSettleOrderId('');
    setSettleAmount('');
    setSettleRef('');
    notify('Farmer settlement recorded.');
  };

  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <div>
          <span className="admin-badge">🛡️ Farm Cart Super Admin</span>
          <h1>Super Admin Control Center</h1>
          <p>Manage buyers, farmer approvals, products, UPI verification, settlements & Hassan areas</p>
        </div>
      </div>

      {banner && <div className="admin-success-banner">✓ {banner}</div>}

      {/* Summary Cards */}
      <div className="admin-metrics-grid">
        <DashboardCard icon="🛒" label="Total Buyers" value={buyers.length} />
        <DashboardCard
          icon="👨‍🌾"
          label="Farmers"
          value={farmers.length}
          subtext={`Approved: ${approvedFarmersCount} · Pending: ${pendingFarmersCount}`}
        />
        <DashboardCard
          icon="🌾"
          label="Products"
          value={crops.length}
          subtext={`Active: ${activeProductsCount}`}
        />
        <DashboardCard
          icon="📦"
          label="Orders"
          value={allOrders.length}
          subtext={`Pending: ${pendingOrdersCount} · COD: ${codOrdersCount}`}
        />
        <DashboardCard
          icon="💳"
          label="Payments"
          value={confirmedPaymentsCount}
          accent="amber"
          subtext={`Pending Verify: ${pendingVerifyCount}`}
        />
        <DashboardCard
          icon="💰"
          label="Verified Revenue"
          value={`₹${totalRevenue.toLocaleString('en-IN')}`}
          subtext={`Settled: ₹${settledAmount.toLocaleString('en-IN')}`}
        />
      </div>

      {/* 13 Module Tabs */}
      <div className="admin-tabs">
        {ADMIN_TABS.map((t) => (
          <button
            key={t.id}
            className={`admin-tab-btn ${activeTab === t.id ? 'active' : ''}`}
            onClick={() => setActiveTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* 1. Buyers */}
      {activeTab === 'buyers' && (
        <div className="admin-table-container">
          {buyers.length === 0 ? (
            <div style={{ padding: '24px' }}>No registered buyers in database yet.</div>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email / Mobile</th>
                  <th>Hassan Address</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {buyers.map((b) => (
                  <tr key={b.id}>
                    <td><strong>{b.full_name}</strong></td>
                    <td>{b.email}<br /><small>{b.mobile}</small></td>
                    <td>{b.profile ? `${b.profile.address}, ${b.profile.village_town} ${b.profile.pin_code}` : '—'}</td>
                    <td>{b.account_status}</td>
                    <td>
                      <button
                        className="btn-action-edit"
                        onClick={() =>
                          setUserAccountStatus(b.id, b.account_status === 'active' ? 'suspended' : 'active')
                        }
                      >
                        {b.account_status === 'active' ? 'Suspend' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* 2. Farmers */}
      {activeTab === 'farmers' && (
        <div className="admin-table-container">
          {farmers.length === 0 ? (
            <div style={{ padding: '24px' }}>No farmer registrations in database yet.</div>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Farmer / Farm</th>
                  <th>Location</th>
                  <th>Categories</th>
                  <th>Approval</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {farmers.map((f) => (
                  <tr key={f.id}>
                    <td>
                      <strong>{f.full_name}</strong>
                      <div>{f.profile?.farm_name || '—'}</div>
                      <small>{f.email} · {f.mobile}</small>
                    </td>
                    <td>{f.profile ? `${f.profile.village}, ${f.profile.district}` : '—'}</td>
                    <td>{(f.profile?.product_categories || []).join(', ') || '—'}</td>
                    <td><strong>{f.profile?.approval_status || 'pending'}</strong></td>
                    <td>
                      <div className="row-actions">
                        <button className="btn-action-save" onClick={() => setFarmerApproval(f.id, 'approved')}>
                          Approve
                        </button>
                        <button className="btn-action-delete" onClick={() => setFarmerApproval(f.id, 'rejected')}>
                          Reject
                        </button>
                        <button className="btn-action-edit" onClick={() => setFarmerApproval(f.id, 'suspended')}>
                          Suspend
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* 3. Products */}
      {activeTab === 'products' && (
        <div className="admin-table-container">
          {crops.length === 0 ? (
            <div style={{ padding: '24px' }}>No products in database yet.</div>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Farmer</th>
                  <th>Price / Stock</th>
                  <th>Approval</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {crops.map((c) => (
                  <tr key={c.id}>
                    <td><strong>{c.name}</strong><br /><small>{c.category}</small></td>
                    <td>{c.farmer}</td>
                    <td>₹{c.price}/{c.unit} · {c.stock} {c.unit}</td>
                    <td>{c.approvalStatus}</td>
                    <td>
                      <div className="row-actions">
                        <button className="btn-action-save" onClick={() => updateCrop(c.id, { approvalStatus: 'approved' })}>
                          Approve
                        </button>
                        <button className="btn-action-delete" onClick={() => deleteCrop(c.id)}>
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* 4. Categories */}
      {activeTab === 'categories' && (
        <div className="form-card">
          <h3>Marketplace Categories</h3>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
            <input
              type="text"
              placeholder="New category name"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
            />
            <button
              className="btn-action-save"
              onClick={async () => {
                await addCategory(newCategoryName);
                setNewCategoryName('');
                notify('Category added.');
              }}
            >
              Add Category
            </button>
          </div>
          <ul>
            {categories.map((cat) => (
              <li key={cat.id}>
                <strong>{cat.name}</strong> ({cat.is_active ? 'Active' : 'Hidden'})
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* 5. Orders */}
      {activeTab === 'orders' && (
        <div className="admin-table-container">
          {allOrders.length === 0 ? (
            <div style={{ padding: '24px' }}>No orders placed yet.</div>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Buyer</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Order Status</th>
                </tr>
              </thead>
              <tbody>
                {allOrders.map((o) => (
                  <tr key={o.id}>
                    <td><strong>{o.id}</strong></td>
                    <td>{o.buyer_name} ({o.delivery_town})</td>
                    <td>₹{Number(o.total_amount).toLocaleString('en-IN')}</td>
                    <td>{o.payment_method?.toUpperCase()} · {o.payment_status}</td>
                    <td>
                      <select
                        value={o.order_status}
                        onChange={(e) => updateOrderStatusAdmin(o.id, e.target.value)}
                      >
                        {ORDER_STATUS_TIMELINE.map((st) => (
                          <option key={st.key} value={st.key}>{st.label}</option>
                        ))}
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* 6. Payment Verification (UPI UTR) */}
      {activeTab === 'payments' && (
        <div className="admin-table-container">
          {payments.filter((p) => p.method === 'upi').length === 0 ? (
            <div style={{ padding: '24px' }}>No UPI UTR submissions to verify yet.</div>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Amount</th>
                  <th>UTR Reference</th>
                  <th>Status</th>
                  <th>Verify</th>
                </tr>
              </thead>
              <tbody>
                {payments
                  .filter((p) => p.method === 'upi')
                  .map((p) => (
                    <tr key={p.id}>
                      <td><strong>{p.order_id}</strong></td>
                      <td>₹{Number(p.amount).toLocaleString('en-IN')}</td>
                      <td><code>{p.utr_number || '—'}</code></td>
                      <td>{p.status}</td>
                      <td>
                        <div className="row-actions">
                          <button
                            className="btn-action-save"
                            onClick={() => verifyPayment(p.id, p.order_id, 'verified', 'UTR verified')}
                          >
                            Approve Payment
                          </button>
                          <button
                            className="btn-action-delete"
                            onClick={() => verifyPayment(p.id, p.order_id, 'rejected', 'UTR mismatch')}
                          >
                            Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* 7. UPI Configuration */}
      {activeTab === 'upi' && (
        <div className="form-card">
          <h3>Admin → Payment Settings → UPI Configuration</h3>
          <form onSubmit={handleSaveUpi} className="add-crop-form">
            <div className="form-field">
              <label>UPI ID</label>
              <input
                type="text"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                placeholder="e.g. farmcart@upi"
              />
            </div>
            <div className="form-field">
              <label>Account Holder Name</label>
              <input
                type="text"
                value={upiHolder}
                onChange={(e) => setUpiHolder(e.target.value)}
                placeholder="Account holder name"
              />
            </div>
            <div className="form-field">
              <label>Upload UPI QR Code Image</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setUpiQrFile(e.target.files?.[0] || null)}
              />
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <input
                type="checkbox"
                checked={upiEnabled}
                onChange={(e) => setUpiEnabled(e.target.checked)}
              />
              Enable UPI Checkout (requires QR Code + UPI ID)
            </label>
            <button type="submit" className="btn-submit-crop">
              Save UPI Settings
            </button>
          </form>
        </div>
      )}

      {/* 8. COD Management */}
      {activeTab === 'cod' && (
        <div className="admin-table-container">
          {payments.filter((p) => p.method === 'cod').length === 0 ? (
            <div style={{ padding: '24px' }}>No COD orders recorded yet.</div>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Amount</th>
                  <th>Collection Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {payments
                  .filter((p) => p.method === 'cod')
                  .map((p) => (
                    <tr key={p.id}>
                      <td><strong>{p.order_id}</strong></td>
                      <td>₹{Number(p.amount).toLocaleString('en-IN')}</td>
                      <td>{p.status}</td>
                      <td>
                        {p.status !== 'cod_collected' && (
                          <button
                            className="btn-action-save"
                            onClick={() => markCodCollected(p.id, p.order_id)}
                          >
                            Mark COD Collected
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* 9. Farmer Settlements */}
      {activeTab === 'settlements' && (
        <div className="form-card">
          <h3>Record Farmer Settlement</h3>
          <form onSubmit={handleRecordSettlement} className="add-crop-form" style={{ marginBottom: '20px' }}>
            <div className="form-row">
              <select value={settleFarmerId} onChange={(e) => setSettleFarmerId(e.target.value)} required>
                <option value="">Select Farmer...</option>
                {farmers.map((f) => (
                  <option key={f.id} value={f.id}>{f.full_name}</option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Order ID (e.g. FC-123456)"
                value={settleOrderId}
                onChange={(e) => setSettleOrderId(e.target.value)}
                required
              />
            </div>
            <div className="form-row">
              <input
                type="number"
                placeholder="Product Amount (₹)"
                value={settleAmount}
                onChange={(e) => setSettleAmount(e.target.value)}
                required
              />
              <input
                type="number"
                placeholder="Fees / Deductions (₹)"
                value={settleFee}
                onChange={(e) => setSettleFee(e.target.value)}
              />
              <input
                type="text"
                placeholder="Bank / UPI Transaction Reference"
                value={settleRef}
                onChange={(e) => setSettleRef(e.target.value)}
              />
            </div>
            <button type="submit" className="btn-submit-crop">Record Settlement</button>
          </form>

          {settlements.length > 0 && (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Farmer</th>
                  <th>Order ID</th>
                  <th>Net Settlement</th>
                  <th>Status</th>
                  <th>Reference</th>
                </tr>
              </thead>
              <tbody>
                {settlements.map((s) => (
                  <tr key={s.id}>
                    <td>{s.farmer_name}</td>
                    <td>{s.order_id}</td>
                    <td>₹{Number(s.settlement_amount).toLocaleString('en-IN')}</td>
                    <td>{s.settlement_status}</td>
                    <td>{s.transaction_reference || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* 10. Delivery Locations */}
      {activeTab === 'locations' && (
        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Town (Hassan District)</th>
                <th>PIN Codes</th>
                <th>Delivery Fee</th>
                <th>Status</th>
                <th>Toggle</th>
              </tr>
            </thead>
            <tbody>
              {deliveryLocations.map((loc) => (
                <tr key={loc.id}>
                  <td><strong>{loc.town_name}</strong></td>
                  <td>{(loc.pin_codes || []).join(', ')}</td>
                  <td>₹{loc.delivery_fee} (Free ≥ ₹{loc.free_delivery_above})</td>
                  <td>{loc.is_active ? 'Active' : 'Disabled'}</td>
                  <td>
                    <button
                      className="btn-action-edit"
                      onClick={() => toggleLocationActive(loc.id, !loc.is_active)}
                    >
                      {loc.is_active ? 'Disable' : 'Enable'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 11. Customer Feedback Moderation */}
      {activeTab === 'feedback' && (
        <div className="admin-table-container">
          {feedbackList.length === 0 ? (
            <div style={{ padding: '24px' }}>No customer feedback submitted yet.</div>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Rating & Feedback</th>
                  <th>Status</th>
                  <th>Moderation</th>
                </tr>
              </thead>
              <tbody>
                {feedbackList.map((fb) => (
                  <tr key={fb.id}>
                    <td><strong>{fb.customer_name}</strong></td>
                    <td>{'★'.repeat(fb.rating)} — {fb.feedback_text}</td>
                    <td>{fb.moderation_status}</td>
                    <td>
                      <div className="row-actions">
                        <button className="btn-action-save" onClick={() => moderateFeedback(fb.id, 'approved')}>
                          Approve
                        </button>
                        <button className="btn-action-delete" onClick={() => moderateFeedback(fb.id, 'hidden')}>
                          Hide
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* 12. Support Requests */}
      {activeTab === 'support' && (
        <div className="admin-table-container">
          {supportRequests.length === 0 ? (
            <div style={{ padding: '24px' }}>No support requests submitted yet.</div>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Sender</th>
                  <th>Category & Message</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {supportRequests.map((sr) => (
                  <tr key={sr.id}>
                    <td><strong>{sr.name}</strong><br /><small>{sr.email}</small></td>
                    <td><strong>{sr.issue_category}</strong>: {sr.message}</td>
                    <td>
                      <select
                        value={sr.status}
                        onChange={(e) => updateSupportStatus(sr.id, e.target.value)}
                      >
                        <option value="open">Open</option>
                        <option value="in_progress">In Progress</option>
                        <option value="resolved">Resolved</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* 13. Website Settings */}
      {activeTab === 'settings' && (
        <div className="form-card">
          <h3>Website Settings</h3>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await saveWebsiteSettings(siteForm);
              notify('Website settings saved.');
            }}
            className="add-crop-form"
          >
            <div className="form-field">
              <label>Support Email</label>
              <input
                type="email"
                value={siteForm.support_email || ''}
                onChange={(e) => setSiteForm({ ...siteForm, support_email: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Service Region</label>
              <input
                type="text"
                value={siteForm.service_region || ''}
                onChange={(e) => setSiteForm({ ...siteForm, service_region: e.target.value })}
              />
            </div>
            <button type="submit" className="btn-submit-crop">Save Settings</button>
          </form>
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;
