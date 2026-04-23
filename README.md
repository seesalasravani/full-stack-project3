# 🛒 EcomMart — Full-Stack Ecommerce App

A **Flipkart-inspired** full-stack ecommerce web application built with React, Node.js, Express, and Firebase Authentication.

---

## 📁 Project Structure

```
ecommart/
├── server.js                    ← Express backend entry point
├── package.json                 ← Single package.json for everything
├── .env.example                 ← Environment variable template
├── routes/
│   ├── cart.js                  ← Cart API routes
│   ├── wishlist.js              ← Wishlist API routes
│   └── orders.js                ← Orders API routes
├── public/
│   └── index.html               ← HTML template for React
└── src/
    ├── index.js                 ← React entry point
    ├── App.js                   ← Routes & App wrapper
    ├── App.css                  ← Global Flipkart-like styles
    ├── firebase.js              ← Firebase initialization
    ├── context/
    │   └── AuthContext.js       ← Auth state (user, login, logout)
    ├── components/
    │   ├── Navbar.js            ← Sticky top navbar
    │   ├── Banner.js            ← Hero carousel
    │   ├── ProductCard.js       ← Reusable product card
    │   ├── SkeletonCard.js      ← Loading skeleton
    │   └── ProtectedRoute.js   ← Route guard
    └── pages/
        ├── Home.js              ← Homepage
        ├── Login.js             ← Login
        ├── Register.js          ← Register
        ├── Products.js          ← Product listing + filters
        ├── ProductDetail.js     ← Product detail
        ├── Cart.js              ← Shopping cart
        ├── Wishlist.js          ← Wishlist
        ├── Checkout.js          ← Checkout + dummy payment
        └── Orders.js            ← Order history
```

---

