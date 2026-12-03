/**
 * OrderConfirmation — Demo Order Confirmation Screen
 *
 * Displays summary details of the simulated order placed by the buyer:
 *  - Generated Order ID
 *  - Delivery details and timestamp
 *  - Item breakdown and total paid in ₹
 *  - Clear disclaimer that this is a simulated order with no real transactions
 */

import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import CropMedia from '../../components/CropMedia';
import './OrderConfirmation.css';

function OrderConfirmation() {
  const { lastOrder } = useCart();

  if (!lastOrder) {
    return (
      <div className="confirmation-page">
        <div className="confirmation-card no-order">
          <span className="confirmation-icon">📦</span>
          <h2>No Recent Order Found</h2>
          <p>
            It looks like no demo orders have been placed in this session yet.
          </p>
          <Link to="/browse" className="btn-confirm-action">
            Browse Crops & Add to Cart
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="confirmation-page">
      <div className="confirmation-card">
        {/* Success header */}
        <div className="confirmation-header">
          <span className="success-badge">✓</span>
          <h1>Demo Order Placed!</h1>
          <p className="order-id">Order ID: <strong>{lastOrder.orderId}</strong></p>
          <span className="order-timestamp">Placed on {lastOrder.date}</span>
        </div>

        {/* Explicit Demo Disclaimer */}
        <div className="demo-confirmation-disclaimer">
          <span className="disclaimer-icon">⚠️</span>
          <div>
            <strong>Educational Project Simulation:</strong> This order was placed
            in demo mode for presentation purposes. No money was charged, and no
            physical goods will be dispatched.
          </div>
        </div>

        {/* Order Details Grid */}
        <div className="order-info-grid">
          <div className="order-info-block">
            <h3>Delivery Details</h3>
            <p className="buyer-name">{lastOrder.buyer.name}</p>
            <p className="buyer-phone">📞 {lastOrder.buyer.phone}</p>
            <p className="buyer-address">📍 {lastOrder.buyer.address}</p>
          </div>

          <div className="order-info-block">
            <h3>Payment Summary</h3>
            <p className="payment-method">
              Method: <strong>{lastOrder.buyer.paymentMethod}</strong>
            </p>
            <p className="payment-status">Status: <strong>Simulated (Demo)</strong></p>
            <p className="grand-total-highlight">
              Total Amount: <span>₹{lastOrder.total.toLocaleString('en-IN')}</span>
            </p>
          </div>
        </div>

        {/* Items Table */}
        <div className="order-items-breakdown">
          <h3>Items Ordered ({lastOrder.items.length})</h3>
          <div className="order-items-table">
            {lastOrder.items.map((item) => (
              <div key={item.id} className="order-item-row">
                <div className="order-item-main">
                  <div className="order-item-thumb">
                    <CropMedia crop={item} emojiClassName="order-item-emoji" />
                  </div>
                  <div>
                    <div className="order-item-title">{item.name}</div>
                    <div className="order-item-farmer">
                      👨‍🌾 {item.farmer} · {item.farmLocation}
                    </div>
                  </div>
                </div>

                <div className="order-item-qty">
                  {item.quantity} {item.unit} × ₹{item.price}
                </div>

                <div className="order-item-total">
                  ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                </div>
              </div>
            ))}
          </div>

          <div className="order-pricing-summary">
            <div className="price-row">
              <span>Subtotal:</span>
              <span>₹{lastOrder.subtotal.toLocaleString('en-IN')}</span>
            </div>
            <div className="price-row">
              <span>Delivery Fee:</span>
              <span>
                {lastOrder.deliveryFee === 0 ? 'FREE' : `₹${lastOrder.deliveryFee}`}
              </span>
            </div>
            <div className="price-row grand-total">
              <span>Grand Total:</span>
              <span>₹{lastOrder.total.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>

        {/* Navigation CTAs */}
        <div className="confirmation-actions">
          <Link to="/orders" className="btn-confirm-action btn-primary-action">
            Track My Orders
          </Link>
          <Link to="/browse" className="btn-confirm-action btn-secondary-action">
            Browse More Crops
          </Link>
          <Link to="/" className="btn-confirm-action btn-secondary-action">
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}

export default OrderConfirmation;
