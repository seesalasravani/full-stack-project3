// ============================================================
//  pages/Login.js - User Login Page
// ============================================================

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }

    setLoading(true);
    try {
      await login(email, password);
      navigate('/'); // Redirect to Home after login
    } catch (err) {
      // Map Firebase error codes to friendly messages
      switch (err.code) {
        case 'auth/user-not-found':
          setError('No account found with this email.');
          break;
        case 'auth/wrong-password':
          setError('Incorrect password. Please try again.');
          break;
        case 'auth/invalid-email':
          setError('Invalid email address.');
          break;
        case 'auth/too-many-requests':
          setError('Too many failed attempts. Please try again later.');
          break;
        default:
          setError('Login failed. Please check your credentials.');
      }
    }
    setLoading(false);
  }

  return (
    <div className="auth-page">
      <div className="auth-container">

        {/* Left Panel — Branding */}
        <div className="auth-left">
          <h2>Login to EcomMart</h2>
          <p>
            Get access to your Orders, Wishlist and the best deals across India!
          </p>
          <div className="auth-illustration">🛒</div>
        </div>

        {/* Right Panel — Login Form */}
        <div className="auth-right">
          <h3>Welcome Back!</h3>

          {/* Error Alert */}
          {error && (
            <div style={{
              background: '#fff0f0',
              border: '1px solid #ffcccc',
              borderRadius: 4,
              padding: '10px 14px',
              marginBottom: 16,
              color: '#c00',
              fontSize: '0.85rem',
              fontWeight: 600,
            }}>
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleLogin}>
            {/* Email */}
            <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#878787', display: 'block', marginBottom: 4 }}>
              EMAIL ADDRESS
            </label>
            <input
              type="email"
              placeholder="Enter your email"
              className="auth-input"
              value={email}
              onChange={e => setEmail(e.target.value)}
              autoComplete="email"
            />

            {/* Password */}
            <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#878787', display: 'block', marginBottom: 4 }}>
              PASSWORD
            </label>
            <input
              type="password"
              placeholder="Enter your password"
              className="auth-input"
              value={password}
              onChange={e => setPassword(e.target.value)}
              autoComplete="current-password"
            />

            <p className="auth-terms">
              By continuing, you agree to EcomMart's{' '}
              <strong>Terms of Use</strong> and <strong>Privacy Policy</strong>.
            </p>

            {/* Login Button */}
            <button type="submit" className="auth-submit-btn" disabled={loading}>
              {loading ? '⏳ Logging in...' : 'Login'}
            </button>
          </form>

          <div className="auth-divider">OR</div>

          {/* Register Link */}
          <p style={{ textAlign: 'center', fontSize: '0.85rem', marginBottom: 12, color: '#878787' }}>
            New to EcomMart?
          </p>
          <Link to="/register" style={{ textDecoration: 'none' }}>
            <button className="auth-link-btn">Create Account</button>
          </Link>

          {/* Demo hint */}
          <div style={{
            marginTop: 20,
            padding: '10px 14px',
            background: '#f8f9ff',
            borderRadius: 6,
            border: '1px solid #e0e8ff',
            fontSize: '0.78rem',
            color: '#555',
          }}>
            💡 <strong>First time?</strong> Create an account above — it takes 30 seconds!
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
