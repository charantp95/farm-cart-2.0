/**
 * ForgotPassword — Password Reset Simulation Page
 *
 * Simulates requesting a password reset email for educational demo purposes.
 */

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Auth.css';

function ForgotPassword() {
  const { requestPasswordReset, authLoading } = useAuth();
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !/\S+@\S+\.\S+/.test(email)) {
      setError('Please provide a valid email address.');
      return;
    }

    try {
      await requestPasswordReset(email.trim());
      setSubmitted(true);
    } catch (err) {
      setError(err.message || 'Failed to request password reset.');
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <span className="auth-logo-icon">🔑</span>
          <h1>Reset Password</h1>
          <p>Enter your registered email to receive simulated reset instructions</p>
        </div>

        {error && <div className="auth-error-banner">⚠️ {error}</div>}

        {submitted ? (
          <div className="reset-success-box">
            <span className="reset-success-icon">📬</span>
            <h3>Reset Instructions Dispatched (Demo)</h3>
            <p>
              In a production system connected to Supabase Auth or an SMTP server, a secure
              one-time token link would be emailed to <strong>{email}</strong>.
            </p>
            <p className="reset-hint">
              For this college demo, all predefined sample accounts accept the password{' '}
              <code>password123</code>.
            </p>
            <Link to="/login" className="btn-auth-submit btn-back-login">
              ← Return to Sign In
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label htmlFor="resetEmail">Registered Email Address</label>
              <input
                id="resetEmail"
                type="email"
                placeholder="e.g. farmer@farmmarket.in"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
            </div>

            <button
              type="submit"
              className="btn-auth-submit"
              disabled={authLoading}
            >
              {authLoading ? 'Sending Instructions...' : 'Send Password Reset Link →'}
            </button>

            <div className="auth-footer">
              Remembered your credentials?{' '}
              <Link to="/login" className="auth-footer-link">
                Sign In
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default ForgotPassword;
