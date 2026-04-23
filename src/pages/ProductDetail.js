// ============================================================
//  pages/ProductDetail.js - Individual Product Detail Page
// ============================================================

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Row, Col } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import { FaStar, FaHeart } from 'react-icons/fa';
import { FiHeart, FiShoppingCart, FiArrowLeft, FiTruck, FiShield, FiRefreshCw } from 'react-icons/fi';

const API_URL = process.env.REACT_APP_API_URL || '';

function ProductDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [selectedImage, setSelectedImage] = useState(0);
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });
  const [addingCart, setAddingCart] = useState(false);
  const [addingWish, setAddingWish] = useState(false);

  useEffect(() => {
    async function fetchProduct() {
      try {
        const [productRes, wishRes] = await Promise.all([
          axios.get(`https://dummyjson.com/products/${id}`),
          axios.get(`${API_URL}/api/wishlist/${user.uid}`),
        ]);
        setProduct(productRes.data);
        const ids = wishRes.data.wishlist.map(item => item.id);
        setIsWishlisted(ids.includes(productRes.data.id));
      } catch (err) {
        console.error('Error fetching product:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchProduct();
  }, [id, user.uid]);

  function showToast(message, type = 'success') {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 3000);
  }

  async function handleAddToCart() {
    setAddingCart(true);
    try {
      for (let i = 0; i < quantity; i++) {
        await axios.post(`${API_URL}/api/cart/${user.uid}`, {
          id: product.id,
          title: product.title,
          price: product.price,
          thumbnail: product.thumbnail,
          brand: product.brand,
          rating: product.rating,
          discountPercentage: product.discountPercentage,
          stock: product.stock,
        });
      }
      showToast(`✅ ${quantity} item(s) added to cart!`);
    } catch (err) {
      showToast('❌ Failed to add to cart', 'error');
    }
    setAddingCart(false);
  }

  async function handleBuyNow() {
    await handleAddToCart();
    navigate('/cart');
  }

  async function handleWishlist() {
    setAddingWish(true);
    try {
      const res = await axios.post(`${API_URL}/api/wishlist/${user.uid}`, {
        id: product.id,
        title: product.title,
        price: product.price,
        thumbnail: product.thumbnail,
        brand: product.brand,
        rating: product.rating,
        discountPercentage: product.discountPercentage,
      });
      setIsWishlisted(!isWishlisted);
      showToast(res.data.message);
    } catch (err) {
      showToast('❌ Error updating wishlist', 'error');
    }
    setAddingWish(false);
  }

  if (loading) {
    return (
      <div className="spinner-wrap">
        <div className="ecom-spinner"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="page-container" style={{ padding: '40px 0', textAlign: 'center' }}>
        <h3>Product not found</h3>
        <button onClick={() => navigate('/products')} className="btn-shop-now" style={{ marginTop: 16 }}>
          Back to Products
        </button>
      </div>
    );
  }

  const originalPrice = Math.round(product.price / (1 - product.discountPercentage / 100));
  const savings = originalPrice - product.price;
  const images = product.images || [product.thumbnail];

  return (
    <div className="product-detail-page">
      {/* Toast Notification */}
      {toast.show && (
        <div className="toast-container-fixed">
          <div style={{
            background: toast.type === 'error' ? '#c00' : '#26a541',
            color: 'white',
            padding: '12px 20px',
            borderRadius: 8,
            fontWeight: 600,
            boxShadow: '0 4px 16px rgba(0,0,0,0.2)',
            fontSize: '0.9rem',
          }}>
            {toast.message}
          </div>
        </div>
      )}

      <div className="page-container">
        {/* Back button */}
        <button
          onClick={() => navigate(-1)}
          style={{ background: 'none', border: 'none', color: 'var(--primary)', fontWeight: 600, fontSize: '0.9rem', cursor: 'pointer', padding: '8px 0', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 4 }}
        >
          <FiArrowLeft /> Back
        </button>

        <div className="product-detail-card">
          <Row className="g-0">
            {/* ── Left: Images ─────────────────────── */}
            <Col md={5}>
              <div className="product-detail-img-wrap">
                <img
                  src={images[selectedImage] || product.thumbnail}
                  alt={product.title}
                  onError={e => { e.target.src = product.thumbnail; }}
                />
              </div>

              {/* Thumbnail strip */}
              {images.length > 1 && (
                <div style={{ display: 'flex', gap: 8, padding: '8px 16px 16px', flexWrap: 'wrap', background: '#fafafa' }}>
                  {images.map((img, i) => (
                    <div
                      key={i}
                      onClick={() => setSelectedImage(i)}
                      style={{
                        width: 56, height: 56,
                        border: selectedImage === i ? '2px solid var(--primary)' : '2px solid #ddd',
                        borderRadius: 4,
                        overflow: 'hidden',
                        cursor: 'pointer',
                        padding: 2,
                      }}
                    >
                      <img src={img} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                        onError={e => { e.target.src = product.thumbnail; }}
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* Mobile action buttons */}
              <div className="d-md-none" style={{ display: 'flex', gap: 8, padding: '0 16px 16px' }}>
                <button className="btn-primary-large" style={{ flex: 1 }} onClick={handleAddToCart} disabled={addingCart}>
                  <FiShoppingCart /> {addingCart ? 'Adding...' : 'Add to Cart'}
                </button>
                <button className="btn-secondary-large" onClick={handleWishlist} disabled={addingWish}>
                  {isWishlisted ? <FaHeart color="var(--danger)" /> : <FiHeart />}
                </button>
              </div>
            </Col>

            {/* ── Right: Product Info ───────────────── */}
            <Col md={7}>
              <div className="product-detail-info">
                <div className="product-detail-brand">{product.brand} · {product.category}</div>
                <h1 className="product-detail-title">{product.title}</h1>

                {/* Rating */}
                <div className="product-detail-rating-row">
                  <span className="rating-badge">
                    {product.rating?.toFixed(1)} <FaStar size={12} />
                  </span>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    Highly Rated Product
                  </span>
                </div>

                {/* Price Section */}
                <div className="product-detail-price-section">
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
                    <span className="product-detail-price">₹{product.price.toLocaleString('en-IN')}</span>
                    <span className="product-detail-original">₹{originalPrice.toLocaleString('en-IN')}</span>
                    <span className="product-detail-discount">{Math.round(product.discountPercentage)}% off</span>
                  </div>
                  <div style={{ color: 'var(--success)', fontWeight: 700, fontSize: '0.9rem', marginTop: 4 }}>
                    You save ₹{savings.toLocaleString('en-IN')}!
                  </div>

                  {/* Stock status */}
                  <div style={{ marginTop: 8 }}>
                    {product.stock > 10 ? (
                      <span style={{ color: 'var(--success)', fontWeight: 600, fontSize: '0.85rem' }}>✅ In Stock</span>
                    ) : product.stock > 0 ? (
                      <span style={{ color: 'var(--warning)', fontWeight: 600, fontSize: '0.85rem' }}>⚠️ Only {product.stock} left!</span>
                    ) : (
                      <span style={{ color: 'var(--danger)', fontWeight: 600, fontSize: '0.85rem' }}>❌ Out of Stock</span>
                    )}
                  </div>
                </div>

                {/* Quantity Selector */}
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.85rem', marginBottom: 8 }}>Quantity</div>
                  <div className="quantity-control">
                    <button className="qty-btn" onClick={() => setQuantity(q => Math.max(1, q - 1))}>−</button>
                    <span className="qty-display">{quantity}</span>
                    <button className="qty-btn" onClick={() => setQuantity(q => Math.min(product.stock || 10, q + 1))}>+</button>
                  </div>
                </div>

                {/* Desktop action buttons */}
                <div className="d-none d-md-flex" style={{ gap: 12, marginTop: 8, flexWrap: 'wrap' }}>
                  <button className="btn-primary-large" onClick={handleAddToCart} disabled={addingCart || product.stock === 0}>
                    <FiShoppingCart /> {addingCart ? 'Adding...' : 'Add to Cart'}
                  </button>
                  <button className="btn-primary-large" onClick={handleBuyNow} disabled={product.stock === 0}
                    style={{ background: 'linear-gradient(135deg, #ff6200, #ff9f00)' }}>
                    Buy Now
                  </button>
                  <button className="btn-secondary-large" onClick={handleWishlist} disabled={addingWish}>
                    {isWishlisted ? <FaHeart color="var(--danger)" /> : <FiHeart />}
                    {isWishlisted ? 'Wishlisted' : 'Wishlist'}
                  </button>
                </div>

                {/* Offers */}
                <div style={{ marginTop: 20 }}>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: 10 }}>Available Offers</div>
                  {[
                    '💳 10% off on HDFC Bank Cards',
                    '🎁 Buy 2 Get Extra 5% Off',
                    '🚚 Free Delivery on orders above ₹499',
                  ].map((offer, i) => (
                    <div key={i} style={{ fontSize: '0.82rem', color: 'var(--text-primary)', marginBottom: 6 }}>
                      {offer}
                    </div>
                  ))}
                </div>

                {/* Delivery info */}
                <div style={{ display: 'flex', gap: 24, marginTop: 20, padding: 16, background: '#f8faff', borderRadius: 8, flexWrap: 'wrap' }}>
                  {[
                    { icon: <FiTruck />, text: 'Free Delivery' },
                    { icon: <FiShield />, text: '1 Year Warranty' },
                    { icon: <FiRefreshCw />, text: '7 Day Return' },
                  ].map((item, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                      <span style={{ color: 'var(--primary)' }}>{item.icon}</span>
                      {item.text}
                    </div>
                  ))}
                </div>

                {/* Description */}
                <div style={{ marginTop: 20 }}>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: 6 }}>Product Description</div>
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                    {product.description}
                  </p>
                </div>
              </div>
            </Col>
          </Row>
        </div>
      </div>
    </div>
  );
}

export default ProductDetail;
