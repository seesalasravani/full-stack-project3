// ============================================================
//  components/ProductCard.js
//  Reusable product card used on Home, Products, Wishlist pages
// ============================================================

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { FiShoppingCart, FiHeart } from 'react-icons/fi';
import { FaHeart, FaStar } from 'react-icons/fa';

const API_URL = process.env.REACT_APP_API_URL || '';

function ProductCard({ product, wishlistIds = [], onWishlistUpdate }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [addingCart, setAddingCart] = useState(false);
  const [addingWish, setAddingWish] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  // Is this product in the wishlist?
  const isWishlisted = wishlistIds.includes(product.id);

  // Calculate original price from discountPercentage
  const originalPrice = Math.round(product.price / (1 - product.discountPercentage / 100));

  // Show a temporary toast message
  function showToast(msg) {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 2500);
  }

  // Add product to cart
  async function handleAddToCart(e) {
    e.stopPropagation(); // Don't navigate to detail page
    setAddingCart(true);
    try {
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
      showToast('✅ Added to cart!');
    } catch (error) {
      showToast('❌ Failed to add to cart');
    }
    setAddingCart(false);
  }

  // Toggle wishlist
  async function handleWishlist(e) {
    e.stopPropagation();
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
      showToast(res.data.message);
      if (onWishlistUpdate) onWishlistUpdate(res.data.wishlist);
    } catch (error) {
      showToast('❌ Error updating wishlist');
    }
    setAddingWish(false);
  }

  return (
    <div className="product-card" onClick={() => navigate(`/products/${product.id}`)}>
      {/* Toast notification */}
      {toastMsg && (
        <div style={{
          position: 'absolute',
          top: 8, left: '50%',
          transform: 'translateX(-50%)',
          background: '#212121',
          color: 'white',
          padding: '4px 12px',
          borderRadius: 4,
          fontSize: '0.75rem',
          fontWeight: 600,
          whiteSpace: 'nowrap',
          zIndex: 10,
          boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
        }}>
          {toastMsg}
        </div>
      )}

      {/* Discount badge */}
      {product.discountPercentage > 5 && (
        <div style={{
          position: 'absolute',
          top: 8, left: 8,
          background: 'var(--danger)',
          color: 'white',
          fontSize: '0.7rem',
          fontWeight: 700,
          padding: '2px 8px',
          borderRadius: 3,
          zIndex: 2,
        }}>
          {Math.round(product.discountPercentage)}% OFF
        </div>
      )}

      {/* Product Image */}
      <div className="product-card-img-wrap">
        <img
          src={product.thumbnail}
          alt={product.title}
          loading="lazy"
          onError={e => { e.target.src = 'https://via.placeholder.com/200x200?text=Product'; }}
        />
      </div>

      {/* Product Info */}
      <div className="product-card-body">
        <div className="product-card-brand">{product.brand || product.category}</div>
        <div className="product-card-title">{product.title}</div>

        {/* Rating */}
        <div>
          <span className="product-card-rating">
            {product.rating?.toFixed(1)} <FaStar size={10} />
          </span>
        </div>

        {/* Price */}
        <div className="product-card-price-row">
          <span className="product-card-price">₹{product.price.toLocaleString('en-IN')}</span>
          <span className="product-card-original">₹{originalPrice.toLocaleString('en-IN')}</span>
          <span className="product-card-discount">{Math.round(product.discountPercentage)}% off</span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="product-card-footer">
        <button
          className="btn-add-cart"
          onClick={handleAddToCart}
          disabled={addingCart}
        >
          <FiShoppingCart size={13} />
          {addingCart ? 'Adding...' : 'Add to Cart'}
        </button>

        <button
          className={`btn-wishlist ${isWishlisted ? 'active' : ''}`}
          onClick={handleWishlist}
          disabled={addingWish}
          title={isWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
        >
          {isWishlisted ? <FaHeart size={14} /> : <FiHeart size={14} />}
        </button>
      </div>
    </div>
  );
}

export default ProductCard;