## ⚙️ Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Frontend   | React 18, React Router v6, Bootstrap 5 |
| UI Library | React Bootstrap                     |
| Auth       | Firebase Authentication (Email/Password) |
| Backend    | Node.js + Express                   |
| Storage    | In-Memory (no database needed)      |
| Products   | DummyJSON API (https://dummyjson.com) |
| HTTP       | Axios                               |
| Icons      | React Icons                         |

---

## 🔥 Step 1 — Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click **"Add Project"** → Name it `ecommart` → Continue
3. Disable Google Analytics (optional) → **Create Project**
4. In the left sidebar: **Build → Authentication**
5. Click **"Get Started"** → Enable **Email/Password** provider → Save
6. In the left sidebar: **Project Settings** (gear icon)
7. Scroll to **"Your apps"** → Click **`</>`** (Web)
8. Register the app as `ecommart-web`
9. Copy the `firebaseConfig` object values

---

## 🛠️ Step 2 — Local Setup

### Prerequisites
- Node.js v16+ installed
- npm v8+ installed

### Clone & Install

```bash
# 1. Navigate into the project folder
cd ecommart

# 2. Install ALL dependencies (both React + Express)
npm install
```

### Configure Environment

```bash
# 3. Copy the example env file
cp .env.example .env
```

Open `.env` and fill in your Firebase values:

```env
REACT_APP_FIREBASE_API_KEY=AIzaSy...
REACT_APP_FIREBASE_AUTH_DOMAIN=ecommart-xxxxx.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=ecommart-xxxxx
REACT_APP_FIREBASE_STORAGE_BUCKET=ecommart-xxxxx.appspot.com
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=123456789
REACT_APP_FIREBASE_APP_ID=1:123456789:web:abc123
```

---

## ▶️ Step 3 — Run Locally

```bash
# Run BOTH frontend (port 3000) and backend (port 5000) simultaneously
npm run dev
```

This uses `concurrently` to start both servers.

Open: **http://localhost:3000**

> The React app's `"proxy": "http://localhost:5000"` in `package.json` forwards all `/api` calls to Express.

### Run Separately (if needed):
```bash
# Backend only
npm run server

# Frontend only
npm run client
```

---

## 🧪 Step 4 — Testing Features

### Authentication
1. Open http://localhost:3000
2. You'll be redirected to `/login`
3. Click **"Create Account"** to register
4. Fill name, email, password → register
5. You're now logged in and on the Home page

### Shopping
1. Browse products on **Home** or **/products**
2. Click a product → Product Detail page
3. Click **"Add to Cart"** → item appears in cart icon
4. Click **"❤️"** icon → item goes to Wishlist
5. Go to **Cart** → adjust quantities, see price summary
6. Click **"Place Order"** → go to Checkout

### Checkout (Dummy Payment)
1. Fill in delivery address
2. Enter any dummy card number (e.g. `1234 5678 9012 3456`, expiry `12/26`, CVV `123`)
3. Or select **UPI** or **Cash on Delivery**
4. Click **"Pay ₹xxxx"** → Order Success popup!

### Orders
- Visit **/orders** to see all placed orders with items, total, and delivery info

### Filters
- On **/products** page: filter by category, sort by price/rating/discount

---

## 📡 API Endpoints Reference

All endpoints prefix: `http://localhost:5000/api`

### Cart
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/cart/:userId` | Get all cart items |
| POST | `/cart/:userId` | Add item to cart |
| PUT | `/cart/:userId/:productId` | Update quantity |
| DELETE | `/cart/:userId/:productId` | Remove item |
| DELETE | `/cart/:userId` | Clear entire cart |

### Wishlist
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/wishlist/:userId` | Get wishlist |
| POST | `/wishlist/:userId` | Toggle item (add/remove) |
| DELETE | `/wishlist/:userId/:productId` | Remove item |

### Orders
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/orders/:userId` | Get order history |
| POST | `/orders/:userId` | Place new order |

---

## 🚀 Deployment

### Deploy Backend to Render (Free)

1. Push this project to a GitHub repository
2. Go to [render.com](https://render.com) → Sign up / Login
3. Create a new **Web Service** and connect your GitHub repo
4. Select the `main` branch (or your branch)
5. For **Build Command**, use:

```bash
npm install && npm run build
```

6. For **Start Command**, use:

```bash
npm start
```

7. Add the Firebase environment variables to Render’s dashboard:

- `REACT_APP_FIREBASE_API_KEY`
- `REACT_APP_FIREBASE_AUTH_DOMAIN`
- `REACT_APP_FIREBASE_PROJECT_ID`
- `REACT_APP_FIREBASE_STORAGE_BUCKET`
- `REACT_APP_FIREBASE_MESSAGING_SENDER_ID`
- `REACT_APP_FIREBASE_APP_ID`

8. Deploy the service.

> Note: This repo includes `render.yaml` so Render can auto-detect the service configuration. Fill in your Firebase secrets in Render settings before the first deploy.

3. Click **"New +"** → **"Web Service"**
4. Connect your GitHub repo
5. Configure:
   - **Name:** `ecommart-backend`
   - **Root Directory:** *(leave blank)*
   - **Environment:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
   - **Plan:** Free
6. Under **"Environment Variables"**:
   - `NODE_ENV` = `production`
   - `PORT` = `5000`
7. Click **"Create Web Service"**
8. Wait for deploy → Copy the URL (e.g. `https://ecommart-backend.onrender.com`)

### Deploy Frontend to Vercel (Free)

1. Go to [vercel.com](https://vercel.com) → Sign up / Login
2. Click **"Add New"** → **"Project"**
3. Import your GitHub repository
4. Configure:
   - **Framework Preset:** `Create React App`
   - **Root Directory:** *(leave blank)*
   - **Build Command:** `npm run build`
   - **Output Directory:** `build`
5. Under **"Environment Variables"**, add all your Firebase config:
   - `REACT_APP_FIREBASE_API_KEY` = `your_value`
   - `REACT_APP_FIREBASE_AUTH_DOMAIN` = `your_value`
   - `REACT_APP_FIREBASE_PROJECT_ID` = `your_value`
   - `REACT_APP_FIREBASE_STORAGE_BUCKET` = `your_value`
   - `REACT_APP_FIREBASE_MESSAGING_SENDER_ID` = `your_value`
   - `REACT_APP_FIREBASE_APP_ID` = `your_value`
   - `REACT_APP_API_URL` = `https://ecommart-backend.onrender.com` ← Your Render URL
6. Click **"Deploy"**

### Update Firebase Authorized Domains

After deploying to Vercel:
1. Firebase Console → **Authentication** → **Settings** → **Authorized Domains**
2. Add your Vercel domain: `ecommart.vercel.app`

---

## ⚠️ Important Notes

1. **In-Memory Storage:** Cart, wishlist, and orders are stored in server RAM. They reset when the server restarts. This is intentional for a demo/interview project. For production, swap with MongoDB or PostgreSQL.

2. **Render Free Tier:** Free Render services spin down after 15 minutes of inactivity. The first request after sleep may be slow (30–60 seconds).

3. **Firebase Auth:** Only Email/Password authentication is used. No Firestore or Realtime Database — user data is purely stored in the backend.

4. **DummyJSON API:** Products come from https://dummyjson.com — 100+ products across 20+ categories with real images and pricing.

---

## 🎯 Features Checklist

- [x] User Registration & Login (Firebase Auth)
- [x] Protected Routes
- [x] Home Page with Banner Carousel
- [x] Category Navigation
- [x] Product Listing with Filters & Sorting
- [x] Search Products
- [x] Pagination
- [x] Product Detail Page
- [x] Add to Cart / Update Quantity / Remove
- [x] Add to Wishlist / Toggle
- [x] Price Summary with Discounts
- [x] Checkout with Address Form
- [x] Dummy Payment (Card/UPI/COD)
- [x] Order Placement with Success Modal
- [x] Order History Page
- [x] Loading Skeletons
- [x] Toast Notifications
- [x] Responsive Design (Mobile + Desktop)
- [x] Hover Effects & Animations

---

## 💡 Interview Tips

This project demonstrates:
- **Frontend:** React hooks, React Router v6, Context API, Axios, React Bootstrap
- **Backend:** RESTful API design with Express, in-memory data management
- **Auth:** Firebase Authentication integration
- **UX:** Loading states, error handling, responsive layout, empty states
- **Code Quality:** Component separation, clean code, comments for beginners
