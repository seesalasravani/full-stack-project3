// ============================================================
//  context/AuthContext.js - Authentication Context
//  Provides: user, loading, login, register, logout
//  Uses Firebase Email/Password authentication
// ============================================================

import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
} from 'firebase/auth';
import { auth } from '../firebase';

// Create the context
const AuthContext = createContext(null);

// Custom hook to use auth — import this in any component
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
}

// AuthProvider wraps the entire app in App.js
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);       // Firebase user object
  const [loading, setLoading] = useState(true); // Show spinner while checking auth

  // Register a new user with name, email, password
  async function register(name, email, password) {
    const result = await createUserWithEmailAndPassword(auth, email, password);
    // Save display name to Firebase profile
    await updateProfile(result.user, { displayName: name });
    return result;
  }

  // Login with email and password
  async function login(email, password) {
    return signInWithEmailAndPassword(auth, email, password);
  }

  // Logout
  async function logout() {
    return signOut(auth);
  }

  // Listen for auth state changes (runs once on mount)
  useEffect(() => {
    // Firebase calls this whenever login/logout happens
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false); // Auth check complete
    });

    // Cleanup listener when component unmounts
    return unsubscribe;
  }, []);

  const value = {
    user,
    loading,
    register,
    login,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {/* Don't render children until we know if user is logged in */}
      {!loading && children}
    </AuthContext.Provider>
  );
}
