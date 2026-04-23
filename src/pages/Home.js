// ============================================================
//  pages/Home.js - Main Homepage
//  Shows: Banner, Categories, Deal of Day, Trending products
// ============================================================

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Row, Col } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import Banner from '../components/Banner';
import ProductCard from '../components/ProductCard';
import SkeletonCard from '../components/SkeletonCard';

const API_URL = process.env.REACT_APP_API_URL || '';

// Category items shown as icon grid below banner
const categoryItems = [
  { label: 'Mobiles', emoji: '📱', q: 'smartphones', bg: '#e3f2fd' },
  { label: 'Laptops', emoji: '💻', q: 'laptops', bg: '#fce4ec' },
  { label: 'Fashion', emoji: '👗', q: 'mens-shirts', bg: '#f3e5f5' },
  { label: 'Home', emoji: '🏠', q: 'furniture', bg: '#e8f5e9' },
  { label: 'Beauty', emoji: '💄', q: 'beauty', bg: '#fff8e1' },
  { label: 'Groceries', emoji: '🛒', q: 'groceries', bg: '#e0f7fa' },
  { label: 'Sports', emoji: '⚽', q: 'sports-accessories', bg: '#fff3e0' },
  { label: 'Appliances', emoji: '🏠', q: 'home-decoration', bg: '#e8eaf6' },
];

