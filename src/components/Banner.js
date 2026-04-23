// ============================================================
//  components/Banner.js
//  Hero banner carousel on the Home page
// ============================================================

import React from 'react';
import { Carousel } from 'react-bootstrap';
import { Link } from 'react-router-dom';

// Banner slide data with gradient backgrounds
const banners = [
  {
    id: 1,
    tag: '🛍️ Electronics Sale',
    title: 'Up to 40% Off',
    subtitle: 'On mobiles, laptops & accessories',
    cta: 'Shop Electronics',
    link: '/products',
    bg: 'linear-gradient(135deg, #1a237e 0%, #283593 40%, #3949ab 100%)',
    imgEmoji: '📱💻🖥️',
  },
  {
    id: 2,
    tag: '👗 Fashion Week',
    title: 'Trendy Styles',
    subtitle: 'New arrivals for every season',
    cta: 'Explore Fashion',
    link: '/products',
    bg: 'linear-gradient(135deg, #880e4f 0%, #ad1457 40%, #c62828 100%)',
    imgEmoji: '👗👠👜',
  },
  {
    id: 3,
    tag: '🏠 Home & Kitchen',
    title: 'Best Deals',
    subtitle: 'Transform your home with top brands',
    cta: 'Shop Now',
    link: '/products',
    bg: 'linear-gradient(135deg, #004d40 0%, #00695c 40%, #00897b 100%)',
    imgEmoji: '🛋️🍳🏡',
  },
];

function Banner() {
  return (
    <div className="banner-section">
      <Carousel
        className="banner-carousel"
        interval={4000}
        fade
        indicators={true}
        controls={true}
      >
        {banners.map(banner => (
          <Carousel.Item key={banner.id}>
            <div
              className="banner-slide"
              style={{ background: banner.bg }}
            >
              <div className="banner-content">
                <span className="tag">{banner.tag}</span>
                <h2>{banner.title}</h2>
                <p>{banner.subtitle}</p>
                <Link to={banner.link} className="banner-btn">
                  {banner.cta} →
                </Link>
              </div>

              {/* Decorative emoji illustration */}
              <div style={{
                position: 'absolute',
                right: '8%',
                top: '50%',
                transform: 'translateY(-50%)',
                fontSize: '5rem',
                opacity: 0.25,
                userSelect: 'none',
                letterSpacing: '8px',
              }}>
                {banner.imgEmoji}
              </div>
            </div>
          </Carousel.Item>
        ))}
      </Carousel>
    </div>
  );
}

export default Banner;
