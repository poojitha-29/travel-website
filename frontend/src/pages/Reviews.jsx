
import React, { useEffect, useState } from 'react';
import { getReviews, createReview } from '../services/api.js';
import './Reviews.css';

const initialForm = {
  name: '',
  phone: '',
  email: '',
  rating: 5,
  comment: '',
};

const Reviews = () => {
  const [reviews, setReviews] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadReviews = async () => {
    try {
      const res = await getReviews();
      setReviews(Array.isArray(res.data) ? res.data : []);
      setError('');
    } catch {
      setError('Unable to load reviews right now.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReviews();
  }, []);

  const updateField = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const submitReview = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');

    const phone = form.phone.replace(/\D/g, '');

    if (!/^[6-9]\d{9}$/.test(phone)) {
      setError('Enter a valid 10-digit Indian mobile number.');
      return;
    }

    if (form.comment.trim().length < 5) {
      setError('Please write at least 5 characters.');
      return;
    }

    setSubmitting(true);

    try {
      await createReview({
        ...form,
        phone,
        email: form.email.trim() || null,
        name: form.name.trim(),
        comment: form.comment.trim(),
        rating: Number(form.rating),
      });

      setForm(initialForm);
      setMessage('Thank you! Your review has been submitted.');
      await loadReviews();
    } catch (e) {
      setError(
        e?.response?.data?.detail ||
        'Could not submit your review. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const averageRating = reviews.length
    ? reviews.reduce(
        (sum, review) => sum + Number(review.rating || 0), 0
      ) / reviews.length
    : 0;

  return (
    <main className="reviews-page">

      {/* HERO */}
      <section className="reviews-hero">
        <div className="reviews-hero-inner">
          <span className="reviews-eyebrow">
            TRAVELLER EXPERIENCES
          </span>

          <h1>Every Journey Has a Story.</h1>

          <p>
            Discover the experiences, memories and moments
            shared by travellers who explored the world with us.
          </p>

          <a href="#share-review" className="reviews-hero-button">
            Share Your Experience <span>↗</span>
          </a>
        </div>
      </section>

      {/* REVIEWS */}
      <section className="reviews-content">

        <div className="reviews-heading">
          <div>
            <span className="reviews-eyebrow">
              WORDS FROM OUR TRAVELLERS
            </span>
            <h2>What Our Travellers Say</h2>
            <p>Experiences that make every journey worthwhile.</p>
          </div>

          {reviews.length > 0 && (
            <div className="reviews-rating-summary">
              <div className="rating-top">
                <strong>{averageRating.toFixed(1)}</strong>
                <span className="reviews-gold-stars">★★★★★</span>
              </div>
              <span>
                Based on {reviews.length} traveller
                {reviews.length === 1 ? '' : ' reviews'}
              </span>
            </div>
          )}
        </div>

        {error && (
          <p className="reviews-feedback reviews-error" role="alert">
            {error}
          </p>
        )}

        {message && (
          <p className="reviews-feedback reviews-success" role="status">
            {message}
          </p>
        )}

        {loading ? (
          <div className="reviews-empty">
            Loading traveller experiences...
          </div>
        ) : reviews.length === 0 ? (
          <div className="reviews-empty">
            <h3>Be our first traveller to share a story!</h3>
            <p>Your experience could inspire someone's next journey.</p>
          </div>
        ) : (
          <div className="reviews-grid">
            {reviews.map((review) => {
              const rating = Math.min(
                5,
                Math.max(0, Number(review.rating) || 0)
              );

              return (
                <article className="review-card" key={review.id}>

                  <div className="review-card-top">
                    <span className="reviews-gold-stars"
                      aria-label={`${rating} out of 5 stars`}>
                      {'★'.repeat(rating)}
                      {'☆'.repeat(5 - rating)}
                    </span>
                    <span className="review-quote-mark">“</span>
                  </div>

                  <p className="review-card-comment">
                    {review.comment}
                  </p>

                  <div className="review-card-author">
                    <strong>{review.name || 'Traveller'}</strong>
                    <span>Verified traveller experience</span>
                  </div>

                </article>
              );
            })}
          </div>
        )}

        {/* SHARE REVIEW */}
        <section className="reviews-form-section" id="share-review">

          <div className="reviews-form-intro">
            <span className="reviews-eyebrow">
              YOUR STORY MATTERS
            </span>

            <h2>Travelled With Us?</h2>

            <p>
              We'd love to hear about your experience.
              Share your feedback and help fellow travellers
              plan their next memorable holiday.
            </p>

            <div className="reviews-privacy-note">
              Your phone number and email remain private
              and will never be displayed alongside your review.
            </div>
          </div>

          <div className="reviews-form-card">
            <h3>Share Your Experience</h3>
            <p className="reviews-form-subtitle">
              Fields marked * are required.
            </p>

            <form onSubmit={submitReview}>
              <div className="reviews-form-grid">

                <div className="reviews-field">
                  <label htmlFor="review-name">Your name *</label>
                  <input
                    id="review-name"
                    value={form.name}
                    onChange={e => updateField('name', e.target.value)}
                    placeholder="Enter your name"
                    autoComplete="name"
                    maxLength={100}
                    required
                  />
                </div>

                <div className="reviews-field">
                  <label htmlFor="review-phone">Phone number *</label>
                  <input
                    id="review-phone"
                    type="tel"
                    value={form.phone}
                    onChange={e => updateField('phone', e.target.value)}
                    placeholder="10-digit mobile number"
                    autoComplete="tel-national"
                    inputMode="numeric"
                    maxLength={10}
                    pattern="[6-9][0-9]{9}"
                    required
                  />
                </div>

                <div className="reviews-field reviews-field-full">
                  <label htmlFor="review-email">
                    Email address (optional)
                  </label>
                  <input
                    id="review-email"
                    type="email"
                    value={form.email}
                    onChange={e => updateField('email', e.target.value)}
                    placeholder="you@example.com"
                    maxLength={254}
                  />
                </div>

                <div className="reviews-field reviews-field-full">
                  <label htmlFor="review-rating">Your rating *</label>
                  <select
                    id="review-rating"
                    value={form.rating}
                    onChange={e => updateField('rating', Number(e.target.value))}
                    required
                  >
                    <option value={5}>★★★★★ — Excellent</option>
                    <option value={4}>★★★★☆ — Very good</option>
                    <option value={3}>★★★☆☆ — Good</option>
                    <option value={2}>★★☆☆☆ — Fair</option>
                    <option value={1}>★☆☆☆☆ — Needs improvement</option>
                  </select>
                </div>

                <div className="reviews-field reviews-field-full">
                  <label htmlFor="review-comment">Your review *</label>
                  <textarea
                    id="review-comment"
                    value={form.comment}
                    onChange={e => updateField('comment', e.target.value)}
                    placeholder="Tell us about your trip and favourite memories..."
                    rows={4}
                    minLength={5}
                    maxLength={3000}
                    required
                  />
                </div>

              </div>

              <button
                className="reviews-submit-button"
                type="submit"
                disabled={submitting}
              >
                {submitting ? 'Submitting...' : 'Submit Your Review ↗'}
              </button>
            </form>
          </div>
        </section>

      </section>
    </main>
  );
};

export default Reviews;
