// ============================================================
//  pages/Products.js - All Products Listing Page
//  Features: Category filter, search, sort, pagination
// ============================================================

import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { Row, Col } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import ProductCard from '../components/ProductCard';
import SkeletonCard from '../components/SkeletonCard';
import { FiFilter } from 'react-icons/fi';

const API_URL = process.env.REACT_APP_API_URL || '';

// Available categories from DummyJSON
const CATEGORIES = [
  { label: 'All', value: '' },
  { label: 'Smartphones', value: 'smartphones' },
  { label: 'Laptops', value: 'laptops' },
  { label: 'Fragrances', value: 'fragrances' },
  { label: 'Skincare', value: 'skincare' },
  { label: 'Groceries', value: 'groceries' },
  { label: 'Home Decoration', value: 'home-decoration' },
  { label: 'Furniture', value: 'furniture' },
  { label: 'Tops', value: 'tops' },
  { label: 'Womens Dresses', value: 'womens-dresses' },
  { label: 'Mens Shirts', value: 'mens-shirts' },
  { label: 'Mens Shoes', value: 'mens-shoes' },
  { label: 'Womens Shoes', value: 'womens-shoes' },
  { label: 'Mens Watches', value: 'mens-watches' },
  { label: 'Womens Watches', value: 'womens-watches' },
  { label: 'Womens Bags', value: 'womens-bags' },
  { label: 'Sunglasses', value: 'sunglasses' },
  { label: 'Automotive', value: 'automotive' },
  { label: 'Motorcycle', value: 'motorcycle' },
  { label: 'Lighting', value: 'lighting' },
];

const SORT_OPTIONS = [
  { label: 'Relevance', value: 'default' },
  { label: 'Price: Low to High', value: 'price_asc' },
  { label: 'Price: High to Low', value: 'price_desc' },
  { label: 'Rating', value: 'rating' },
  { label: 'Discount', value: 'discount' },
];

