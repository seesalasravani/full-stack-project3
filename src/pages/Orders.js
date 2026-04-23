// ============================================================
//  pages/Orders.js - Order History Page
// ============================================================

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { FiPackage, FiTruck, FiCheckCircle } from 'react-icons/fi';

const API_URL = process.env.REACT_APP_API_URL || '';

function Orders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, [user.uid]);

  async function fetchOrders() {
    try {
      const res = await axios.get(`${API_URL}/api/orders/${user.uid}`);
      setOrders(res.data.orders);
    } catch (err) {
      console.error('Error fetching orders:', err);
    } finally {
      setLoading(false);
    }
  }

  // Status icon mapping
  function StatusIcon({ status }) {
    if (status === 'Delivered') return <FiCheckCircle color="var(--success)" />;
    if (status === 'Shipped') return <FiTruck color="#1565c0" />;
    return <FiPackage color="var(--warning)" />;
  }

  if (loading) return <div className="spinner-wrap"><div className="ecom-spinner"></div></div>;

  return (
    <div className="orders-page">
      <div className="page-container">
        {/* Header */}
        <div style={{ background: 'white', borderRadius: 'var(--radius)', boxShadow: 'var(--card-shadow)', padding: '16px 20px', marginBottom: 16 }}>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: 700, margin: 0 }}>
            📦 My Orders
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: 4, marginBottom: 0 }}>
            {orders.length === 0 ? 'No orders yet.' : `${orders.length} order${orders.length !== 1 ? 's' : ''} placed`}
          </p>
        </div>

        {/* Empty State */}
        {orders.length === 0 ? (
          <div className="empty-state">
            <span className="empty-state-icon">📦</span>
            <h4>No orders yet!</h4>
            <p>You haven't placed any orders. Start shopping to see your order history here.</p>
            <Link to="/products" className="btn-shop-now">Shop Now</Link>
          </div>
        ) : (
          /* Order List */
          orders.map(order => (
            <div key={order.id} className="order-card">
              {/* Order Header */}
              <div className="order-card-header">
                <div>
                  <div className="order-id">Order #{order.orderId}</div>
                  <div className="order-date">
                    Placed on {new Date(order.placedAt).toLocaleDateString('en-IN', {
                      day: 'numeric', month: 'long', year: 'numeric',
                    })}
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                  <span className={`order-status-badge ${
                    order.status === 'Delivered' ? 'status-delivered' :
                    order.status === 'Shipped' ? 'status-shipped' : 'status-confirmed'
                  }`}>
                    <StatusIcon status={order.status} /> {order.status}
                  </span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                    via {order.paymentMethod}
                  </span>
                </div>
              </div>

              {/* Order Items */}
              <div className="order-card-body">
                {order.items.map((item, i) => (
                  <div key={i} className="order-item-row">
                    <img
                      src={item.thumbnail}
                      alt={item.title}
                      className="order-item-img"
                      onError={e => { e.target.src = 'https://via.placeholder.com/60'; }}
                    />
                    <div className="order-item-info">
                      <h6>{item.title}</h6>
                      <span>
                        Qty: {item.quantity} · ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                        {item.brand && ` · ${item.brand}`}
                      </span>
                    </div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)', textAlign: 'right', flexShrink: 0 }}>
                      ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                    </div>
                  </div>
                ))}
              </div>

              {/* Order Footer */}
              <div className="order-card-footer">
                <div>
                  <div className="order-total">
                    Total: ₹{order.total.toLocaleString('en-IN')}
                  </div>
                  {order.estimatedDelivery && order.status !== 'Delivered' && (
                    <div className="order-delivery">
                      Est. Delivery: {order.estimatedDelivery}
                    </div>
                  )}
                  {order.status === 'Delivered' && (
                    <div style={{ color: 'var(--success)', fontSize: '0.78rem', fontWeight: 600 }}>
                      ✅ Delivered
                    </div>
                  )}
                  {/* Delivery address */}
                  {order.address && (
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                      📍 {order.address.addressLine}, {order.address.city}, {order.address.state} - {order.address.pincode}
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <Link to="/products"
                    style={{ padding: '7px 14px', border: '1.5px solid var(--border)', borderRadius: 4, color: 'var(--primary)', fontWeight: 600, fontSize: '0.8rem', textDecoration: 'none' }}>
                    Buy Again
                  </Link>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default Orders;
