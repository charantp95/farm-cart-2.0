/**
 * Home — Farm Cart Public Landing Page (13 Sections)
 *
 * Accessible without authentication. Introduces Farm Cart, explains Buyer & Farmer
 * workflows, highlights Hassan service areas, shows verified featured products,
 * and collects real Customer Feedback & Support Requests into Supabase.
 */

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { useCrops } from '../context/CropContext';
import { OFFICIAL_CATEGORIES, HASSAN_SERVICE_AREAS } from '../data/hassanLocations';
import CropMedia from '../components/CropMedia';
import FarmCartLogo from '../components/FarmCartLogo';
import GlassCard from '../components/GlassCard';
import './Home.css';

function Home() {
  const { crops } = useCrops();

  // Live approved customer feedback from Supabase
  const [approvedFeedback, setApprovedFeedback] = useState([]);
  const [fbName, setFbName] = useState('');
  const [fbRating, setFbRating] = useState(5);
  const [fbTitle, setFbTitle] = useState('');
  const [fbText, setFbText] = useState('');
  const [fbStatus, setFbStatus] = useState('');

  // Support request form state
  const [supName, setSupName] = useState('');
  const [supEmail, setSupEmail] = useState('');
  const [supCategory, setSupCategory] = useState('Order & Delivery');
  const [supMessage, setSupMessage] = useState('');
  const [supStatus, setSupStatus] = useState('');

  useEffect(() => {
    if (!supabase) return;
    supabase
      .from('feedback')
      .select('*')
      .eq('moderation_status', 'approved')
      .order('created_at', { ascending: false })
      .limit(6)
      .then(({ data }) => {
        if (Array.isArray(data)) setApprovedFeedback(data);
      });
  }, []);

  const featuredProducts = crops.slice(0, 4);

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    setFbStatus('');
    if (!fbName.trim() || !fbText.trim()) {
      setFbStatus('error:Please enter your name and feedback message.');
      return;
    }

    if (!supabase) {
      setFbStatus('error:Connect Supabase in .env to store customer feedback.');
      return;
    }

    const { error } = await supabase.from('feedback').insert({
      customer_name: fbName.trim(),
      rating: fbRating,
      review_title: fbTitle.trim() || null,
      feedback_text: fbText.trim(),
      moderation_status: 'pending',
    });

    if (error) {
      setFbStatus(`error:${error.message}`);
      return;
    }

    setFbName('');
    setFbTitle('');
    setFbText('');
    setFbRating(5);
    setFbStatus('success:Thank you! Your feedback has been submitted for admin review.');
  };

  const handleSupportSubmit = async (e) => {
    e.preventDefault();
    setSupStatus('');
    if (!supName.trim() || !supEmail.trim() || !supMessage.trim()) {
      setSupStatus('error:Please complete your name, email, and message.');
      return;
    }

    if (!supabase) {
      setSupStatus('error:Connect Supabase in .env to store support requests.');
      return;
    }

    const { error } = await supabase.from('support_requests').insert({
      name: supName.trim(),
      email: supEmail.trim(),
      issue_category: supCategory,
      message: supMessage.trim(),
      status: 'open',
    });

    if (error) {
      setSupStatus(`error:${error.message}`);
      return;
    }

    setSupName('');
    setSupEmail('');
    setSupMessage('');
    setSupStatus('success:Support request received (Status: Open). Our team will review it shortly.');
  };

  return (
    <div className="home-landing">
      {/* ── 1. HERO SECTION ── */}
      <section className="landing-hero-wrap">
        <GlassCard className="landing-hero-card" variant="strong">
          <div className="hero-farm-overlay" />
          <div className="hero-inner-grid">
            <div className="hero-text-col">
              <div className="hero-brand-row">
                <FarmCartLogo size="md" showWordmark />
                <span className="hero-region-pill">📍 Hassan District, Karnataka</span>
              </div>

              <h1 className="landing-hero-title">
                From Our Farms to Your Home.
              </h1>

              <p className="landing-hero-desc">
                Discover fresh agricultural products directly from local farmers. Shop
                vegetables, fruits, dairy products, grains and more while supporting the
                people who grow your food.
              </p>

              <div className="landing-hero-actions">
                <Link to="/login" className="btn-hero btn-hero-primary">
                  Sign In
                </Link>
                <Link to="/register" className="btn-hero btn-hero-amber">
                  Create Account
                </Link>
                <a href="#about-farm-cart" className="btn-hero btn-hero-glass">
                  Explore Farm Cart ↓
                </a>
              </div>
            </div>

            <div className="hero-visual-col">
              <GlassCard className="hero-logo-pod" variant="soft-green" floating>
                <FarmCartLogo size="hero" />
                <p className="hero-pod-tagline">
                  Direct Farmer-to-Customer Agricultural Commerce
                </p>
              </GlassCard>
            </div>
          </div>
        </GlassCard>
      </section>

      {/* ── 2. ABOUT FARM CART ── */}
      <section id="about-farm-cart" className="landing-section">
        <div className="section-container">
          <GlassCard className="about-glass-card">
            <span className="section-eyebrow">About Farm Cart</span>
            <h2>Connecting Local Growers Directly With Households</h2>
            <p>
              Farm Cart bridges regional farmers and local consumers in Hassan and nearby
              towns. By removing unnecessary middlemen, farmers earn fair value for
              verified harvests while families receive transparent pricing, fresh dairy
              subscriptions, and traceable farm-gate produce.
            </p>
          </GlassCard>
        </div>
      </section>

      {/* ── 3. HOW FARM CART WORKS ── */}
      <section className="landing-section">
        <div className="section-container">
          <h2 className="landing-section-title">How Farm Cart Works</h2>
          <div className="how-grid-2col">
            <GlassCard className="how-card" hoverable>
              <h3>🛒 For Buyers</h3>
              <ol className="how-steps-list">
                <li>Register with your Hassan area delivery address</li>
                <li>Browse verified agricultural products across 10 categories</li>
                <li>Add products or milk subscriptions to your cart</li>
                <li>Checkout and confirm delivery details</li>
                <li>Select UPI (manual UTR verification) or Cash on Delivery</li>
                <li>Track your 9-stage order timeline to your doorstep</li>
              </ol>
            </GlassCard>

            <GlassCard className="how-card" hoverable>
              <h3>👨‍🌾 For Farmers</h3>
              <ol className="how-steps-list">
                <li>Register as a Farmer with your farm details</li>
                <li>Complete your farm profile and food-safety details</li>
                <li>Receive verification approval from Super Admin</li>
                <li>Upload real product photographs and set prices</li>
                <li>Manage live inventory and minimum/maximum order limits</li>
                <li>Receive, pack, and dispatch customer orders</li>
              </ol>
            </GlassCard>
          </div>
        </div>
      </section>

      {/* ── 4. PRODUCT CATEGORIES (10 Official Categories) ── */}
      <section className="landing-section">
        <div className="section-container">
          <h2 className="landing-section-title">Product Categories</h2>
          <div className="categories-grid-10">
            {OFFICIAL_CATEGORIES.map((cat) => (
              <Link
                key={cat}
                to={`/browse?category=${encodeURIComponent(cat)}`}
                className="category-glass-tile"
              >
                <span className="cat-tile-name">{cat}</span>
                <span className="cat-tile-arrow">Explore →</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── 5, 6, 7. WHY CHOOSE FARM CART + FARMER & BUYER BENEFITS ── */}
      <section className="landing-section">
        <div className="section-container">
          <h2 className="landing-section-title">Why Choose Farm Cart?</h2>
          <div className="benefits-grid-3col">
            <GlassCard className="benefit-card" hoverable>
              <span className="benefit-tag">Marketplace Trust</span>
              <h3>Verified Producers & Transparent Pricing</h3>
              <p>
                Every farmer account is reviewed by the Super Admin before listing, and all
                manual UPI payments and settlements are transparently tracked.
              </p>
            </GlassCard>

            <GlassCard className="benefit-card" hoverable>
              <span className="benefit-tag">Benefits for Farmers</span>
              <h3>Fair Margins & Direct Settlements</h3>
              <p>
                Farmers control their own prices, stock levels, and fulfillment timelines
                while viewing clear order earnings and settlement history.
              </p>
            </GlassCard>

            <GlassCard className="benefit-card" hoverable>
              <span className="benefit-tag">Benefits for Buyers</span>
              <h3>Fresh Produce & Daily Milk Plans</h3>
              <p>
                Shop farm-fresh essentials, compare products side by side, subscribe to
                daily milk delivery, and track orders in real time.
              </p>
            </GlassCard>
          </div>
        </div>
      </section>

      {/* ── 8. FRESH NEAR YOU (Hassan, Karnataka Service Areas) ── */}
      <section className="landing-section">
        <div className="section-container">
          <GlassCard className="hassan-zone-card" variant="soft-green">
            <div className="hassan-zone-header">
              <div>
                <span className="section-eyebrow">📍 Fresh Near You</span>
                <h2>Serving Hassan & Nearby Towns</h2>
                <p>
                  Delivery is currently focused exclusively across Hassan district towns to
                  ensure farm-gate freshness and reliable local fulfillment.
                </p>
              </div>
              <Link to="/nearby" className="btn-hero btn-hero-primary">
                Check Nearby Areas →
              </Link>
            </div>
            <div className="hassan-towns-grid">
              {HASSAN_SERVICE_AREAS.map((area) => (
                <div key={area.town} className="hassan-town-pill">
                  <strong>{area.town}</strong>
                  <span>PIN {area.pinCodes.join(', ')}</span>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      </section>

      {/* ── 9. FEATURED AGRICULTURAL PRODUCTS ── */}
      <section className="landing-section">
        <div className="section-container">
          <div className="section-header-flex">
            <h2 className="landing-section-title">Featured Agricultural Products</h2>
            <Link to="/browse" className="section-link-all">
              Shop All Products →
            </Link>
          </div>

          {featuredProducts.length > 0 ? (
            <div className="featured-products-grid">
              {featuredProducts.map((product) => (
                <GlassCard key={product.id} className="featured-prod-card" hoverable>
                  <div className="featured-prod-media">
                    <CropMedia crop={product} />
                  </div>
                  <div className="featured-prod-body">
                    <span className="featured-cat">{product.category}</span>
                    <h3>{product.name}</h3>
                    <p className="featured-meta">
                      {product.farmer} · {product.farmLocation}
                    </p>
                    <div className="featured-price-row">
                      <strong>
                        ₹{product.price}/{product.unit}
                      </strong>
                      <Link to="/browse" className="btn-view-item">
                        View →
                      </Link>
                    </div>
                  </div>
                </GlassCard>
              ))}
            </div>
          ) : (
            <GlassCard className="empty-db-card">
              <p>
                No verified products are listed in the database yet. Once approved farmers
                or the Super Admin publish products, they will appear here.
              </p>
            </GlassCard>
          )}
        </div>
      </section>

      {/* ── 10. CUSTOMER FEEDBACK (Live DB Submission + Moderation) ── */}
      <section className="landing-section">
        <div className="section-container">
          <h2 className="landing-section-title">Customer Feedback</h2>
          <div className="feedback-split-grid">
            <GlassCard className="feedback-form-card">
              <h3>Share Your Experience</h3>
              <form onSubmit={handleFeedbackSubmit} className="landing-form">
                <input
                  type="text"
                  placeholder="Your Name *"
                  value={fbName}
                  onChange={(e) => setFbName(e.target.value)}
                />
                <div className="star-rating-row">
                  <span>Rating:</span>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      className={`star-btn ${star <= fbRating ? 'active' : ''}`}
                      onClick={() => setFbRating(star)}
                      aria-label={`Rate ${star} stars`}
                    >
                      ★
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  placeholder="Review Title (Optional)"
                  value={fbTitle}
                  onChange={(e) => setFbTitle(e.target.value)}
                />
                <textarea
                  rows="3"
                  placeholder="Write your feedback *"
                  value={fbText}
                  onChange={(e) => setFbText(e.target.value)}
                />
                {fbStatus && (
                  <p className={`form-status ${fbStatus.startsWith('error:') ? 'err' : 'ok'}`}>
                    {fbStatus.replace(/^(error:|success:)/, '')}
                  </p>
                )}
                <button type="submit" className="btn-hero btn-hero-primary">
                  Submit Feedback
                </button>
              </form>
            </GlassCard>

            <GlassCard className="feedback-list-card">
              <h3>Verified Customer Reviews</h3>
              {approvedFeedback.length > 0 ? (
                <div className="reviews-stack">
                  {approvedFeedback.map((fb) => (
                    <div key={fb.id} className="review-item">
                      <div className="review-top">
                        <strong>{fb.customer_name}</strong>
                        <span className="review-stars">{'★'.repeat(fb.rating)}</span>
                      </div>
                      {fb.review_title && <div className="review-title">{fb.review_title}</div>}
                      <p>{fb.feedback_text}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="empty-muted">
                  No admin-approved customer reviews yet. Submitted feedback appears here
                  after Super Admin moderation.
                </p>
              )}
            </GlassCard>
          </div>
        </div>
      </section>

      {/* ── 11. FARMER APPRECIATION SECTION ── */}
      <section className="landing-section">
        <div className="section-container">
          <GlassCard className="appreciation-card" variant="soft-green">
            <span className="section-eyebrow">🌾 Farmer Appreciation</span>
            <h2>Honoring the Hands Behind Every Harvest</h2>
            <p>
              Every vegetable, fruit, grain, and bottle of fresh milk on Farm Cart reflects
              months of care from Hassan&rsquo;s farming families. Farm Cart is built to give
              local growers direct market access, transparent settlements, and lasting respect.
            </p>
          </GlassCard>
        </div>
      </section>

      {/* ── 12. CONTACT AND SUPPORT ── */}
      <section id="contact-support" className="landing-section">
        <div className="section-container">
          <h2 className="landing-section-title">Contact & Support</h2>
          <div className="support-split-grid">
            <GlassCard className="support-info-card">
              <h3>Reach Farm Cart Support</h3>
              <p>
                Need help with an order, UPI UTR verification, farmer onboarding, or Hassan
                delivery coverage? Send a support request and track its status.
              </p>
              <div className="support-meta-list">
                <div>
                  <strong>Service Region:</strong> Hassan District, Karnataka
                </div>
                <div>
                  <strong>Support Email:</strong> support@farmcart.in
                </div>
                <div>
                  <strong>Hours:</strong> Mon–Sat, 7:00 AM – 8:00 PM
                </div>
              </div>
            </GlassCard>

            <GlassCard className="support-form-card">
              <h3>Submit a Support Request</h3>
              <form onSubmit={handleSupportSubmit} className="landing-form">
                <input
                  type="text"
                  placeholder="Your Name *"
                  value={supName}
                  onChange={(e) => setSupName(e.target.value)}
                />
                <input
                  type="email"
                  placeholder="Email Address *"
                  value={supEmail}
                  onChange={(e) => setSupEmail(e.target.value)}
                />
                <select value={supCategory} onChange={(e) => setSupCategory(e.target.value)}>
                  <option value="Order & Delivery">Order & Delivery</option>
                  <option value="UPI / Payment Verification">UPI / Payment Verification</option>
                  <option value="Farmer Account Approval">Farmer Account Approval</option>
                  <option value="Milk Subscription">Milk Subscription</option>
                  <option value="General Inquiry">General Inquiry</option>
                </select>
                <textarea
                  rows="3"
                  placeholder="Describe your issue *"
                  value={supMessage}
                  onChange={(e) => setSupMessage(e.target.value)}
                />
                {supStatus && (
                  <p className={`form-status ${supStatus.startsWith('error:') ? 'err' : 'ok'}`}>
                    {supStatus.replace(/^(error:|success:)/, '')}
                  </p>
                )}
                <button type="submit" className="btn-hero btn-hero-amber">
                  Submit Support Request
                </button>
              </form>
            </GlassCard>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;
