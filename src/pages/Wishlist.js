// ============================================================
//  pages/Wishlist.js - Wishlist Page
// ============================================================

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Row, Col } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import ProductCard from '../components/ProductCard';
import SkeletonCard from '../components/SkeletonCard';

const API_URL = process.env.REACT_APP_API_URL || '';

function Wishlist() {
  const { user } = useAuth();
  const [wishlist, setWishlist] = useState([]);
  const [wishlistIds, setWishlistIds] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWishlist();
  }, [user.uid]);

  async function fetchWishlist() {
    try {
      const res = await axios.get(`${API_URL}/api/wishlist/${user.uid}`);
      setWishlist(res.data.wishlist);
      setWishlistIds(res.data.wishlist.map(item => item.id));
    } catch (err) {
      console.error('Error fetching wishlist:', err);
    } finally {
      setLoading(false);
    }
  }

  // When a product card toggles wishlist, refresh the list
  function handleWishlistUpdate(updatedWishlist) {
    setWishlist(updatedWishlist);
    setWishlistIds(updatedWishlist.map(item => item.id));
  }

  if (loading) {
    return <div className="spinner-wrap"><div className="ecom-spinner"></div></div>;
  }

  return (
    <div className="wishlist-page">
      <div className="page-container">
        {/* Header */}
        <div style={{ background: 'white', borderRadius: 'var(--radius)', boxShadow: 'var(--card-shadow)', padding: '16px 20px', marginBottom: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: 700, margin: 0 }}>
            ❤️ My Wishlist
            {wishlist.length > 0 && (
              <span style={{ background: 'var(--danger)', color: 'white', borderRadius: '20px', fontSize: '0.75rem', padding: '2px 10px', marginLeft: 10 }}>
                {wishlist.length} {wishlist.length === 1 ? 'item' : 'items'}
              </span>
            )}
          </h1>
          {wishlist.length > 0 && (
            <Link to="/products" style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '0.85rem', textDecoration: 'none' }}>
              + Add more items
            </Link>
          )}
        </div>

        {/* Empty State */}
        {wishlist.length === 0 ? (
          <div className="empty-state">
            <span className="empty-state-icon">💔</span>
            <h4>Your wishlist is empty!</h4>
            <p>Save items that you like in your wishlist. Review them anytime and easily move them to the cart.</p>
            <Link to="/products" className="btn-shop-now">Start Shopping</Link>
          </div>
        ) : (
          <Row xs={2} sm={3} md={4} lg={5} className="g-3">
            {wishlist.map(product => (
              <Col key={product.id}>
                <ProductCard
                  product={product}
                  wishlistIds={wishlistIds}
                  onWishlistUpdate={handleWishlistUpdate}
                />
              </Col>
            ))}
          </Row>
        )}
      </div>
    </div>
  );
}

export default Wishlist;
