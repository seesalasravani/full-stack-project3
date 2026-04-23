// ============================================================
//  pages/Register.js - User Registration Page
// ============================================================

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleRegister(e) {
    e.preventDefault();
    setError('');

    // Basic validation
    if (!name.trim()) { setError('Please enter your full name.'); return; }
    if (!email) { setError('Please enter your email.'); return; }
    if (password.length < 6) { setError('Password must be at least 6 characters.'); return; }
    if (password !== confirmPassword) { setError('Passwords do not match.'); return; }

    setLoading(true);
    try {
      await register(name.trim(), email, password);
      navigate('/'); // Redirect to Home after registration
    } catch (err) {
      switch (err.code) {
        case 'auth/email-already-in-use':
          setError('An account with this email already exists. Please login.');
          break;
        case 'auth/invalid-email':
          setError('Invalid email address.');
          break;
        case 'auth/weak-password':
          setError('Password is too weak. Use at least 6 characters.');
          break;
        default:
          setError('Registration failed. Please try again.');
      }
    }
    setLoading(false);
  }

  return (
    <div className="auth-page">
      <div className="auth-container">

        {/* Left Panel — Branding */}
        <div className="auth-left">
          <h2>Looks like you're new here!</h2>
          <p>
            Sign up to get started. Enjoy exclusive deals, track your orders
            and save your favourite items.
          </p>
          <div className="auth-illustration">🎉</div>
        </div>

        {/* Right Panel — Register Form */}
        <div className="auth-right">
          <h3>Create Account</h3>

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

          <form onSubmit={handleRegister}>
            {/* Full Name */}
            <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#878787', display: 'block', marginBottom: 4 }}>
              FULL NAME
            </label>
            <input
              type="text"
              placeholder="Enter your full name"
              className="auth-input"
              value={name}
              onChange={e => setName(e.target.value)}
              autoComplete="name"
            />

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
              placeholder="At least 6 characters"
              className="auth-input"
              value={password}
              onChange={e => setPassword(e.target.value)}
              autoComplete="new-password"
            />

            {/* Confirm Password */}
            <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#878787', display: 'block', marginBottom: 4 }}>
              CONFIRM PASSWORD
            </label>
            <input
              type="password"
              placeholder="Re-enter your password"
              className="auth-input"
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
            />

            <p className="auth-terms">
              By creating an account, you agree to EcomMart's{' '}
              <strong>Terms of Use</strong> and <strong>Privacy Policy</strong>.
            </p>

            {/* Register Button */}
            <button type="submit" className="auth-submit-btn" disabled={loading}>
              {loading ? '⏳ Creating account...' : 'Create Account'}
            </button>
          </form>

          <div className="auth-divider">Already have an account?</div>

          {/* Login Link */}
          <Link to="/login" style={{ textDecoration: 'none' }}>
            <button className="auth-link-btn">Login</button>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Register;
