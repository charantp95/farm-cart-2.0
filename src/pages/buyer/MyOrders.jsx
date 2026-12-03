import { Link } from 'react-router-dom';
import { useCrops } from '../../context/CropContext';
import CropMedia from '../../components/CropMedia';
import './MyOrders.css';

function MyOrders() {
  const { buyerOrders } = useCrops();

  return (
    <div className="my-orders-page">
      <div className="my-orders-header">
        <div>
          <span className="orders-tag">📦 Order Tracking</span>
          <h1>My Orders</h1>
          <p>Track orders placed from your cart and live status updates from farmers</p>
        </div>
        <Link to="/browse" className="btn-orders-browse">
          Browse More Crops →
        </Link>
      </div>

      {buyerOrders.length === 0 ? (
        <div className="orders-empty-card">
          <span className="orders-empty-icon">📭</span>
          <h2>No Orders Placed Yet</h2>
          <p>
            Once you add crops to your cart and place an order, it will appear here
            and immediately deduct stock for farmers to fulfill.
          </p>
          <Link to="/browse" className="btn-orders-primary">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="buyer-orders-list">
          {buyerOrders.map((order) => (
            <div key={order.orderId} className="buyer-order-card">
              <div className="buyer-order-top">
                <div className="buyer-order-meta">
                  <strong className="buyer-order-id">{order.orderId}</strong>
                  <span className="buyer-order-date">Placed on {order.date}</span>
                </div>
                <span
                  className={`buyer-status-badge status-${(order.status || 'confirmed').toLowerCase()}`}
                >
                  {order.status || 'Confirmed'}
                </span>
              </div>

              <div className="buyer-order-items">
                {order.items.map((item) => {
                  const childStatus = order.farmerOrders?.find(
                    (fo) => fo.cropId === item.id
                  )?.status;

                  return (
                    <div key={`${order.orderId}-${item.id}`} className="buyer-order-item-row">
                      <div className="buyer-item-left">
                        <div className="buyer-item-thumb">
                          <CropMedia crop={item} emojiClassName="buyer-item-emoji" />
                        </div>
                        <div>
                          <div className="buyer-item-name">{item.name}</div>
                          <div className="buyer-item-farmer">
                            👨‍🌾 {item.farmer} · {item.quantity} {item.unit} × ₹{item.price}
                          </div>
                        </div>
                      </div>
                      <div className="buyer-item-right">
                        {childStatus && (
                          <span
                            className={`mini-status-pill status-${childStatus.toLowerCase()}`}
                          >
                            {childStatus}
                          </span>
                        )}
                        <strong className="buyer-item-subtotal">
                          ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                        </strong>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="buyer-order-footer">
                <div className="buyer-delivery-summary">
                  <span>📍 {order.buyer?.address}</span>
                  <span> · {order.buyer?.paymentMethod}</span>
                </div>
                <div className="buyer-order-total">
                  Total Paid: <strong>₹{order.total.toLocaleString('en-IN')}</strong>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MyOrders;
