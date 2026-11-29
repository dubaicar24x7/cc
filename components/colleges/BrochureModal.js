'use client';

import { useEffect, useState } from 'react';
import './BrochureModal.css';

const STREAM_OPTIONS = [
  'B.Tech / Engineering',
  'MBA / PGDM',
  'MBBS / Medical',
  'BA LLB / Law',
  'BCA / MCA & IT',
];

export default function BrochureModal({ college, onClose }) {
  const [fullName, setFullName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [stream, setStream] = useState(college?.streamLabel || STREAM_OPTIONS[0]);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!college) return;
    setStream(college.streamLabel || STREAM_OPTIONS[0]);
    setSubmitted(false);

    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        onClose();
      }
    }

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [college, onClose]);

  if (!college) return null;

  function handleSubmit(e) {
    e.preventDefault();
    if (!fullName.trim() || whatsapp.trim().length < 10 || !email.trim()) return;
    setSubmitted(true);
  }

  function handleBackdropClick(e) {
    if (e.target === e.currentTarget) {
      onClose();
    }
  }

  return (
    <div
      className="brochure-backdrop-custom"
      role="dialog"
      aria-modal="true"
      aria-labelledby="brochureModalTitle"
      onClick={handleBackdropClick}
    >
      <div className="brochure-modal-card">
        <div className="brochure-modal-header d-flex justify-content-between align-items-start gap-3">
          <div>
            <h5 id="brochureModalTitle" className="fw-bold mb-1 text-white">
              Get Brochure - {college.name}
            </h5>
            <p className="small mb-0 text-light opacity-90">
              Free official admission brochure &amp; expert advice directly on WhatsApp
            </p>
          </div>
          <button
            type="button"
            className="brochure-close-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            <i className="bi bi-x-lg"></i>
          </button>
        </div>

        <div className="p-4">
          {submitted ? (
            <div className="text-center py-3">
              <div
                className="mx-auto mb-3 d-inline-flex align-items-center justify-content-center rounded-circle"
                style={{
                  width: '56px',
                  height: '56px',
                  background: '#dcfce7',
                  color: '#15803d',
                  fontSize: '1.6rem',
                }}
              >
                <i className="bi bi-check-circle-fill"></i>
              </div>
              <h6 className="fw-bold mb-1" style={{ color: '#0b2545' }}>
                Brochure &amp; Counseling Request Sent!
              </h6>
              <p className="small text-secondary mb-3">
                We have queued the admission brochure for <strong>{college.name}</strong> ({stream})
                and counselor guidance for <strong>{fullName}</strong>.
              </p>
              <div className="d-flex gap-2 justify-content-center">
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="btn btn-outline-secondary btn-sm rounded-pill px-3"
                >
                  Send Another
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="btn btn-sm rounded-pill px-4 fw-bold text-white"
                  style={{ backgroundColor: '#0b2545' }}
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label small fw-bold mb-1" style={{ color: '#0b2545' }}>
                  Full Name <span className="text-danger">*</span>
                </label>
                <input
                  type="text"
                  className="form-control brochure-input"
                  placeholder="e.g. Aryan Sharma"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label small fw-bold mb-1" style={{ color: '#0b2545' }}>
                  WhatsApp Mobile Number <span className="text-danger">*</span>
                </label>
                <input
                  type="tel"
                  className="form-control brochure-input"
                  placeholder="+91 98765 43210"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label small fw-bold mb-1" style={{ color: '#0b2545' }}>
                  Email Address <span className="text-danger">*</span>
                </label>
                <input
                  type="email"
                  className="form-control brochure-input"
                  placeholder="student@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label small fw-bold mb-1" style={{ color: '#0b2545' }}>
                  Current City
                </label>
                <input
                  type="text"
                  className="form-control brochure-input"
                  placeholder="e.g. Delhi, Lucknow, Patna"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
              </div>

              <div className="mb-4">
                <label className="form-label small fw-bold mb-1" style={{ color: '#0b2545' }}>
                  Preferred Course / Stream
                </label>
                <select
                  className="form-select brochure-input"
                  value={stream}
                  onChange={(e) => setStream(e.target.value)}
                >
                  {STREAM_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                  {college.streamLabel && !STREAM_OPTIONS.includes(college.streamLabel) && (
                    <option value={college.streamLabel}>{college.streamLabel}</option>
                  )}
                </select>
              </div>

              <button type="submit" className="brochure-submit-btn">
                Download Brochure &amp; Get Guidance{' '}
                <i className="bi bi-file-earmark-arrow-down-fill ms-1"></i>
              </button>

              <div className="text-center mt-3 small text-muted" style={{ fontSize: '0.75rem' }}>
                <i className="bi bi-lock-fill text-warning me-1"></i>
                100% Privacy Guaranteed. We do not spam.
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}