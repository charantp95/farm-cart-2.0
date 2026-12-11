/**
 * MilkSubscription — Farm Cart Dairy & Milk Subscription Portal (Phase 12)
 *
 * Supports Cow Milk, Buffalo Milk, A2 Milk & approved dairy products with
 * Daily / Alternate Day / Weekly schedules, Pause / Resume / Cancel controls,
 * and mandatory dairy storage/handling/expiry information.
 */

import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../context/AuthContext';
import { HASSAN_SERVICE_AREAS } from '../../data/hassanLocations';
import GlassCard from '../../components/GlassCard';
import './MilkSubscription.css';

const DAIRY_OPTIONS = [
  { name: 'Fresh Cow Milk', unit: 'L', handling: 'Pasteurized / farm-chilled at 4°C; consume within 24–48 hours.' },
  { name: 'Fresh Buffalo Milk', unit: 'L', handling: 'Rich full-cream milk; refrigerate immediately at 4°C.' },
  { name: 'A2 Desi Cow Milk', unit: 'L', handling: 'Glass-bottled A2 milk; boil before use and keep chilled.' },
  { name: 'Fresh Curd / Dairy Pack', unit: 'L', handling: 'Keep refrigerated between 2°C–5°C; consume before printed expiry.' },
];

function MilkSubscription() {
  const { currentUser, isAuthenticated } = useAuth();
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(false);

  const [productName, setProductName] = useState(DAIRY_OPTIONS[0].name);
  const [quantityLiters, setQuantityLiters] = useState('1');
  const [frequency, setFrequency] = useState('daily');
  const [startDate, setStartDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState('');
  const [deliveryTown, setDeliveryTown] = useState(HASSAN_SERVICE_AREAS[0].town);
  const [deliveryAddress, setDeliveryAddress] = useState(
    currentUser?.buyerProfile?.address || ''
  );
  const [feedbackMsg, setFeedbackMsg] = useState('');

  const selectedDairyInfo =
    DAIRY_OPTIONS.find((d) => d.name === productName) || DAIRY_OPTIONS[0];

  const loadSubscriptions = useCallback(async () => {
    if (!supabase || !currentUser?.id) return;
    setLoading(true);
    const { data } = await supabase
      .from('milk_subscriptions')
      .select('*')
      .eq('buyer_id', currentUser.id)
      .order('created_at', { ascending: false });
    if (Array.isArray(data)) setSubscriptions(data);
    setLoading(false);
  }, [currentUser]);

  useEffect(() => {
    if (!supabase || !currentUser?.id) return;
    const timer = setTimeout(() => {
      loadSubscriptions();
    }, 0);
    return () => clearTimeout(timer);
  }, [currentUser, loadSubscriptions]);

  const handleCreateSubscription = async (e) => {
    e.preventDefault();
    setFeedbackMsg('');

    if (!isAuthenticated || !currentUser?.id) {
      setFeedbackMsg('error:Please sign in as a Buyer to start a milk subscription.');
      return;
    }

    const qty = Number(quantityLiters);
    if (!qty || qty <= 0) {
      setFeedbackMsg('error:Quantity in liters must be greater than 0.');
      return;
    }

    if (!deliveryAddress.trim()) {
      setFeedbackMsg('error:Please enter your Hassan delivery address.');
      return;
    }

    if (!supabase) {
      setFeedbackMsg('error:Connect Supabase in .env to save milk subscriptions.');
      return;
    }

    const { error } = await supabase.from('milk_subscriptions').insert({
      buyer_id: currentUser.id,
      product_name: productName,
      quantity_liters: qty,
      frequency,
      start_date: startDate,
      end_date: endDate || null,
      delivery_address: deliveryAddress.trim(),
      delivery_town: deliveryTown,
      status: 'active',
    });

    if (error) {
      setFeedbackMsg(`error:${error.message}`);
      return;
    }

    setFeedbackMsg('success:Milk subscription schedule saved! Automated billing remains disabled until scheduled backend workflows are enabled.');
    loadSubscriptions();
  };

  const handleStatusChange = async (subId, nextStatus) => {
    if (!supabase) return;
    const { error } = await supabase
      .from('milk_subscriptions')
      .update({ status: nextStatus, updated_at: new Date().toISOString() })
      .eq('id', subId);

    if (!error) {
      setSubscriptions((prev) =>
        prev.map((s) => (s.id === subId ? { ...s, status: nextStatus } : s))
      );
    }
  };

  return (
    <div className="milk-sub-page">
      <div className="milk-sub-header">
        <span className="milk-tag">🥛 Farm Cart Dairy Plans</span>
        <h1>Milk & Dairy Subscriptions</h1>
        <p>
          Schedule fresh Cow Milk, Buffalo Milk, or A2 Milk deliveries across Hassan &
          nearby supported towns.
        </p>
      </div>

      <div className="milk-notice-banner">
        ℹ️ <strong>Storage & Schedule Notice:</strong> Automated recurring billing and
        dispatch will activate once scheduled backend workflows are enabled. Keep all
        fresh dairy refrigerated at 4°C.
      </div>

      <div className="milk-sub-layout">
        <GlassCard className="milk-form-card" variant="strong">
          <h2>Create Milk Plan</h2>
          <form onSubmit={handleCreateSubscription} className="milk-form">
            <div className="milk-field">
              <label htmlFor="dairyProduct">Dairy Product</label>
              <select
                id="dairyProduct"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
              >
                {DAIRY_OPTIONS.map((opt) => (
                  <option key={opt.name} value={opt.name}>
                    {opt.name}
                  </option>
                ))}
              </select>
              <span className="dairy-handling-note">
                🧊 {selectedDairyInfo.handling}
              </span>
            </div>

            <div className="milk-row-2">
              <div className="milk-field">
                <label htmlFor="qtyLiters">Quantity (Liters)</label>
                <input
                  id="qtyLiters"
                  type="number"
                  step="0.5"
                  min="0.5"
                  value={quantityLiters}
                  onChange={(e) => setQuantityLiters(e.target.value)}
                />
              </div>

              <div className="milk-field">
                <label htmlFor="milkFreq">Delivery Frequency</label>
                <select
                  id="milkFreq"
                  value={frequency}
                  onChange={(e) => setFrequency(e.target.value)}
                >
                  <option value="daily">Daily</option>
                  <option value="alternate_day">Alternate Day</option>
                  <option value="weekly">Weekly</option>
                </select>
              </div>
            </div>

            <div className="milk-row-2">
              <div className="milk-field">
                <label htmlFor="startDate">Start Date</label>
                <input
                  id="startDate"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  required
                />
              </div>

              <div className="milk-field">
                <label htmlFor="endDate">End Date (Optional)</label>
                <input
                  id="endDate"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
            </div>

            <div className="milk-field">
              <label htmlFor="milkTown">Hassan Service Town</label>
              <select
                id="milkTown"
                value={deliveryTown}
                onChange={(e) => setDeliveryTown(e.target.value)}
              >
                {HASSAN_SERVICE_AREAS.map((area) => (
                  <option key={area.town} value={area.town}>
                    {area.town} (PIN {area.pinCodes.join(', ')})
                  </option>
                ))}
              </select>
            </div>

            <div className="milk-field">
              <label htmlFor="milkAddress">Delivery Address *</label>
              <textarea
                id="milkAddress"
                rows="2"
                placeholder="House no, street, landmark"
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
              />
            </div>

            {feedbackMsg && (
              <p className={`milk-feedback ${feedbackMsg.startsWith('error:') ? 'err' : 'ok'}`}>
                {feedbackMsg.replace(/^(error:|success:)/, '')}
              </p>
            )}

            {isAuthenticated ? (
              <button type="submit" className="btn-milk-submit">
                Save Subscription Plan
              </button>
            ) : (
              <Link to="/login" className="btn-milk-submit btn-milk-link">
                Sign In to Subscribe →
              </Link>
            )}
          </form>
        </GlassCard>

        <GlassCard className="milk-list-card">
          <h2>My Milk Subscriptions</h2>
          {loading ? (
            <p className="milk-muted">Loading subscriptions...</p>
          ) : subscriptions.length === 0 ? (
            <p className="milk-muted">
              No active milk subscriptions yet. Create a schedule on the left to get started.
            </p>
          ) : (
            <div className="milk-sub-items">
              {subscriptions.map((sub) => (
                <div key={sub.id} className="milk-sub-item">
                  <div className="milk-sub-top">
                    <div>
                      <strong>{sub.product_name}</strong>
                      <span>
                        {sub.quantity_liters} L · {sub.frequency.replace('_', ' ')}
                      </span>
                    </div>
                    <span className={`milk-status status-${sub.status}`}>
                      {sub.status}
                    </span>
                  </div>
                  <p className="milk-sub-addr">
                    📍 {sub.delivery_address}, {sub.delivery_town} · Starts {sub.start_date}
                  </p>
                  {sub.status !== 'cancelled' && (
                    <div className="milk-sub-actions">
                      {sub.status === 'active' ? (
                        <button
                          type="button"
                          onClick={() => handleStatusChange(sub.id, 'paused')}
                        >
                          Pause
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleStatusChange(sub.id, 'active')}
                        >
                          Resume
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn-cancel-sub"
                        onClick={() => handleStatusChange(sub.id, 'cancelled')}
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </GlassCard>
      </div>
    </div>
  );
}

export default MilkSubscription;
