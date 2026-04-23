// ============================================================
//  routes/orders.js - Orders API Routes
// ============================================================

const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');

// In-memory orders storage: { userId: [ order objects ] }
const ordersDB = {};

function getOrders(userId) {
  if (!ordersDB[userId]) {
    ordersDB[userId] = [];
  }
  return ordersDB[userId];
}

// ── GET /api/orders/:userId ──────────────────────────────
router.get('/:userId', (req, res) => {
  try {
    const orders = getOrders(req.params.userId);
    // Return orders newest first
    res.json({ success: true, orders: [...orders].reverse() });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching orders' });
  }
});

// ── POST /api/orders/:userId ─────────────────────────────
// Place a new order
router.post('/:userId', (req, res) => {
  try {
    const { userId } = req.params;
    const { items, total, address, paymentMethod } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'No items in order' });
    }

    const newOrder = {
      id: uuidv4(),                          // Unique order ID
      orderId: 'ORD' + Date.now(),           // Human-readable order ID
      items,
      total,
      address,
      paymentMethod: paymentMethod || 'Card',
      status: 'Confirmed',                   // Default status
      placedAt: new Date().toISOString(),
      estimatedDelivery: getEstimatedDelivery(),
    };

    const orders = getOrders(userId);
    orders.push(newOrder);

    res.json({
      success: true,
      message: 'Order placed successfully!',
      order: newOrder,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error placing order' });
  }
});

// Helper: calculate estimated delivery date (3-5 business days from now)
function getEstimatedDelivery() {
  const date = new Date();
  date.setDate(date.getDate() + Math.floor(Math.random() * 3) + 3);
  return date.toLocaleDateString('en-IN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

module.exports = router;
