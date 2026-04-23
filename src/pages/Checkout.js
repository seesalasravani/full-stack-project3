// ============================================================
//  pages/Checkout.js - Checkout & Order Placement Page
//  Includes: Address form, dummy payment, order success modal
// ============================================================

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Row, Col } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import { FiMapPin, FiCreditCard, FiCheckCircle, FiPackage } from 'react-icons/fi';

const API_URL = process.env.REACT_APP_API_URL || '';

function Checkout() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('card');

  // Address form state
  const [address, setAddress] = useState({
    fullName: user.displayName || '',
    phone: '',
    pincode: '',
    locality: '',
    addressLine: '',
    city: '',
    state: '',
    type: 'Home',
  });

  // Card details (dummy — no real validation)
  const [card, setCard] = useState({ number: '', expiry: '', cvv: '', name: '' });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    fetchCart();
  }, [user.uid]);

  async function fetchCart() {
    try {
      const res = await axios.get(`${API_URL}/api/cart/${user.uid}`);
      if (res.data.cart.length === 0) {
        navigate('/cart'); // Redirect if cart is empty
        return;
      }
      setCartItems(res.data.cart);
    } catch (err) {
      console.error('Error fetching cart:', err);
    } finally {
      setLoading(false);
    }
  }

  // Price calculations
  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalDiscount = cartItems.reduce((sum, item) => {
    const orig = Math.round(item.price / (1 - (item.discountPercentage || 0) / 100));
    return sum + (orig - item.price) * item.quantity;
  }, 0);
  const delivery = subtotal > 499 ? 0 : 40;
  const finalTotal = subtotal + delivery;
  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  function validate() {
    const errs = {};
    if (!address.fullName.trim()) errs.fullName = 'Name is required';
    if (!address.phone.match(/^\d{10}$/)) errs.phone = 'Enter a valid 10-digit phone number';
    if (!address.pincode.match(/^\d{6}$/)) errs.pincode = 'Enter a valid 6-digit pincode';
    if (!address.locality.trim()) errs.locality = 'Locality is required';
    if (!address.addressLine.trim()) errs.addressLine = 'Address is required';
    if (!address.city.trim()) errs.city = 'City is required';
    if (!address.state.trim()) errs.state = 'State is required';

    if (paymentMethod === 'card') {
      if (!card.number.replace(/\s/g, '').match(/^\d{16}$/)) errs.cardNumber = 'Enter valid 16-digit card number';
      if (!card.expiry.match(/^\d{2}\/\d{2}$/)) errs.expiry = 'Enter expiry as MM/YY';
      if (!card.cvv.match(/^\d{3}$/)) errs.cvv = 'Enter valid 3-digit CVV';
      if (!card.name.trim()) errs.cardName = 'Cardholder name is required';
    }
    return errs;
  }

  async function handlePlaceOrder() {
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      // Scroll to first error
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setErrors({});
    setPlacingOrder(true);

    try {
      // Place order on backend
      const res = await axios.post(`${API_URL}/api/orders/${user.uid}`, {
        items: cartItems,
        total: finalTotal,
        address,
        paymentMethod: paymentMethod === 'card' ? 'Credit/Debit Card' : paymentMethod === 'upi' ? 'UPI' : 'Cash on Delivery',
      });

      // Clear the cart after successful order
      await axios.delete(`${API_URL}/api/cart/${user.uid}`);

      setPlacedOrder(res.data.order);
      setShowSuccess(true);
    } catch (err) {
      console.error('Error placing order:', err);
      alert('Failed to place order. Please try again.');
    }
    setPlacingOrder(false);
  }

  function handleAddressChange(field, value) {
    setAddress(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
  }

  // Format card number with spaces
  function formatCardNumber(value) {
    const v = value.replace(/\D/g, '').substring(0, 16);
    return v.replace(/(.{4})/g, '$1 ').trim();
  }

  // Format expiry MM/YY
  function formatExpiry(value) {
    const v = value.replace(/\D/g, '').substring(0, 4);
    if (v.length >= 3) return v.substring(0, 2) + '/' + v.substring(2);
    return v;
  }

  if (loading) return <div className="spinner-wrap"><div className="ecom-spinner"></div></div>;

  return (
    <div className="checkout-page">
      {/* ── Order Success Modal ─────────────────── */}
      {showSuccess && placedOrder && (
        <div className="order-success-overlay">
          <div className="order-success-modal">
            <div className="order-success-icon">🎉</div>
            <h3>Order Placed Successfully!</h3>
            <p>
              <strong>Order ID:</strong> {placedOrder.orderId}<br />
              <strong>Estimated Delivery:</strong> {placedOrder.estimatedDelivery}
            </p>
            <p style={{ fontSize: '0.82rem' }}>
              A confirmation has been recorded. Thank you for shopping with EcomMart!
            </p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
              <button
                onClick={() => navigate('/orders')}
                style={{ background: 'var(--primary)', color: 'white', border: 'none', padding: '12px 24px', borderRadius: 4, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}
              >
                <FiPackage /> View My Orders
              </button>
              <button
                onClick={() => navigate('/')}
                style={{ background: 'white', color: 'var(--primary)', border: '2px solid var(--primary)', padding: '12px 24px', borderRadius: 4, fontWeight: 700, cursor: 'pointer' }}
              >
                Continue Shopping
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="page-container">
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: 700, marginBottom: 16 }}>
          Checkout
        </h1>

        <Row className="g-3">
          {/* ── Left: Forms ─────────────────────────── */}
          <Col lg={8}>
            {/* Step 1: Address */}
            <div className="checkout-section-card">
              <div className="checkout-section-header">
                <FiMapPin /> 1. Delivery Address
              </div>
              <div className="checkout-section-body">
                <Row className="g-2">
                  <Col sm={6}>
                    <div className="form-label-custom">Full Name *</div>
                    <input className="form-input-custom" placeholder="Full Name"
                      value={address.fullName} onChange={e => handleAddressChange('fullName', e.target.value)} />
                    {errors.fullName && <div style={{ color: 'red', fontSize: '0.75rem', marginTop: -10 }}>{errors.fullName}</div>}
                  </Col>
                  <Col sm={6}>
                    <div className="form-label-custom">Mobile Number *</div>
                    <input className="form-input-custom" placeholder="10-digit phone" maxLength={10}
                      value={address.phone} onChange={e => handleAddressChange('phone', e.target.value.replace(/\D/g, ''))} />
                    {errors.phone && <div style={{ color: 'red', fontSize: '0.75rem', marginTop: -10 }}>{errors.phone}</div>}
                  </Col>
                  <Col sm={4}>
                    <div className="form-label-custom">Pincode *</div>
                    <input className="form-input-custom" placeholder="6-digit pincode" maxLength={6}
                      value={address.pincode} onChange={e => handleAddressChange('pincode', e.target.value.replace(/\D/g, ''))} />
                    {errors.pincode && <div style={{ color: 'red', fontSize: '0.75rem', marginTop: -10 }}>{errors.pincode}</div>}
                  </Col>
                  <Col sm={8}>
                    <div className="form-label-custom">Locality *</div>
                    <input className="form-input-custom" placeholder="Locality / Area"
                      value={address.locality} onChange={e => handleAddressChange('locality', e.target.value)} />
                    {errors.locality && <div style={{ color: 'red', fontSize: '0.75rem', marginTop: -10 }}>{errors.locality}</div>}
                  </Col>
                  <Col sm={12}>
                    <div className="form-label-custom">Address (House No, Building, Street) *</div>
                    <input className="form-input-custom" placeholder="Full address"
                      value={address.addressLine} onChange={e => handleAddressChange('addressLine', e.target.value)} />
                    {errors.addressLine && <div style={{ color: 'red', fontSize: '0.75rem', marginTop: -10 }}>{errors.addressLine}</div>}
                  </Col>
                  <Col sm={6}>
                    <div className="form-label-custom">City / District *</div>
                    <input className="form-input-custom" placeholder="City"
                      value={address.city} onChange={e => handleAddressChange('city', e.target.value)} />
                    {errors.city && <div style={{ color: 'red', fontSize: '0.75rem', marginTop: -10 }}>{errors.city}</div>}
                  </Col>
                  <Col sm={6}>
                    <div className="form-label-custom">State *</div>
                    <select className="form-input-custom"
                      value={address.state} onChange={e => handleAddressChange('state', e.target.value)}>
                      <option value="">Select State</option>
                      {['Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Delhi','Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal'].map(s => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                    {errors.state && <div style={{ color: 'red', fontSize: '0.75rem', marginTop: -10 }}>{errors.state}</div>}
                  </Col>
                  <Col sm={12}>
                    <div className="form-label-custom">Address Type</div>
                    <div style={{ display: 'flex', gap: 10 }}>
                      {['Home', 'Work', 'Other'].map(type => (
                        <label key={type} style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontSize: '0.9rem', fontWeight: 600 }}>
                          <input type="radio" value={type} checked={address.type === type}
                            onChange={() => handleAddressChange('type', type)} />
                          {type}
                        </label>
                      ))}
                    </div>
                  </Col>
                </Row>
              </div>
            </div>

            {/* Step 2: Payment */}
            <div className="checkout-section-card">
              <div className="checkout-section-header">
                <FiCreditCard /> 2. Payment Method
              </div>
              <div className="checkout-section-body">
                <div className={`payment-option ${paymentMethod === 'card' ? 'selected' : ''}`}
                  onClick={() => setPaymentMethod('card')}>
                  <input type="radio" readOnly checked={paymentMethod === 'card'} />
                  💳 Credit / Debit / ATM Card
                </div>

                {paymentMethod === 'card' && (
                  <div style={{ padding: '12px 16px', background: '#f8faff', borderRadius: 8, marginBottom: 10 }}>
                    <Row className="g-2">
                      <Col sm={12}>
                        <div className="form-label-custom">Card Number *</div>
                        <input className="form-input-custom" placeholder="1234 5678 9012 3456" maxLength={19}
                          value={card.number}
                          onChange={e => setCard(p => ({ ...p, number: formatCardNumber(e.target.value) }))} />
                        {errors.cardNumber && <div style={{ color: 'red', fontSize: '0.75rem', marginTop: -10 }}>{errors.cardNumber}</div>}
                      </Col>
                      <Col sm={4}>
                        <div className="form-label-custom">Expiry *</div>
                        <input className="form-input-custom" placeholder="MM/YY" maxLength={5}
                          value={card.expiry}
                          onChange={e => setCard(p => ({ ...p, expiry: formatExpiry(e.target.value) }))} />
                        {errors.expiry && <div style={{ color: 'red', fontSize: '0.75rem', marginTop: -10 }}>{errors.expiry}</div>}
                      </Col>
                      <Col sm={4}>
                        <div className="form-label-custom">CVV *</div>
                        <input className="form-input-custom" placeholder="123" maxLength={3} type="password"
                          value={card.cvv}
                          onChange={e => setCard(p => ({ ...p, cvv: e.target.value.replace(/\D/g, '') }))} />
                        {errors.cvv && <div style={{ color: 'red', fontSize: '0.75rem', marginTop: -10 }}>{errors.cvv}</div>}
                      </Col>
                      <Col sm={4}>
                        <div className="form-label-custom">Name on Card *</div>
                        <input className="form-input-custom" placeholder="Your name"
                          value={card.name}
                          onChange={e => setCard(p => ({ ...p, name: e.target.value }))} />
                        {errors.cardName && <div style={{ color: 'red', fontSize: '0.75rem', marginTop: -10 }}>{errors.cardName}</div>}
                      </Col>
                    </Row>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginTop: 6 }}>
                      🧪 <em>This is a demo. Enter any dummy values above.</em>
                    </div>
                  </div>
                )}

                <div className={`payment-option ${paymentMethod === 'upi' ? 'selected' : ''}`}
                  onClick={() => setPaymentMethod('upi')}>
                  <input type="radio" readOnly checked={paymentMethod === 'upi'} />
                  📱 UPI / Google Pay / PhonePe
                </div>

                <div className={`payment-option ${paymentMethod === 'cod' ? 'selected' : ''}`}
                  onClick={() => setPaymentMethod('cod')}>
                  <input type="radio" readOnly checked={paymentMethod === 'cod'} />
                  💵 Cash on Delivery
                </div>
              </div>
            </div>
          </Col>

          {/* ── Right: Order Summary ─────────────── */}
          <Col lg={4}>
            <div className="price-summary-card">
              <h5>ORDER SUMMARY</h5>

              {/* Items list */}
              {cartItems.map(item => (
                <div key={item.id} style={{ display: 'flex', gap: 10, marginBottom: 10, paddingBottom: 10, borderBottom: '1px solid #f0f0f0' }}>
                  <img src={item.thumbnail} alt={item.title}
                    style={{ width: 48, height: 48, objectFit: 'contain', borderRadius: 4, background: '#fafafa', flexShrink: 0 }}
                    onError={e => { e.target.src = 'https://via.placeholder.com/48'; }} />
                  <div style={{ flex: 1, overflow: 'hidden' }}>
                    <div style={{ fontSize: '0.8rem', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.title}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Qty: {item.quantity}</div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 700 }}>₹{(item.price * item.quantity).toLocaleString('en-IN')}</div>
                  </div>
                </div>
              ))}

              <div className="price-row">
                <span>Price ({totalItems} items)</span>
                <span>₹{(subtotal + totalDiscount).toLocaleString('en-IN')}</span>
              </div>
              <div className="price-row">
                <span>Discount</span>
                <span className="savings">− ₹{totalDiscount.toLocaleString('en-IN')}</span>
              </div>
              <div className="price-row">
                <span>Delivery</span>
                <span className={delivery === 0 ? 'savings' : ''}>{delivery === 0 ? 'FREE' : `₹${delivery}`}</span>
              </div>
              <div className="price-row total">
                <span>Total Amount</span>
                <span>₹{finalTotal.toLocaleString('en-IN')}</span>
              </div>

              <button
                className="place-order-btn"
                onClick={handlePlaceOrder}
                disabled={placingOrder}
              >
                <FiCheckCircle />
                {placingOrder ? '⏳ Placing Order...' : `Pay ₹${finalTotal.toLocaleString('en-IN')}`}
              </button>

              <div style={{ textAlign: 'center', marginTop: 10, fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                🔒 Secure & Encrypted Transaction
              </div>
            </div>
          </Col>
        </Row>
      </div>
    </div>
  );
}

export default Checkout;
