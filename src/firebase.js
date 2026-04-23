// ============================================================
//  firebase.js - Firebase Configuration
//  IMPORTANT: Replace values with your actual Firebase config!
//  Get it from: Firebase Console → Project Settings → SDK setup
// ============================================================

import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

// 🔴 REPLACE THESE VALUES WITH YOUR FIREBASE CONFIG
const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY || "YOUR_API_KEY",
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN || "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID || "YOUR_PROJECT_ID",
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET || "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID || "YOUR_SENDER_ID",
  appId: process.env.REACT_APP_FIREBASE_APP_ID || "YOUR_APP_ID",
};

// Initialize Firebase App
const app = initializeApp(firebaseConfig);

// Export auth instance — this is what we use throughout the app
export const auth = getAuth(app);

export default app;
