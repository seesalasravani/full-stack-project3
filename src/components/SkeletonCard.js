// ============================================================
//  components/SkeletonCard.js
//  Loading skeleton shown while products are fetching
// ============================================================

import React from 'react';

function SkeletonCard() {
  return (
    <div className="skeleton-card">
      {/* Image placeholder */}
      <div className="skeleton skeleton-img"></div>

      {/* Text placeholders */}
      <div className="skeleton-body">
        <div className="skeleton skeleton-line" style={{ width: '40%', height: '10px' }}></div>
        <div className="skeleton skeleton-line" style={{ width: '90%' }}></div>
        <div className="skeleton skeleton-line" style={{ width: '70%' }}></div>
        <div className="skeleton skeleton-line" style={{ width: '50%', height: '10px' }}></div>
        <div className="skeleton skeleton-line" style={{ width: '60%' }}></div>
      </div>

      {/* Button placeholder */}
      <div style={{ padding: '10px 12px', borderTop: '1px solid #f0f0f0' }}>
        <div className="skeleton skeleton-line" style={{ height: '32px', borderRadius: '4px' }}></div>
      </div>
    </div>
  );
}

export default SkeletonCard;
