// ============================================================
//  routes/wishlist.js - Wishlist API Routes
// ============================================================

const express = require('express');
const router = express.Router();

// In-memory wishlist storage: { userId: [ product objects ] }
const wishlists = {};

function getWishlist(userId) {
  if (!wishlists[userId]) {
    wishlists[userId] = [];
  }
  return wishlists[userId];
}

// ── GET /api/wishlist/:userId ────────────────────────────
router.get('/:userId', (req, res) => {
  try {
    const wishlist = getWishlist(req.params.userId);
    res.json({ success: true, wishlist, count: wishlist.length });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching wishlist' });
  }
});

// ── POST /api/wishlist/:userId ───────────────────────────
// Toggle item in wishlist (add if not present, remove if present)
router.post('/:userId', (req, res) => {
  try {
    const { userId } = req.params;
    const { id, title, price, thumbnail, brand, rating, discountPercentage } = req.body;

    const wishlist = getWishlist(userId);
    const existingIndex = wishlist.findIndex(item => item.id === id);

    let message = '';
    if (existingIndex !== -1) {
      // Already in wishlist → remove it
      wishlist.splice(existingIndex, 1);
      message = 'Removed from wishlist';
    } else {
      // Not in wishlist → add it
      wishlist.push({ id, title, price, thumbnail, brand, rating, discountPercentage });
      message = 'Added to wishlist!';
    }

    res.json({ success: true, message, wishlist, count: wishlist.length });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error updating wishlist' });
  }
});

// ── DELETE /api/wishlist/:userId/:productId ──────────────
router.delete('/:userId/:productId', (req, res) => {
  try {
    const { userId, productId } = req.params;
    const wishlist = getWishlist(userId);
    const index = wishlist.findIndex(item => item.id === parseInt(productId));

    if (index !== -1) {
      wishlist.splice(index, 1);
    }

    res.json({ success: true, message: 'Removed from wishlist', wishlist, count: wishlist.length });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error removing item' });
  }
});

module.exports = router;
