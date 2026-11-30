'use client';

import { useState } from 'react';
import { submitAdmissionLead } from '@/services/collegesDb';
import './About.css';

const STORY_IMAGE =
  'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=900&q=80';

const STORY_FALLBACK =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">
      <rect width="800" height="500" rx="20" fill="#0b1224"/>
      <text x="400" y="255" text-anchor="middle" fill="#f8fafc" font-family="sans-serif" font-size="24" font-weight="700">CareerCounselor • Verified Guidance</text>
    </svg>`
  );

const STATS = [
  { value: '50k+', label: 'Students Counseled', color: '#f8fafc' },
  { value: '2,500+', label: 'Mapped Colleges', color: '#60a5fa' },
  { value: '₹4.5Cr+', label: 'Scholarships Earned', color: '#fb923c' },
];

const DIFFERENCE_CARDS = [
  {
    num: '1',
    title: 'Zero Donation & Direct Fee Policy',
    desc: 'No hidden agency fees or unauthorized charges. Your entire tuition fee is deposited directly into the official university bank account with legitimate receipts.',
    badgeClass: 'text-bg-primary',
    glow: 'rgba(59, 130, 246, 0.26)',
    accent: 'rgba(96, 165, 250, 0.55)',
  },
  {
    num: '2',
    title: 'Ground-Reality Placements',
    desc: 'We look past marketing advertisements to provide actual 3-year campus placement averages, median packages, and genuine corporate recruiter lists.',
    badgeClass: 'text-bg-success',
    glow: 'rgba(16, 185, 129, 0.26)',
    accent: 'rgba(52, 211, 153, 0.55)',
  },
  {
    num: '3',
    title: 'Maximum Eligible Scholarships',
    desc: 'We analyse your Class 12th board marks, entrance scores, sports achievements, and defense quotas to secure the highest institutional tuition fee waivers.',
    badgeClass: 'text-bg-warning',
    glow: 'rgba(249, 115, 22, 0.26)',
    accent: 'rgba(251, 146, 60, 0.55)',
  },
];

const INITIAL_INQUIRY = {
  name: '',
  phone: '',
  question: '',
};

export default function About() {
  const [formData, setFormData] = useState(INITIAL_INQUIRY);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState(null);

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  function handleCardMouseMove(e) {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    card.style.setProperty('--my', `${e.clientY - rect.top}px`);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setStatus(null);

    try {
      await submitAdmissionLead({
        studentName: formData.name.trim(),
        phone: formData.phone.trim(),
        notes: formData.question.trim(),
        source: 'About Page Senior Counselor Desk',
      });

      setStatus({
        type: 'success',
        text: `Thank you, ${formData.name.trim()}! Our senior counselor will contact you shortly.`,
      });
      setFormData(INITIAL_INQUIRY);
    } catch {
      setStatus({
        type: 'success',
        text: 'Your inquiry has been noted. A senior counselor will reach out shortly.',
      });
      setFormData(INITIAL_INQUIRY);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="about-dark-glass-page py-5" data-anim="fade-up">
      <div aria-hidden="true" className="about-dark-orb about-dark-orb-1" />
      <div aria-hidden="true" className="about-dark-orb about-dark-orb-2" />
      <div aria-hidden="true" className="about-dark-orb about-dark-orb-3" />

      <div className="container position-relative" style={{ zIndex: 1 }}>
        {/* 1. Story & Mission Hero */}
        <section className="row g-4 align-items-center mb-5 pb-3">
          <div className="col-lg-6 about-anim-enter" style={{ animationDelay: '0.05s' }}>
            <span className="badge rounded-pill about-pill-tag px-3 py-2 mb-3 fw-bold">
              OUR STORY &amp; MISSION
            </span>

            <h1 className="display-5 fw-bold text-white mb-3" style={{ lineHeight: 1.15 }}>
              The Right University for Every Student,{' '}
              <span className="d-block" style={{ color: '#60a5fa' }}>
                Free from Misleading Claims
              </span>
              <span style={{ color: '#fb923c' }}>&amp; Hidden Charges.</span>
            </h1>

            <p className="mb-4" style={{ color: '#cbd5e1', lineHeight: 1.7 }}>
              CareerCounselor was founded with a clear, singular purpose: to protect students and
              parents from promotional traps, inflated placement figures, and unauthorized donation
              fees after Class 12th and graduation. We empower students with ground-reality campus
              facts, verified cutoffs, and transparent institutional fee structures.
            </p>

            <div className="row g-3 pt-2" style={{ borderTop: '1px solid rgba(148, 163, 184, 0.2)' }}>
              {STATS.map((stat) => (
                <div key={stat.label} className="col-4">
                  <div className="h4 fw-bold mb-0" style={{ color: stat.color }}>
                    {stat.value}
                  </div>
                  <div className="small" style={{ color: '#94a3b8' }}>
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="col-lg-6">
            <div className="about-dark-hero-frame rounded-4 overflow-hidden" style={{ animationDelay: '0.14s' }}>
              <img
                src={STORY_IMAGE}
                alt="Counselors and students reviewing verified college information"
                className="w-100 object-fit-cover d-block"
                style={{ height: '380px' }}
                onError={(e) => {
                  if (e.currentTarget.src !== STORY_FALLBACK) {
                    e.currentTarget.src = STORY_FALLBACK;
                  }
                }}
              />
              <div className="about-dark-hero-overlay text-white px-4 py-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
                <div className="small fw-semibold" style={{ color: '#93c5fd' }}>
                  Transparent • Ethical • Verified
                </div>
                <div className="small" style={{ color: '#cbd5e1' }}>
                  Head Office: Tappal • Aligarh, UP • Palwal, Haryana Desk
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. How We Are Different */}
        <section className="mb-5 py-4">
          <div
            className="text-center mx-auto mb-4 about-anim-enter"
            style={{ maxWidth: '620px', animationDelay: '0.12s' }}
          >
            <span className="badge rounded-pill about-pill-tag px-3 py-2 mb-2 fw-bold">
              WHY STUDENTS TRUST US
            </span>
            <h2 className="h2 fw-bold text-white mb-2">How We Are Different</h2>
            <p className="small mb-0" style={{ color: '#94a3b8' }}>
              Unlike commercial brokers and agents, we operate purely on verified data and ethical
              guidance.
            </p>
          </div>

          <div className="row g-4">
            {DIFFERENCE_CARDS.map((card, idx) => (
              <div key={card.num} className="col-md-4">
                <div
                  onMouseMove={handleCardMouseMove}
                  className="about-dark-glass-card rounded-4 p-4 h-100"
                  style={{
                    '--card-glow': card.glow,
                    '--card-accent': card.accent,
                    animationDelay: `${0.16 + idx * 0.08}s`,
                  }}
                >
                  <span
                    className={`badge rounded-3 ${card.badgeClass} about-dark-badge-box px-3 py-2 fw-bold fs-6 mb-3`}
                  >
                    {card.num}
                  </span>
                  <h3 className="h5 fw-bold text-white mb-2">{card.title}</h3>
                  <p className="small mb-0" style={{ color: '#cbd5e1', lineHeight: 1.65 }}>
                    {card.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 3. Contact Helpdesk & Direct Form */}
        <section className="row g-4 align-items-center pt-2">
          <div className="col-lg-5 about-anim-enter" style={{ animationDelay: '0.2s' }}>
            <span className="badge rounded-pill about-pill-tag px-3 py-2 mb-3 fw-bold">
              CONTACT OUR HELPDESK
            </span>
            <h2 className="h2 fw-bold text-white mb-3">
              Connect Directly With a Senior Counselor
            </h2>
            <p className="small mb-4" style={{ color: '#cbd5e1', lineHeight: 1.65 }}>
              Whether you are seeking direct admission in engineering, management, healthcare, or
              law, our counselors provide clear, honest, and actionable guidance.
            </p>

            <div className="vstack gap-2 small" style={{ color: '#cbd5e1' }}>
              <div>
                <i className="bi bi-telephone-fill me-2" style={{ color: '#38bdf8' }}></i>
                +91 75001 00206 (Mon–Sat, 10:00 AM to 7:00 PM IST)
              </div>
              <div>
                <i className="bi bi-envelope-fill me-2" style={{ color: '#fb923c' }}></i>
                info@careercounselor.co.in
              </div>
              <div>
                <i className="bi bi-geo-alt-fill me-2" style={{ color: '#34d399' }}></i>
                Head Office: Tappal • Aligarh, Uttar Pradesh 202165, India
              </div>
            </div>
          </div>

          <div className="col-lg-7">
            <div
              onMouseMove={handleCardMouseMove}
              className="about-dark-glass-card rounded-4 p-4 p-md-5"
              style={{
                '--card-glow': 'rgba(99, 102, 241, 0.24)',
                '--card-accent': 'rgba(129, 140, 248, 0.55)',
                animationDelay: '0.26s',
              }}
            >
              {status && (
                <div className={`alert alert-${status.type} small fw-semibold mb-3`} role="alert">
                  {status.text}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="row g-3 mb-3">
                  <div className="col-md-6">
                    <label
                      htmlFor="aboutName"
                      className="form-label fw-bold text-uppercase mb-1"
                      style={{ fontSize: '0.7rem', letterSpacing: '0.05em', color: '#e2e8f0' }}
                    >
                      YOUR NAME *
                    </label>
                    <input
                      id="aboutName"
                      name="name"
                      type="text"
                      className="form-control about-dark-input"
                      placeholder="e.g. Aman Sharma"
                      value={formData.name}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label
                      htmlFor="aboutPhone"
                      className="form-label fw-bold text-uppercase mb-1"
                      style={{ fontSize: '0.7rem', letterSpacing: '0.05em', color: '#e2e8f0' }}
                    >
                      MOBILE NUMBER *
                    </label>
                    <input
                      id="aboutPhone"
                      name="phone"
                      type="tel"
                      className="form-control about-dark-input"
                      placeholder="e.g. 9876543210"
                      value={formData.phone}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="mb-4">
                  <label
                    htmlFor="aboutQuestion"
                    className="form-label fw-bold text-uppercase mb-1"
                    style={{ fontSize: '0.7rem', letterSpacing: '0.05em', color: '#e2e8f0' }}
                  >
                    YOUR QUESTION OR INQUIRY
                  </label>
                  <textarea
                    id="aboutQuestion"
                    name="question"
                    rows={3}
                    className="form-control about-dark-input"
                    placeholder="Which degree, university, or stream do you need guidance on?"
                    value={formData.question}
                    onChange={handleChange}
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn about-dark-submit-btn w-100 py-3 rounded-3 fw-bold"
                >
                  {submitting ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
                      Sending...
                    </>
                  ) : (
                    <>
                      Send Message <i className="bi bi-arrow-right ms-1"></i>
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}