function Products() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const urlCategory = searchParams.get('category') || '';
  const urlSearch = searchParams.get('search') || '';

  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [wishlistIds, setWishlistIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState(urlCategory);
  const [sortBy, setSortBy] = useState('default');
  const [minRating, setMinRating] = useState(0);
  const [showMobileFilter, setShowMobileFilter] = useState(false);
  const [page, setPage] = useState(1);
  const ITEMS_PER_PAGE = 20;

  // Fetch products whenever category or search changes
  useEffect(() => {
    setLoading(true);
    setPage(1);
    fetchProducts();
    fetchWishlist();
  // eslint-disable-next-line
  }, [selectedCategory, urlSearch, user.uid]);

  async function fetchProducts() {
    try {
      let url = '';
      if (urlSearch) {
        // Search endpoint
        url = `https://dummyjson.com/products/search?q=${encodeURIComponent(urlSearch)}&limit=100`;
      } else if (selectedCategory) {
        // Category endpoint
        url = `https://dummyjson.com/products/category/${selectedCategory}?limit=100`;
      } else {
        // All products
        url = 'https://dummyjson.com/products?limit=100';
      }
      const res = await axios.get(url);
      setProducts(res.data.products);
    } catch (err) {
      console.error('Error fetching products:', err);
    } finally {
      setLoading(false);
    }
  }

  async function fetchWishlist() {
    try {
      const res = await axios.get(`${API_URL}/api/wishlist/${user.uid}`);
      setWishlistIds(res.data.wishlist.map(item => item.id));
    } catch (err) { /* silent */ }
  }

  // Apply sort and rating filter whenever products or sort changes
  useEffect(() => {
    let result = [...products];

    // Rating filter
    if (minRating > 0) {
      result = result.filter(p => p.rating >= minRating);
    }

    // Sort
    switch (sortBy) {
      case 'price_asc':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price_desc':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        result.sort((a, b) => b.rating - a.rating);
        break;
      case 'discount':
        result.sort((a, b) => b.discountPercentage - a.discountPercentage);
        break;
      default:
        break;
    }

    setFilteredProducts(result);
    setPage(1);
  }, [products, sortBy, minRating]);

  function handleWishlistUpdate(updatedWishlist) {
    setWishlistIds(updatedWishlist.map(item => item.id));
  }

  // Pagination
  const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);
  const paginatedProducts = filteredProducts.slice(
    (page - 1) * ITEMS_PER_PAGE,
    page * ITEMS_PER_PAGE
  );

  const FilterPanel = () => (
    <div className="filter-sidebar">
      <h5>🔍 Filters</h5>

      {/* Category Filter */}
      <div className="filter-group">
        <div className="filter-title">Category</div>
        {CATEGORIES.map(cat => (
          <label key={cat.value} className="filter-option">
            <input
              type="radio"
              name="category"
              value={cat.value}
              checked={selectedCategory === cat.value}
              onChange={() => setSelectedCategory(cat.value)}
            />
            {cat.label}
          </label>
        ))}
      </div>

      {/* Rating Filter */}
      <div className="filter-group">
        <div className="filter-title">Customer Rating</div>
        {[4, 3, 2, 0].map(rating => (
          <label key={rating} className="filter-option">
            <input
              type="radio"
              name="rating"
              value={rating}
              checked={minRating === rating}
              onChange={() => setMinRating(rating)}
            />
            {rating > 0 ? `${rating}★ & above` : 'All ratings'}
          </label>
        ))}
      </div>

      {/* Reset */}
      <button
        onClick={() => { setSelectedCategory(''); setSortBy('default'); setMinRating(0); }}
        style={{ width: '100%', padding: '8px', background: 'var(--primary)', color: 'white', border: 'none', borderRadius: 4, fontWeight: 700, cursor: 'pointer', fontSize: '0.85rem' }}
      >
        Reset Filters
      </button>
    </div>
  );

  return (
    <div className="products-page">
      <div className="page-container">

        {/* Page Header */}
        <div style={{ padding: '12px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
            {urlSearch ? `Results for "${urlSearch}"` : selectedCategory ? CATEGORIES.find(c => c.value === selectedCategory)?.label || 'Products' : 'All Products'}
          </h1>
          {/* Mobile filter toggle */}
          <button
            className="d-md-none"
            onClick={() => setShowMobileFilter(!showMobileFilter)}
            style={{ background: 'var(--primary)', color: 'white', border: 'none', borderRadius: 4, padding: '7px 14px', fontWeight: 700, fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}
          >
            <FiFilter /> Filters
          </button>
        </div>

        {/* Mobile Filter Dropdown */}
        {showMobileFilter && (
          <div className="d-md-none mb-3">
            <FilterPanel />
          </div>
        )}

        <Row className="g-3">
          {/* ── Sidebar (Desktop) ──── */}
          <Col md={3} className="d-none d-md-block">
            <FilterPanel />
          </Col>

          {/* ── Products Grid ──────── */}
          <Col md={9}>
            {/* Toolbar */}
            <div className="products-toolbar">
              <span>
                {loading ? 'Loading...' : `${filteredProducts.length} products found`}
              </span>
              <select
                className="sort-select"
                value={sortBy}
                onChange={e => setSortBy(e.target.value)}
              >
                {SORT_OPTIONS.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>

            {/* Products */}
            {loading ? (
              <Row xs={2} sm={2} md={3} lg={4} className="g-3">
                {Array(12).fill(0).map((_, i) => <Col key={i}><SkeletonCard /></Col>)}
              </Row>
            ) : filteredProducts.length === 0 ? (
              <div className="empty-state">
                <span className="empty-state-icon">🔍</span>
                <h4>No products found</h4>
                <p>Try different filters or search terms</p>
              </div>
            ) : (
              <>
                <Row xs={2} sm={2} md={3} lg={4} className="g-3">
                  {paginatedProducts.map(product => (
                    <Col key={product.id}>
                      <ProductCard
                        product={product}
                        wishlistIds={wishlistIds}
                        onWishlistUpdate={handleWishlistUpdate}
                      />
                    </Col>
                  ))}
                </Row>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 24, flexWrap: 'wrap' }}>
                    {Array(totalPages).fill(0).map((_, i) => (
                      <button
                        key={i}
                        onClick={() => { setPage(i + 1); window.scrollTo(0, 0); }}
                        style={{
                          width: 36, height: 36,
                          border: page === i + 1 ? 'none' : '1px solid #ddd',
                          background: page === i + 1 ? 'var(--primary)' : 'white',
                          color: page === i + 1 ? 'white' : 'var(--text-primary)',
                          borderRadius: 4,
                          fontWeight: 700,
                          cursor: 'pointer',
                          fontSize: '0.85rem',
                        }}
                      >
                        {i + 1}
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </Col>
        </Row>
      </div>
    </div>
  );
}

export default Products;
