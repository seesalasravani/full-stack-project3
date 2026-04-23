// ============================================================
//  components/Navbar.js
//  Main navigation bar — sticky, Flipkart-inspired
// ============================================================

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { FiShoppingCart, FiHeart, FiSearch, FiUser, FiLogOut, FiPackage } from 'react-icons/fi';

const API_URL = process.env.REACT_APP_API_URL || '';

// Category links for nav
const categories = [
  { label: 'Electronics', q: 'smartphones' },
  { label: 'Laptops', q: 'laptops' },
  { label: 'Fashion', q: 'mens-shirts' },
  { label: 'Furniture', q: 'furniture' },
  { label: 'Beauty', q: 'beauty' },
  { label: 'Groceries', q: 'groceries' },
];

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [cartCount, setCartCount] = useState(0);
  const [wishCount, setWishCount] = useState(0);
  const [showUserMenu, setShowUserMenu] = useState(false);

  // Fetch cart & wishlist counts whenever user changes
  useEffect(() => {
    if (!user) {
      setCartCount(0);
      setWishCount(0);
      return;
    }

    async function fetchCounts() {
      try {
        const [cartRes, wishRes] = await Promise.all([
          axios.get(`${API_URL}/api/cart/${user.uid}`),
          axios.get(`${API_URL}/api/wishlist/${user.uid}`),
        ]);
        // Sum all quantities in cart
        const totalQty = cartRes.data.cart.reduce((sum, item) => sum + item.quantity, 0);
        setCartCount(totalQty);
        setWishCount(wishRes.data.count || 0);
      } catch (err) {
        // Silent fail — counts just won't show
      }
    }

    fetchCounts();
    // Poll every 30 seconds to keep counts in sync
    const interval = setInterval(fetchCounts, 30000);
    return () => clearInterval(interval);
  }, [user]);

  // Handle search form submission
  function handleSearch(e) {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  }

  // Logout and redirect to login
  async function handleLogout() {
    try {
      await logout();
      navigate('/login');
    } catch (err) {
      console.error('Logout error:', err);
    }
  }

  return (
    <>
      {/* ── Main Navbar ────────────────────────────── */}
      <nav className="ecom-navbar">
        <div className="page-container" style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>

          {/* Logo */}
          <Link to="/" className="navbar-logo" style={{ marginRight: 12, flexShrink: 0 }}>
            🛒 EcomMart
            <span className="logo-sub">Explore Plus</span>
          </Link>

          {/* Search Bar */}
          <form className="navbar-search-wrap" onSubmit={handleSearch}>
            <input
              type="text"
              placeholder="Search for products, brands and more"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
            <button type="submit" className="search-btn">
              <FiSearch />
            </button>
          </form>

          {/* Spacer */}
          <div style={{ flex: 1 }}></div>

          {/* Nav Actions */}
          {user ? (
            <>
              {/* Wishlist */}
              <Link to="/wishlist" className="nav-icon-btn">
                <FiHeart />
                Wishlist
                {wishCount > 0 && <span className="nav-badge">{wishCount}</span>}
              </Link>

              {/* Cart */}
              <Link to="/cart" className="nav-icon-btn">
                <FiShoppingCart />
                Cart
                {cartCount > 0 && <span className="nav-badge">{cartCount}</span>}
              </Link>

              {/* User Menu */}
              <div style={{ position: 'relative' }}>
                <button
                  className="nav-icon-btn"
                  onClick={() => setShowUserMenu(!showUserMenu)}
                >
                  <FiUser />
                  {user.displayName?.split(' ')[0] || 'Account'}
                </button>

                {showUserMenu && (
                  <div style={{
                    position: 'absolute',
                    right: 0,
                    top: '110%',
                    background: 'white',
                    borderRadius: 8,
                    boxShadow: '0 8px 32px rgba(0,0,0,0.15)',
                    minWidth: 200,
                    zIndex: 999,
                    overflow: 'hidden',
                  }}
                    onMouseLeave={() => setShowUserMenu(false)}
                  >
                    <div style={{ padding: '14px 16px', borderBottom: '1px solid #f0f0f0' }}>
                      <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#212121' }}>
                        {user.displayName || 'User'}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#878787' }}>{user.email}</div>
                    </div>
                    <Link
                      to="/orders"
                      style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px', color: '#212121', textDecoration: 'none', fontSize: '0.88rem', fontWeight: 600 }}
                      onClick={() => setShowUserMenu(false)}
                    >
                      <FiPackage /> My Orders
                    </Link>
                    <Link
                      to="/wishlist"
                      style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px', color: '#212121', textDecoration: 'none', fontSize: '0.88rem', fontWeight: 600 }}
                      onClick={() => setShowUserMenu(false)}
                    >
                      <FiHeart /> Wishlist
                    </Link>
                    <button
                      onClick={handleLogout}
                      style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px', color: '#ff6161', background: 'none', border: 'none', width: '100%', fontSize: '0.88rem', fontWeight: 600, cursor: 'pointer', borderTop: '1px solid #f0f0f0' }}
                    >
                      <FiLogOut /> Logout
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <Link to="/login" className="nav-icon-btn" style={{ background: 'white', color: 'var(--primary)', padding: '8px 20px', borderRadius: 4, fontWeight: 700 }}>
              Login
            </Link>
          )}
        </div>

        {/* ── Category Bar ──────────────────────────── */}
        {user && (
          <div style={{ background: 'rgba(0,0,0,0.15)', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
            <div className="page-container" style={{ display: 'flex', gap: 24, overflow: 'auto', padding: '6px 12px' }}>
              {categories.map(cat => (
                <Link
                  key={cat.q}
                  to={`/products?category=${cat.q}`}
                  style={{ color: 'white', textDecoration: 'none', fontSize: '0.8rem', fontWeight: 600, whiteSpace: 'nowrap', opacity: 0.9, transition: 'opacity 0.2s' }}
                  onMouseEnter={e => e.target.style.opacity = 1}
                  onMouseLeave={e => e.target.style.opacity = 0.9}
                >
                  {cat.label}
                </Link>
              ))}
            </div>
          </div>
        )}
      </nav>
    </>
  );
}

export default Navbar;
