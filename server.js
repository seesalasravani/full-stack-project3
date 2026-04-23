// ============================================================
//  server.js - Main Express Backend Server
//  EcomMart - Flipkart-like Ecommerce App
// ============================================================

const express = require('express');
const cors = require('cors');
const path = require('path');

// Import route handlers
const cartRoutes = require('./routes/cart');
const wishlistRoutes = require('./routes/wishlist');
const ordersRoutes = require('./routes/orders');

const app = express();
const PORT = process.env.PORT || 5000;

// ─── Middleware ───────────────────────────────────────────
app.use(cors()); // Allow cross-origin requests from React frontend
app.use(express.json()); // Parse JSON request bodies

// ─── API Routes ───────────────────────────────────────────
app.use('/api/cart', cartRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/orders', ordersRoutes);

// Health check route
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'EcomMart server is running!' });
});

// ─── Serve React Build in Production ─────────────────────
// When deployed to Render, the built React files are served here
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, 'build')));

  // For any route not handled by API, serve the React app
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'build', 'index.html'));
  });
}

// ─── Start Server ─────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`
  ╔════════════════════════════════════════╗
  ║   EcomMart Server Running!            ║
  ║   Port: ${PORT}                          ║
  ║   Mode: ${process.env.NODE_ENV || 'development'}               ║
  ╚════════════════════════════════════════╝
  `);
});
