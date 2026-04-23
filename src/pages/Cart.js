// ============================================================
//  pages/Cart.js - Shopping Cart Page
// ============================================================

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Row, Col } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import { FiTrash2, FiShoppingBag } from 'react-icons/fi';

const API_URL = process.env.REACT_APP_API_URL || '';

function Cart() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');

  useEffect(() => {
    fetchCart();
  }, [user.uid]);

  async function fetchCart() {
    try {
      const res = await axios.get(`${API_URL}/api/cart/${user.uid}`);
      setCartItems(res.data.cart);
    } catch (err) {
      console.error('Error fetching cart:', err);
    } finally {
      setLoading(false);
    }
  }

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  }

  // Update quantity (+/-)
  async function updateQuantity(productId, newQty) {
    try {
      const res = await axios.put(`${API_URL}/api/cart/${user.uid}/${productId}`, { quantity: newQty });
      setCartItems(res.data.cart);
    } catch (err) {
      showToast('Error updating quantity');
    }
  }

  // Remove item
  async function removeItem(productId, title) {
    try {
      const res = await axios.delete(`${API_URL}/api/cart/${user.uid}/${productId}`);
      setCartItems(res.data.cart);
      showToast(`"${title}" removed from cart`);
    } catch (err) {
      showToast('Error removing item');
    }
  }

  // Price calculations
  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalDiscount = cartItems.reduce((sum, item) => {
    const original = Math.round(item.price / (1 - (item.discountPercentage || 0) / 100));
    return sum + (original - item.price) * item.quantity;
  }, 0);
  const deliveryCharge = subtotal > 499 ? 0 : 40;
  const finalTotal = subtotal + deliveryCharge;
  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  if (loading) {
    return <div className="spinner-wrap"><div className="ecom-spinner"></div></div>;
  }

  if (cartItems.length === 0) {
    return (
      <div className="cart-page">
        <div className="page-container">
          <div className="empty-state">
            <span className="empty-state-icon">🛒</span>
            <h4>Your cart is empty!</h4>
            <p>Add items to it now.</p>
            <Link to="/products" className="btn-shop-now">Shop Now</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      {/* Toast */}
      {toast && (
        <div className="toast-container-fixed">
          <div style={{ background: '#212121', color: 'white', padding: '10px 18px', borderRadius: 8, fontWeight: 600, fontSize: '0.85rem' }}>
            {toast}
          </div>
        </div>
      )}

      <div className="page-container">
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: 700, marginBottom: 16 }}>
          My Cart ({totalItems} {totalItems === 1 ? 'item' : 'items'})
        </h1>

        <Row className="g-3">
          {/* ── Cart Items ─────────────────────────── */}
          <Col lg={8}>
            {cartItems.map(item => {
              const originalPrice = Math.round(item.price / (1 - (item.discountPercentage || 0) / 100));
              return (
                <div key={item.id} className="cart-item-card">
                  {/* Product Image */}
                  <img
                    src={item.thumbnail}
                    alt={item.title}
                    className="cart-item-img"
                    onError={e => { e.target.src = 'https://via.placeholder.com/100?text=Product'; }}
                  />

                  {/* Product Info */}
                  <div className="cart-item-info" style={{ flex: 1 }}>
                    <div className="cart-item-brand">{item.brand}</div>
                    <div className="cart-item-title">{item.title}</div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 4, flexWrap: 'wrap' }}>
                      <span className="cart-item-price">₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                      <span style={{ color: 'var(--text-secondary)', textDecoration: 'line-through', fontSize: '0.82rem' }}>
                        ₹{(originalPrice * item.quantity).toLocaleString('en-IN')}
                      </span>
                      {item.discountPercentage > 0 && (
                        <span style={{ color: 'var(--success)', fontWeight: 700, fontSize: '0.82rem' }}>
                          {Math.round(item.discountPercentage)}% off
                        </span>
                      )}
                    </div>

                    {/* Quantity Controls */}
                    <div className="cart-item-qty-control">
                      <button
                        className="cart-qty-btn"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      >
                        −
                      </button>
                      <span className="cart-qty-display">{item.quantity}</span>
                      <button
                        className="cart-qty-btn"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        disabled={item.quantity >= (item.stock || 10)}
                      >
                        +
                      </button>
                    </div>

                    <button
                      className="btn-remove"
                      onClick={() => removeItem(item.id, item.title)}
                    >
                      <FiTrash2 size={12} style={{ marginRight: 4 }} />
                      Remove
                    </button>
                  </div>

                  {/* Per unit price on desktop */}
                  <div className="d-none d-md-block" style={{ textAlign: 'right', minWidth: 90 }}>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: 4 }}>Per unit</div>
                    <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>₹{item.price.toLocaleString('en-IN')}</div>
                  </div>
                </div>
              );
            })}
          </Col>

          {/* ── Price Summary ──────────────────────── */}
          <Col lg={4}>
            <div className="price-summary-card">
              <h5>PRICE DETAILS</h5>

              <div className="price-row">
                <span>Price ({totalItems} items)</span>
                <span>₹{(subtotal + totalDiscount).toLocaleString('en-IN')}</span>
              </div>
              <div className="price-row">
                <span>Discount</span>
                <span className="savings">− ₹{totalDiscount.toLocaleString('en-IN')}</span>
              </div>
              <div className="price-row">
                <span>Delivery Charges</span>
                <span className={deliveryCharge === 0 ? 'savings' : ''}>
                  {deliveryCharge === 0 ? '✓ FREE' : `₹${deliveryCharge}`}
                </span>
              </div>

              <div className="price-row total">
                <span>Total Amount</span>
                <span>₹{finalTotal.toLocaleString('en-IN')}</span>
              </div>

              {totalDiscount > 0 && (
                <div style={{ background: '#e8f5e9', borderRadius: 6, padding: '8px 12px', fontSize: '0.82rem', fontWeight: 700, color: 'var(--success)', marginTop: 8 }}>
                  🎉 You will save ₹{totalDiscount.toLocaleString('en-IN')} on this order!
                </div>
              )}

              <button
                className="checkout-btn"
                onClick={() => navigate('/checkout')}
              >
                <FiShoppingBag /> Place Order
              </button>

              {/* Secure payment note */}
              <div style={{ textAlign: 'center', marginTop: 12, fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                🔒 Safe and Secure Payments. Easy returns.
              </div>
            </div>

            {/* Continue shopping */}
            <div style={{ textAlign: 'center', marginTop: 12 }}>
              <Link to="/products" style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '0.85rem' }}>
                ← Continue Shopping
              </Link>
            </div>
          </Col>
        </Row>
      </div>
    </div>
  );
}

export default Cart;
