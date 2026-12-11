/**
 * Login — Farm Cart Authentication Page
 *
 * Features:
 *  - Session-only sign-in (no Remember Me persistence)
 *  - No hardcoded passwords or demo credentials
 *  - Password visibility toggle and role-based portal routing
 */

import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import FarmCartLogo from '../../components/FarmCartLogo';
import './Auth.css';

function Login() {
  const { login, authLoading, supabaseReady } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from || null;
  const redirectMessage = location.state?.message || '';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const validate = () => {
    const errs = {};
    if (!email.trim()) {
      errs.email = 'Email address is required.';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      errs.email = 'Please enter a valid email address.';
    }

    if (!password) {
      errs.password = 'Password is required.';
    } else if (password.length < 6) {
      errs.password = 'Password must be at least 6 characters.';
    }

    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const redirectByRole = (user) => {
    if (from) {
      navigate(from, { replace: true });
      return;
    }
    const role = String(user?.role || '').toLowerCase();
    if (role === 'farmer') {
      navigate('/farmer', { replace: true });
    } else if (role === 'admin') {
      navigate('/admin', { replace: true });
    } else {
      navigate('/browse', { replace: true });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    if (!validate()) return;

    try {
      const user = await login(email, password);
      redirectByRole(user);
    } catch (err) {
      setErrorMessage(err.message || 'Sign in failed. Please check your credentials.');
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo-wrap">
            <FarmCartLogo size="lg" />
          </div>
          <h1>Sign In to Farm Cart</h1>
          <p>Access your Buyer, Farmer, or Super Admin portal</p>
        </div>

        {!supabaseReady && (
          <div className="auth-notice-banner">
            ℹ️ Database connection pending: Add <code>VITE_SUPABASE_URL</code> and{' '}
            <code>VITE_SUPABASE_ANON_KEY</code> to <code>.env</code> to activate live sign-in.
          </div>
        )}

        {redirectMessage && (
          <div className="auth-notice-banner">ℹ️ {redirectMessage}</div>
        )}

        {errorMessage && (
          <div className="auth-error-banner">⚠️ {errorMessage}</div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="loginEmail">Email Address</label>
            <input
              id="loginEmail"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={fieldErrors.email ? 'input-error' : ''}
              autoComplete="email"
            />
            {fieldErrors.email && <span className="field-error-text">{fieldErrors.email}</span>}
          </div>

          <div className="form-group">
            <div className="label-with-link">
              <label htmlFor="loginPassword">Password</label>
              <Link to="/forgot-password" className="auth-link-small">
                Forgot password?
              </Link>
            </div>
            <div className="password-input-wrap">
              <input
                id="loginPassword"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={fieldErrors.password ? 'input-error' : ''}
                autoComplete="current-password"
              />
              <button
                type="button"
                className="btn-toggle-pw"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>
            {fieldErrors.password && (
              <span className="field-error-text">{fieldErrors.password}</span>
            )}
          </div>

          <p className="session-policy-note">
            🔒 For security, sessions apply only to your current browser session.
          </p>

          <button type="submit" className="btn-auth-submit" disabled={authLoading}>
            {authLoading ? 'Signing In...' : 'Sign In →'}
          </button>
        </form>

        <div className="auth-footer">
          New to Farm Cart?{' '}
          <Link to="/register" className="auth-footer-link">
            Create an Account
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Login;
