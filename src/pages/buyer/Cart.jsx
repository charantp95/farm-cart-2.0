/**
 * Cart — Buyer Cart & Checkout (UPI Manual UTR Verification + Cash on Delivery)
 *
 * - Validates delivery town & PIN within Hassan district service areas
 * - Displays Super Admin's configured UPI QR & UPI ID when enabled
 * - Requires mandatory UTR/Reference Number for UPI (status: Payment Verification Pending)
 * - Supports Cash on Delivery with separate payment collection status
 */

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useCrops } from '../../context/CropContext';
import { useAuth } from '../../context/AuthContext';
import { HASSAN_SERVICE_AREAS } from '../../data/hassanLocations';
import CropMedia from '../../components/CropMedia';
import './Cart.css';

function Cart() {
  const {
    cartItems,
    updateQuantity,
    removeFromCart,
    clearCart,
    subtotal,
    deliveryFee,
    total,
    placeOrder,
  } = useCart();
  const { upiSettings } = useCrops();
  const { currentUser, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [buyerName, setBuyerName] = useState(currentUser?.name || '');
  const [phone, setPhone] = useState(currentUser?.mobile || '');
  const [address, setAddress] = useState(currentUser?.buyerProfile?.address || '');
  const [town, setTown] = useState(
    currentUser?.buyerProfile?.village_town || HASSAN_SERVICE_AREAS[0].town
  );
  const [pinCode, setPinCode] = useState(
    currentUser?.buyerProfile?.pin_code || HASSAN_SERVICE_AREAS[0].pinCodes[0]
  );

  const upiAvailable = Boolean(
    upiSettings?.is_enabled && upiSettings?.upi_id && upiSettings?.qr_code_url
  );

  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [utrNumber, setUtrNumber] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!isAuthenticated) {
      setFormError('Please sign in as a Buyer before placing an order.');
      return;
    }

    if (!buyerName.trim() || !phone.trim() || !address.trim()) {
      setFormError('Please fill in your name, mobile number, and delivery address.');
      return;
    }

    if (!/^\d{6}$/.test(pinCode.trim())) {
      setFormError('Please enter a valid 6-digit Hassan region PIN code.');
      return;
    }

    if (paymentMethod === 'upi') {
      if (!upiAvailable) {
        setFormError('UPI is currently disabled until configured by the Super Admin.');
        return;
      }
      if (!utrNumber.trim() || utrNumber.trim().length < 6) {
        setFormError('Mandatory: Please enter your valid UPI UTR / Transaction Reference Number.');
        return;
      }
    }

    setSubmitting(true);
    try {
      await placeOrder({
        buyer: {
          name: buyerName.trim(),
          phone: phone.trim(),
          address: address.trim(),
          town,
          pinCode: pinCode.trim(),
        },
        paymentMethod,
        utrNumber: paymentMethod === 'upi' ? utrNumber.trim() : '',
      });
      navigate('/order-confirmation');
    } catch (err) {
      setFormError(err.message || 'Unable to place order.');
    } finally {
      setSubmitting(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="cart-page">
        <div className="cart-empty-state">
          <span className="cart-empty-icon">🛒</span>
          <h2>Your Cart is Empty</h2>
          <p>
            You haven&rsquo;t added any farm-fresh products yet. Explore our Hassan
            marketplace to shop fresh produce and essentials.
          </p>
          <Link to="/browse" className="btn-browse-crops">
            Shop All Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="cart-header">
        <h1>Your Shopping Cart</h1>
        <p>Confirm your Hassan delivery address and choose UPI or Cash on Delivery</p>
      </div>

      <div className="cart-layout">
        <div className="cart-items-section">
          <div className="cart-items-header">
            <span>
              <strong>{cartItems.length}</strong> {cartItems.length === 1 ? 'item' : 'items'} in cart
            </span>
            <button type="button" className="btn-clear-cart" onClick={clearCart}>
              Clear Cart
            </button>
          </div>

          <div className="cart-items-list">
            {cartItems.map((item) => {
              const itemTotal = item.price * item.quantity;
              const isAtMaxStock = item.quantity >= item.stock;

              return (
                <div key={item.id} className="cart-item-card">
                  <div className="cart-item-image">
                    <CropMedia crop={item} />
                  </div>

                  <div className="cart-item-info">
                    <div className="cart-item-top">
                      <div>
                        <h3 className="cart-item-title">{item.name}</h3>
                        <span className="cart-item-category">{item.category}</span>
                      </div>
                      <button
                        type="button"
                        className="btn-remove-item"
                        onClick={() => removeFromCart(item.id)}
                      >
                        ✕ Remove
                      </button>
                    </div>

                    <p className="cart-item-farmer">
                      👨‍🌾 {item.farmer} · {item.farmLocation}
                    </p>

                    <div className="cart-item-pricing">
                      <div className="cart-item-unit-price">
                        ₹{item.price} / {item.unit}
                      </div>

                      <div className="cart-qty-control">
                        <label className="qty-label">Qty ({item.unit}):</label>
                        <div className="stepper">
                          <button
                            type="button"
                            className="btn-stepper"
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            disabled={item.quantity <= 1}
                          >
                            −
                          </button>
                          <input
                            type="number"
                            className="stepper-input"
                            min="1"
                            max={item.stock}
                            value={item.quantity}
                            onChange={(e) => {
                              const val = parseInt(e.target.value, 10);
                              if (!isNaN(val)) updateQuantity(item.id, val);
                            }}
                          />
                          <button
                            type="button"
                            className="btn-stepper"
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            disabled={isAtMaxStock}
                          >
                            +
                          </button>
                        </div>
                      </div>

                      <div className="cart-item-subtotal">
                        <span className="subtotal-label">Subtotal:</span>
                        <span>₹{itemTotal.toLocaleString('en-IN')}</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="order-summary-card">
          <h2>Order & Payment Summary</h2>

          <div className="summary-row">
            <span>Subtotal</span>
            <span>₹{subtotal.toLocaleString('en-IN')}</span>
          </div>
          <div className="summary-row">
            <span>Hassan Local Delivery</span>
            <span className={deliveryFee === 0 ? 'free-delivery' : ''}>
              {deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}
            </span>
          </div>
          <div className="summary-divider" />
          <div className="summary-row summary-total">
            <strong>Total Amount</strong>
            <strong>₹{total.toLocaleString('en-IN')}</strong>
          </div>

          <form onSubmit={handlePlaceOrder} className="checkout-form">
            <h3>Delivery Details (Hassan Service Area)</h3>

            <input
              type="text"
              placeholder="Full Name *"
              value={buyerName}
              onChange={(e) => setBuyerName(e.target.value)}
            />
            <input
              type="tel"
              placeholder="Mobile Number *"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <select value={town} onChange={(e) => setTown(e.target.value)}>
              {HASSAN_SERVICE_AREAS.map((area) => (
                <option key={area.town} value={area.town}>
                  {area.town}, Hassan District
                </option>
              ))}
            </select>
            <input
              type="text"
              maxLength="6"
              placeholder="6-digit PIN Code *"
              value={pinCode}
              onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ''))}
            />
            <textarea
              rows="2"
              placeholder="House no, street, landmark *"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />

            <h3>Payment Method</h3>
            <div className="payment-methods-box">
              <label className="payment-radio">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="cod"
                  checked={paymentMethod === 'cod'}
                  onChange={() => setPaymentMethod('cod')}
                />
                <span>Cash on Delivery (COD)</span>
              </label>

              <label className={`payment-radio ${!upiAvailable ? 'disabled' : ''}`}>
                <input
                  type="radio"
                  name="paymentMethod"
                  value="upi"
                  checked={paymentMethod === 'upi'}
                  disabled={!upiAvailable}
                  onChange={() => setPaymentMethod('upi')}
                />
                <span>
                  UPI QR Payment {!upiAvailable && '(Unavailable — Admin setup pending)'}
                </span>
              </label>
            </div>

            {paymentMethod === 'upi' && upiAvailable && (
              <div className="upi-qr-checkout-box">
                <p className="upi-holder-text">
                  Pay <strong>₹{total.toLocaleString('en-IN')}</strong> to{' '}
                  <strong>{upiSettings.account_holder_name || 'Farm Cart'}</strong>
                </p>
                <img
                  src={upiSettings.qr_code_url}
                  alt="Farm Cart UPI QR Code"
                  className="upi-qr-preview"
                />
                <div className="upi-id-pill">UPI ID: {upiSettings.upi_id}</div>
                <input
                  type="text"
                  placeholder="Enter Mandatory 12-digit UTR / Reference No. *"
                  value={utrNumber}
                  onChange={(e) => setUtrNumber(e.target.value)}
                />
                <small className="upi-verify-note">
                  Order will be created as <strong>Payment Verification Pending</strong> until
                  Super Admin verifies your UTR transaction.
                </small>
              </div>
            )}

            {formError && <p className="checkout-error-msg">⚠️ {formError}</p>}

            {isAuthenticated ? (
              <button type="submit" className="btn-place-order" disabled={submitting}>
                {submitting
                  ? 'Placing Order...'
                  : `Place Order (₹${total.toLocaleString('en-IN')})`}
              </button>
            ) : (
              <Link to="/login" className="btn-place-order btn-place-link">
                Sign In to Place Order →
              </Link>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}

export default Cart;
