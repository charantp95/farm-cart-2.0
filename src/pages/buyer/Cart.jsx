/**
 * Cart — Buyer Cart Page
 *
 * Allows buyers to:
 *  - Review items added to the cart
 *  - Adjust quantities (bounded between 1 and available stock)
 *  - Remove individual items or clear the entire cart
 *  - View subtotals, delivery charge calculation, and grand total in ₹
 *  - Fill in demo buyer delivery details and place a simulated demo order
 */

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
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
    placeDemoOrder,
  } = useCart();

  const navigate = useNavigate();

  // Buyer demo checkout form state
  const [buyerName, setBuyerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [formError, setFormError] = useState('');

  // Handle placing a demo order
  const handlePlaceOrder = (e) => {
    e.preventDefault();

    if (!buyerName.trim() || !phone.trim() || !address.trim()) {
      setFormError('Please fill in your name, contact phone, and delivery address.');
      return;
    }

    setFormError('');

    // Place demo order, deduct stock, and record in Farmer + Buyer orders
    const result = placeDemoOrder({
      name: buyerName.trim(),
      phone: phone.trim(),
      address: address.trim(),
      paymentMethod:
        paymentMethod === 'cod' ? 'Cash on Delivery (Demo)' : 'Demo UPI / Online',
    });

    if (result?.error) {
      setFormError(result.error);
      return;
    }

    // Navigate to confirmation page
    navigate('/order-confirmation');
  };

  // If cart is empty, show empty state
  if (cartItems.length === 0) {
    return (
      <div className="cart-page">
        <div className="cart-empty-state">
          <span className="cart-empty-icon">🛒</span>
          <h2>Your Cart is Empty</h2>
          <p>
            You haven't added any fresh crops to your cart yet. Explore our
            farmer marketplace to discover quality produce!
          </p>
          <Link to="/browse" className="btn-browse-crops">
            Browse Fresh Crops
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="cart-header">
        <h1>Your Shopping Cart</h1>
        <p>Review your selected produce and proceed to place your demo order</p>
      </div>

      <div className="cart-layout">
        {/* ── Left Column: Items List ── */}
        <div className="cart-items-section">
          <div className="cart-items-header">
            <span>
              <strong>{cartItems.length}</strong> {cartItems.length === 1 ? 'item' : 'items'} in cart
            </span>
            <button className="btn-clear-cart" onClick={clearCart}>
              Clear Entire Cart
            </button>
          </div>

          <div className="cart-items-list">
            {cartItems.map((item) => {
              const itemTotal = item.price * item.quantity;
              const isAtMaxStock = item.quantity >= item.stock;

              return (
                <div key={item.id} className="cart-item-card">
                  <div className="cart-item-image">
                    <CropMedia crop={item} emojiClassName="cart-item-emoji" />
                  </div>

                  <div className="cart-item-info">
                    <div className="cart-item-top">
                      <div>
                        <h3 className="cart-item-title">{item.name}</h3>
                        <span className="cart-item-category">{item.category}</span>
                      </div>
                      <button
                        className="btn-remove-item"
                        onClick={() => removeFromCart(item.id)}
                        title="Remove item"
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

                      {/* Quantity stepper */}
                      <div className="cart-qty-control">
                        <label className="qty-label">Qty ({item.unit}):</label>
                        <div className="stepper">
                          <button
                            type="button"
                            className="btn-stepper"
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            disabled={item.quantity <= 1}
                            aria-label="Decrease quantity"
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
                            aria-label="Increase quantity"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      <div className="cart-item-subtotal">
                        <span className="subtotal-label">Subtotal:</span>
                        <span className="subtotal-amount">₹{itemTotal.toLocaleString('en-IN')}</span>
                      </div>
                    </div>

                    {isAtMaxStock && (
                      <p className="stock-warning">
                        ⚠️ Maximum available stock reached ({item.stock} {item.unit})
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="cart-actions-bottom">
            <Link to="/browse" className="btn-continue-shopping">
              ← Continue Shopping
            </Link>
          </div>
        </div>

        {/* ── Right Column: Order Summary & Checkout ── */}
        <div className="cart-summary-section">
          <div className="order-summary-card">
            <h2>Order Summary</h2>

            <div className="summary-row">
              <span>Items Subtotal</span>
              <span>₹{subtotal.toLocaleString('en-IN')}</span>
            </div>

            <div className="summary-row">
              <span>Delivery Fee</span>
              <span>
                {deliveryFee === 0 ? (
                  <strong className="free-delivery">FREE</strong>
                ) : (
                  `₹${deliveryFee}`
                )}
              </span>
            </div>

            {subtotal < 500 && (
              <p className="delivery-tip">
                💡 Add ₹{(500 - subtotal).toLocaleString('en-IN')} more to unlock free delivery!
              </p>
            )}

            <div className="summary-divider" />

            <div className="summary-total-row">
              <span>Total Amount</span>
              <span className="summary-total-price">₹{total.toLocaleString('en-IN')}</span>
            </div>

            {/* ── Demo Checkout Form ── */}
            <form onSubmit={handlePlaceOrder} className="checkout-form">
              <h3>Delivery Details (Demo)</h3>

              {formError && <div className="form-error-banner">{formError}</div>}

              <div className="form-group">
                <label htmlFor="buyerName">Your Full Name</label>
                <input
                  id="buyerName"
                  type="text"
                  placeholder="e.g. Priya Sharma"
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label htmlFor="phone">Contact Phone Number</label>
                <input
                  id="phone"
                  type="tel"
                  placeholder="e.g. +91 98765 43210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label htmlFor="address">Delivery Address</label>
                <textarea
                  id="address"
                  rows="3"
                  placeholder="e.g. Flat 402, Green Meadows, MG Road, Pune"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label>Payment Method (Simulated)</label>
                <div className="payment-options">
                  <label className="radio-label">
                    <input
                      type="radio"
                      name="payment"
                      value="cod"
                      checked={paymentMethod === 'cod'}
                      onChange={() => setPaymentMethod('cod')}
                    />
                    <span>Cash on Delivery (Demo)</span>
                  </label>
                  <label className="radio-label">
                    <input
                      type="radio"
                      name="payment"
                      value="upi"
                      checked={paymentMethod === 'upi'}
                      onChange={() => setPaymentMethod('upi')}
                    />
                    <span>Demo UPI / Net Banking</span>
                  </label>
                </div>
              </div>

              <div className="demo-notice-box">
                ℹ️ <strong>Demo Order Notice:</strong> This is an educational demonstration.
                No real payments are collected, and no database records are touched.
              </div>

              <button type="submit" className="btn-place-order">
                Place Demo Order (₹{total.toLocaleString('en-IN')})
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Cart;
