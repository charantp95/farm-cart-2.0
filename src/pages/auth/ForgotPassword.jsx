/**
 * ForgotPassword — Supabase Password Reset Flow
 */

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import FarmCartLogo from '../../components/FarmCartLogo';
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
      setError(err.message || 'Failed to send password reset email.');
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo-wrap">
            <FarmCartLogo size="md" />
          </div>
          <h1>Reset Password</h1>
          <p>Enter your registered Farm Cart email to receive a reset link</p>
        </div>

        {error && <div className="auth-error-banner">⚠️ {error}</div>}

        {submitted ? (
          <div className="reset-success-box">
            <span className="reset-success-icon">📬</span>
            <h3>Password Reset Email Sent</h3>
            <p>
              If an account exists for <strong>{email}</strong>, a secure reset link has
              been sent to your inbox.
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
                placeholder="you@example.com"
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
              {authLoading ? 'Sending Link...' : 'Send Password Reset Link →'}
            </button>

            <div className="auth-footer">
              Remembered your password?{' '}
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
