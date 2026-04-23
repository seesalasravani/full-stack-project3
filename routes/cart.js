// ============================================================
//  routes/cart.js - Cart API Routes
//  Stores cart data in memory (keyed by Firebase UID)
// ============================================================

const express = require('express');
const router = express.Router();

// In-memory cart storage: { userId: [ { id, title, price, thumbnail, brand, rating, discountPercentage, quantity } ] }
const carts = {};

// Helper: get or create cart for a user
function getCart(userId) {
  if (!carts[userId]) {
    carts[userId] = [];
  }
  return carts[userId];
}

// ── GET /api/cart/:userId ────────────────────────────────
// Returns all cart items for the user
router.get('/:userId', (req, res) => {
  try {
    const { userId } = req.params;
    const cart = getCart(userId);
    res.json({ success: true, cart, count: cart.length });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching cart' });
  }
});

// ── POST /api/cart/:userId ───────────────────────────────
// Add a product to cart (or increase quantity if already exists)
router.post('/:userId', (req, res) => {
  try {
    const { userId } = req.params;
    const { id, title, price, thumbnail, brand, rating, discountPercentage, stock } = req.body;

    if (!id || !title || !price) {
      return res.status(400).json({ success: false, message: 'Product id, title, and price are required' });
    }

    const cart = getCart(userId);
    const existingItem = cart.find(item => item.id === id);

    if (existingItem) {
      // Item already in cart → increase quantity (max: stock or 10)
      existingItem.quantity = Math.min(existingItem.quantity + 1, stock || 10);
    } else {
      // New item → add to cart
      cart.push({ id, title, price, thumbnail, brand, rating, discountPercentage, stock, quantity: 1 });
    }

    res.json({ success: true, message: 'Added to cart!', cart, count: cart.length });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error adding to cart' });
  }
});

// ── PUT /api/cart/:userId/:productId ────────────────────
// Update quantity of a specific item
router.put('/:userId/:productId', (req, res) => {
  try {
    const { userId, productId } = req.params;
    const { quantity } = req.body;

    const cart = getCart(userId);
    const item = cart.find(item => item.id === parseInt(productId));

    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found in cart' });
    }

    if (quantity <= 0) {
      // Remove item if quantity goes to 0
      const index = cart.indexOf(item);
      cart.splice(index, 1);
    } else {
      item.quantity = Math.min(quantity, item.stock || 10);
    }

    res.json({ success: true, message: 'Cart updated', cart, count: cart.length });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error updating cart' });
  }
});

// ── DELETE /api/cart/:userId/:productId ─────────────────
// Remove a specific item from cart
router.delete('/:userId/:productId', (req, res) => {
  try {
    const { userId, productId } = req.params;
    const cart = getCart(userId);
    const index = cart.findIndex(item => item.id === parseInt(productId));

    if (index !== -1) {
      cart.splice(index, 1);
    }

    res.json({ success: true, message: 'Item removed', cart, count: cart.length });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error removing item' });
  }
});

// ── DELETE /api/cart/:userId ─────────────────────────────
// Clear entire cart (used after order placement)
router.delete('/:userId', (req, res) => {
  try {
    carts[req.params.userId] = [];
    res.json({ success: true, message: 'Cart cleared' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error clearing cart' });
  }
});

module.exports = router;
