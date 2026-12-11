/**
 * OrderConfirmation — Real Order Receipt & Payment Verification Status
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
          <p>No order has been placed in this session yet.</p>
          <Link to="/browse" className="btn-confirm-action">
            Shop Products →
          </Link>
        </div>
      </div>
    );
  }

  const isUpi = lastOrder.paymentMethod === 'upi';

  return (
    <div className="confirmation-page">
      <div className="confirmation-card">
        <div className="confirmation-header">
          <span className="success-badge">✓</span>
          <h1>Order Submitted</h1>
          <p className="order-id">
            Order ID: <strong>{lastOrder.orderId}</strong>
          </p>
          <span className="order-timestamp">Placed on {lastOrder.date}</span>
        </div>

        <div className="demo-confirmation-disclaimer">
          <span className="disclaimer-icon">ℹ️</span>
          <div>
            {isUpi ? (
              <>
                <strong>Payment Verification Pending:</strong> Your UTR reference (
                <code>{lastOrder.utrNumber}</code>) has been recorded. Your order will
                proceed to farmer processing once the Super Admin verifies the UPI payment.
              </>
            ) : (
              <>
                <strong>Cash on Delivery Selected:</strong> Payment will be collected upon
                delivery in {lastOrder.buyer?.town}. Order and payment collection statuses
                are tracked separately.
              </>
            )}
          </div>
        </div>

        <div className="order-info-grid">
          <div className="order-info-block">
            <h3>Delivery Details</h3>
            <p className="buyer-name">{lastOrder.buyer?.name}</p>
            <p className="buyer-phone">📞 {lastOrder.buyer?.phone}</p>
            <p className="buyer-address">
              📍 {lastOrder.buyer?.address}, {lastOrder.buyer?.town}{' '}
              {lastOrder.buyer?.pinCode}
            </p>
          </div>

          <div className="order-info-block">
            <h3>Payment Summary</h3>
            <p className="payment-method">
              Method: <strong>{isUpi ? 'UPI Manual Verification' : 'Cash on Delivery'}</strong>
            </p>
            <p className="payment-status">
              Payment Status:{' '}
              <strong>
                {isUpi ? 'Payment Verification Pending' : 'COD Pending Collection'}
              </strong>
            </p>
            <p className="grand-total-highlight">
              Total Amount: <span>₹{lastOrder.total.toLocaleString('en-IN')}</span>
            </p>
          </div>
        </div>

        <div className="order-items-breakdown">
          <h3>Items Ordered ({lastOrder.items?.length || 0})</h3>
          <div className="order-items-table">
            {(lastOrder.items || []).map((item) => (
              <div key={item.id} className="order-item-row">
                <div className="order-item-main">
                  <div className="order-item-thumb">
                    <CropMedia crop={item} />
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
        </div>

        <div className="confirmation-actions">
          <Link to="/orders" className="btn-confirm-action btn-primary-action">
            Track Order Timeline
          </Link>
          <Link to="/browse" className="btn-confirm-action btn-secondary-action">
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}

export default OrderConfirmation;
