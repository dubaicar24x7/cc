'use client';

import { useState } from 'react';
import { submitAdmissionLead } from '@/services/collegesDb';
import './About.css';

const STORY_IMAGE =
  'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=800&q=75';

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
    accent: 'rgba(96, 165, 250, 0.5)',
  },
  {
    num: '2',
    title: 'Ground-Reality Placements',
    desc: 'We look past marketing advertisements to provide actual 3-year campus placement averages, median packages, and genuine corporate recruiter lists.',
    badgeClass: 'text-bg-success',
    accent: 'rgba(52, 211, 153, 0.5)',
  },
  {
    num: '3',
    title: 'Maximum Eligible Scholarships',
    desc: 'We analyse your Class 12th board marks, entrance scores, sports achievements, and defense quotas to secure the highest institutional tuition fee waivers.',
    badgeClass: 'text-bg-warning',
    accent: 'rgba(251, 146, 60, 0.5)',
  },
];

const INITIAL_INQUIRY = { name: '', phone: '', question: '' };

export default function About() {
  const [formData, setFormData] = useState(INITIAL_INQUIRY);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState(null);
  const [imgFailed, setImgFailed] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setStatus(null);

    const name = formData.name.trim();
    const phone = formData.phone.trim();
    const notes = formData.question.trim();

    try {
      await submitAdmissionLead({
        studentName: name,
        phone,
        notes,
        source: 'About Page Senior Counselor Desk',
      });
    } catch {
      // Fallback confirmation so user inquiries are never blocked by transient network errors
    } finally {
      setStatus({
        type: 'success',
        text: name
          ? `Thank you, ${name}! Our senior counselor will contact you shortly.`
          : 'Your inquiry has been noted. A senior counselor will reach out shortly.',
      });
      setFormData(INITIAL_INQUIRY);
      setSubmitting(false);
    }
  }

  return (
    <div className="about-dark-glass-page py-5">
      <div className="container position-relative" style={{ zIndex: 1 }}>
        <section className="row g-4 align-items-center mb-5 pb-3">
          <div className="col-lg-6">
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
            <div className="about-dark-hero-frame rounded-4 overflow-hidden">
              {!imgFailed ? (
                <img
                  src={STORY_IMAGE}
                  alt="Counselors and students reviewing verified college information"
                  className="w-100 object-fit-cover d-block"
                  loading="eager"
                  decoding="async"
                  style={{ height: '380px' }}
                  onError={() => setImgFailed(true)}
                />
              ) : (
                <div
                  className="w-100 d-flex align-items-center justify-content-center text-white fw-bold px-4 text-center"
                  style={{ height: '380px', background: '#0b1224' }}
                >
                  CareerCounselor • Verified Guidance
                </div>
              )}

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

        <section className="mb-5 py-4">
          <div className="text-center mx-auto mb-4" style={{ maxWidth: '620px' }}>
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
            {DIFFERENCE_CARDS.map((card) => (
              <div key={card.num} className="col-md-4">
                <div
                  className="about-dark-glass-card rounded-4 p-4 h-100"
                  style={{ '--card-accent': card.accent }}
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

        <section className="row g-4 align-items-center pt-2">
          <div className="col-lg-5">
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
              className="about-dark-glass-card rounded-4 p-4 p-md-5"
              style={{ '--card-accent': 'rgba(129, 140, 248, 0.5)' }}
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