function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [trendingProducts, setTrendingProducts] = useState([]);
  const [dealProducts, setDealProducts] = useState([]);
  const [wishlistIds, setWishlistIds] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        // Fetch products from DummyJSON API
        const [productsRes, wishRes] = await Promise.all([
          axios.get('https://dummyjson.com/products?limit=30&skip=0'),
          axios.get(`${API_URL}/api/wishlist/${user.uid}`),
        ]);

        const products = productsRes.data.products;

        // Split into "Deal of the Day" (first 5, highest discount) and "Trending" (rest)
        const sorted = [...products].sort((a, b) => b.discountPercentage - a.discountPercentage);
        setDealProducts(sorted.slice(0, 5));
        setTrendingProducts(products.slice(5, 15));

        // Store wishlist product IDs for heart icon highlighting
        const ids = wishRes.data.wishlist.map(item => item.id);
        setWishlistIds(ids);
      } catch (error) {
        console.error('Error fetching home data:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [user.uid]);

  // Update wishlist IDs when user toggles wishlist on a product card
  function handleWishlistUpdate(updatedWishlist) {
    setWishlistIds(updatedWishlist.map(item => item.id));
  }

  return (
    <div style={{ background: 'var(--bg-light)', paddingBottom: 32 }}>
      <div className="page-container" style={{ paddingTop: 16 }}>

        {/* ── Hero Banner ─────────────────────────── */}
        <Banner />

        {/* ── Category Icons ──────────────────────── */}
        <div className="categories-section">
          <Row className="justify-content-center g-0">
            {categoryItems.map(cat => (
              <Col key={cat.q} xs={3} sm={2} md="auto" className="text-center">
                <Link
                  to={`/products?category=${cat.q}`}
                  className="category-item"
                  style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '10px 14px', textDecoration: 'none' }}
                >
                  <div
                    className="category-icon"
                    style={{ background: cat.bg, fontSize: '1.8rem' }}
                  >
                    {cat.emoji}
                  </div>
                  <span className="category-label">{cat.label}</span>
                </Link>
              </Col>
            ))}
          </Row>
        </div>

        {/* ── Deal of the Day ─────────────────────── */}
        <div className="home-section">
          <div className="section-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <h2 className="section-title">🔥 Deal of the Day</h2>
              <div style={{
                background: '#ff6200',
                color: 'white',
                fontSize: '0.72rem',
                fontWeight: 700,
                padding: '3px 10px',
                borderRadius: 4,
              }}>
                Ends Today
              </div>
            </div>
            <Link to="/products" className="section-see-all">See All</Link>
          </div>

          <div className="home-products-grid">
            <Row xs={2} sm={3} md={4} lg={5} className="g-3">
              {loading
                ? Array(5).fill(0).map((_, i) => (
                  <Col key={i}><SkeletonCard /></Col>
                ))
                : dealProducts.map(product => (
                  <Col key={product.id}>
                    <ProductCard
                      product={product}
                      wishlistIds={wishlistIds}
                      onWishlistUpdate={handleWishlistUpdate}
                    />
                  </Col>
                ))
              }
            </Row>
          </div>
        </div>

        {/* ── Ad Banner Strip ─────────────────────── */}
        <div style={{
          background: 'linear-gradient(135deg, #ff6200 0%, #ff9f00 100%)',
          borderRadius: 'var(--radius)',
          padding: '20px 28px',
          marginBottom: 16,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
        }}>
          <div>
            <div style={{ color: 'white', fontFamily: 'var(--font-display)', fontSize: '1.3rem', fontWeight: 800 }}>
              🎯 Top Brands, Lowest Prices
            </div>
            <div style={{ color: 'rgba(255,255,255,0.85)', fontSize: '0.88rem' }}>
              Shop from 1000+ brands with guaranteed savings
            </div>
          </div>
          <button
            onClick={() => navigate('/products')}
            style={{
              background: 'white',
              border: 'none',
              color: '#ff6200',
              fontWeight: 800,
              padding: '10px 24px',
              borderRadius: 4,
              cursor: 'pointer',
              fontSize: '0.9rem',
              fontFamily: 'var(--font-display)',
            }}
          >
            Shop Now →
          </button>
        </div>

        {/* ── Trending Now ────────────────────────── */}
        <div className="home-section">
          <div className="section-header">
            <h2 className="section-title">⚡ Trending Now</h2>
            <Link to="/products" className="section-see-all">See All</Link>
          </div>

          <div className="home-products-grid">
            <Row xs={2} sm={3} md={4} lg={5} className="g-3">
              {loading
                ? Array(10).fill(0).map((_, i) => (
                  <Col key={i}><SkeletonCard /></Col>
                ))
                : trendingProducts.map(product => (
                  <Col key={product.id}>
                    <ProductCard
                      product={product}
                      wishlistIds={wishlistIds}
                      onWishlistUpdate={handleWishlistUpdate}
                    />
                  </Col>
                ))
              }
            </Row>
          </div>
        </div>

      </div>

      {/* ── Footer ──────────────────────────────── */}
      <footer className="ecom-footer">
        <div className="page-container">
          <Row className="g-4">
            <Col xs={6} sm={3}>
              <h6>ABOUT</h6>
              <ul>
                <li><a href="#!">Contact Us</a></li>
                <li><a href="#!">About EcomMart</a></li>
                <li><a href="#!">Careers</a></li>
                <li><a href="#!">Press</a></li>
              </ul>
            </Col>
            <Col xs={6} sm={3}>
              <h6>HELP</h6>
              <ul>
                <li><a href="#!">Payments</a></li>
                <li><a href="#!">Shipping</a></li>
                <li><a href="#!">Cancellation & Returns</a></li>
                <li><a href="#!">FAQ</a></li>
              </ul>
            </Col>
            <Col xs={6} sm={3}>
              <h6>POLICY</h6>
              <ul>
                <li><a href="#!">Return Policy</a></li>
                <li><a href="#!">Terms of Use</a></li>
                <li><a href="#!">Privacy</a></li>
                <li><a href="#!">Sitemap</a></li>
              </ul>
            </Col>
            <Col xs={6} sm={3}>
              <h6>CONNECT</h6>
              <ul>
                <li><a href="#!">📘 Facebook</a></li>
                <li><a href="#!">🐦 Twitter</a></li>
                <li><a href="#!">📸 Instagram</a></li>
                <li><a href="#!">▶️ YouTube</a></li>
              </ul>
            </Col>
          </Row>
          <div className="footer-bottom">
            <strong style={{ color: 'white' }}>🛒 EcomMart</strong> — Made with ❤️ for interview projects.
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Home;
