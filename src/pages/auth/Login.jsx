/**
 * Login — User Sign-In Page
 *
 * Capabilities:
 *  - Email & Password login with form validation
 *  - Password show/hide toggle
 *  - Remember me session persistence
 *  - 1-click Demo Account Quick-Login buttons (Farmer, Buyer, Admin)
 *  - Role-based automatic redirect post-login (Farmer -> /farmer, Admin -> /admin, Buyer -> /browse)
 *  - Restores intended destination if redirected by ProtectedRoute
 */

import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth, DEMO_CREDENTIALS } from '../../context/AuthContext';
import './Auth.css';

function Login() {
  const { login, authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // If redirected from a protected route, capture the destination
  const from = location.state?.from || null;
  const redirectMessage = location.state?.message || '';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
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
    if (user.role === 'Farmer') {
      navigate('/farmer', { replace: true });
    } else if (user.role === 'Admin') {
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
      const user = await login(email, password, rememberMe);
      redirectByRole(user);
    } catch (err) {
      setErrorMessage(err.message || 'Login failed. Please try again.');
    }
  };

  // Quick fill helper for presentation/evaluation
  const handleQuickLogin = async (cred) => {
    setEmail(cred.email);
    setPassword(cred.password);
    setFieldErrors({});
    setErrorMessage('');

    try {
      const user = await login(cred.email, cred.password, true);
      redirectByRole(user);
    } catch (err) {
      setErrorMessage(err.message);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        {/* Header */}
        <div className="auth-header">
          <span className="auth-logo-icon">🌾</span>
          <h1>Welcome Back</h1>
          <p>Sign in to access your farmer marketplace account</p>
        </div>

        {redirectMessage && (
          <div className="auth-notice-banner">
            ℹ️ {redirectMessage}
          </div>
        )}

        {errorMessage && (
          <div className="auth-error-banner">
            ⚠️ {errorMessage}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="loginEmail">Email Address</label>
            <input
              id="loginEmail"
              type="email"
              placeholder="e.g. farmer@farmmarket.in"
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
                placeholder="••••••••"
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
            {fieldErrors.password && <span className="field-error-text">{fieldErrors.password}</span>}
          </div>

          <div className="form-row-checkbox">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              <span>Keep me signed in for 2 hours</span>
            </label>
          </div>

          <button
            type="submit"
            className="btn-auth-submit"
            disabled={authLoading}
          >
            {authLoading ? 'Signing in...' : 'Sign In →'}
          </button>
        </form>

        {/* ── 1-Click Evaluation Credentials ── */}
        <div className="demo-credentials-box">
          <div className="demo-cred-title">
            <span>⚡ 1-Click Demo Evaluation Sign-In</span>
          </div>
          <p className="demo-cred-sub">
            Click any role below to instantly log in as a pre-configured sample account:
          </p>
          <div className="demo-cred-buttons">
            {DEMO_CREDENTIALS.map((cred) => (
              <button
                key={cred.role}
                type="button"
                className={`btn-demo-quick ${cred.role.toLowerCase()}`}
                onClick={() => handleQuickLogin(cred)}
                disabled={authLoading}
              >
                <span className="demo-btn-role">
                  {cred.role === 'Farmer' && '👨‍🌾 '}
                  {cred.role === 'Buyer' && '🛒 '}
                  {cred.role === 'Admin' && '🔧 '}
                  {cred.role}
                </span>
                <span className="demo-btn-name">{cred.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Footer Link */}
        <div className="auth-footer">
          Don't have an account yet?{' '}
          <Link to="/register" className="auth-footer-link">
            Create an account
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Login;
