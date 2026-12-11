/**
 * MyOrders — Buyer Order History & 9-Stage Order Tracking Timeline (Phase 11)
 */

import { Link } from 'react-router-dom';
import { useCrops } from '../../context/CropContext';
import { ORDER_STATUS_TIMELINE } from '../../data/hassanLocations';
import './MyOrders.css';

function MyOrders() {
  const { buyerOrders } = useCrops();

  return (
    <div className="my-orders-page">
      <div className="my-orders-header">
        <div>
          <span className="orders-tag">📦 9-Stage Order Tracking</span>
          <h1>My Orders</h1>
          <p>View order progress, payment verification status, and delivery updates</p>
        </div>
        <Link to="/browse" className="btn-orders-browse">
          Shop All Products →
        </Link>
      </div>

      {buyerOrders.length === 0 ? (
        <div className="orders-empty-card">
          <span className="orders-empty-icon">📭</span>
          <h2>No Orders Found</h2>
          <p>
            Once you place an order through checkout, your complete tracking timeline and
            payment status will appear here.
          </p>
          <Link to="/browse" className="btn-orders-primary">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="buyer-orders-list">
          {buyerOrders.map((order) => {
            const currentIdx = ORDER_STATUS_TIMELINE.findIndex(
              (s) => s.key === order.order_status
            );
            const isCancelled = order.order_status === 'cancelled';

            return (
              <div key={order.id} className="buyer-order-card">
                <div className="buyer-order-top">
                  <div className="buyer-order-meta">
                    <strong className="buyer-order-id">{order.id}</strong>
                    <span className="buyer-order-date">
                      Placed on {new Date(order.created_at).toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="order-status-pills">
                    <span className="buyer-status-badge status-confirmed">
                      Order: {order.order_status?.replace(/_/g, ' ')}
                    </span>
                    <span className="buyer-status-badge status-dispatched">
                      Payment: {order.payment_status?.replace(/_/g, ' ')}
                    </span>
                  </div>
                </div>

                {/* 9-Stage Order Timeline */}
                {isCancelled ? (
                  <div className="order-cancelled-banner">
                    ❌ This order was cancelled.
                  </div>
                ) : (
                  <div className="order-timeline-strip">
                    {ORDER_STATUS_TIMELINE.map((step, idx) => {
                      const reached = currentIdx >= idx;
                      return (
                        <div
                          key={step.key}
                          className={`timeline-step ${reached ? 'reached' : ''}`}
                        >
                          <span className="timeline-dot">{reached ? '✓' : idx + 1}</span>
                          <span className="timeline-label">{step.label}</span>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="buyer-order-items">
                  {(order.order_items || []).map((item) => (
                    <div key={item.id} className="buyer-order-item-row">
                      <div className="buyer-item-left">
                        <div>
                          <div className="buyer-item-name">{item.product_name}</div>
                          <div className="buyer-item-farmer">
                            👨‍🌾 {item.farmer_name} · {item.quantity} {item.unit} × ₹
                            {item.unit_price}
                          </div>
                        </div>
                      </div>
                      <div className="buyer-item-right">
                        <span className="mini-status-pill status-confirmed">
                          {item.fulfillment_status?.replace(/_/g, ' ')}
                        </span>
                        <strong className="buyer-item-subtotal">
                          ₹{Number(item.total_price).toLocaleString('en-IN')}
                        </strong>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="buyer-order-footer">
                  <div className="buyer-delivery-summary">
                    <span>
                      📍 {order.delivery_address}, {order.delivery_town}{' '}
                      {order.delivery_pin_code}
                    </span>
                    <span> · Method: {order.payment_method?.toUpperCase()}</span>
                  </div>
                  <div className="buyer-order-total">
                    Total: <strong>₹{Number(order.total_amount).toLocaleString('en-IN')}</strong>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default MyOrders;
