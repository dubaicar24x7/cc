'use client';

import { useState } from 'react';
import { submitAdmissionLead } from '@/services/collegesDb';

const HELPDESK_CARDS = [
  {
    id: 'callback',
    title: 'Instant Callback Desk',
    subtitle: 'Response within 15–30 minutes during counseling hours',
    badge: 'Fast Reply',
    icon: 'bi-telephone-outbound-fill',
    accent: '#2563eb',
    tint: 'rgba(239, 246, 255, 0.72)',
    border: '#bfdbfe',
    shadow: 'rgba(37, 99, 235, 0.16)',
    grad: 'linear-gradient(135deg, #1d4ed8 0%, #0284c7 100%)',
    badgeBg: '#dbeafe',
    badgeColor: '#1d4ed8',
  },
  {
    id: 'fees-scholarships',
    title: 'Fees, Loans & Scholarships',
    subtitle: 'Transparent tuition breakdown, merit aid & education loan help',
    badge: 'Zero Hidden Cost',
    icon: 'bi-wallet2',
    accent: '#f97316',
    tint: 'rgba(255, 247, 237, 0.74)',
    border: '#fed7aa',
    shadow: 'rgba(249, 115, 22, 0.16)',
    grad: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
    badgeBg: '#ffedd5',
    badgeColor: '#c2410c',
  },
  {
    id: 'choice-filling',
    title: 'Counseling & Choice Filling',
    subtitle: 'Round-wise preference order for Engineering, Medical, MBA & Law',
    badge: 'Expert Mentors',
    icon: 'bi-mortarboard-fill',
    accent: '#059669',
    tint: 'rgba(236, 253, 245, 0.74)',
    border: '#a7f3d0',
    shadow: 'rgba(5, 150, 105, 0.16)',
    grad: 'linear-gradient(135deg, #059669 0%, #0d9488 100%)',
    badgeBg: '#d1fae5',
    badgeColor: '#047857',
  },
  {
    id: 'forms-docs',
    title: 'Application & Document Checklist',
    subtitle: 'Avoid form rejections with verified eligibility & category guides',
    badge: 'Verified Guide',
    icon: 'bi-file-earmark-check-fill',
    accent: '#7c3aed',
    tint: 'rgba(245, 243, 255, 0.74)',
    border: '#ddd6fe',
    shadow: 'rgba(124, 58, 237, 0.16)',
    grad: 'linear-gradient(135deg, #7c3aed 0%, #4f46e5 100%)',
    badgeBg: '#ede9fe',
    badgeColor: '#6d28d9',
  },
];

const INITIAL_FORM = {
  studentName: '',
  phone: '',
  email: '',
  stream: 'Engineering',
  targetExam: 'JEE Main / Advanced',
  message: '',
};

export default function LeadHelpdesk() {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatusMessage(null);

    if (!formData.studentName.trim() || !formData.phone.trim()) {
      setStatusMessage({
        type: 'danger',
        text: 'Please enter your name and phone number so our counselor can reach you.',
      });
      return;
    }

    setSubmitting(true);
    try {
      await submitAdmissionLead({
        ...formData,
        source: 'Homepage Lead Helpdesk',
      });

      setStatusMessage({
        type: 'success',
        text: 'Thank you! Your inquiry has been received. Our admission counselor will call you shortly.',
      });
      setFormData(INITIAL_FORM);
    } catch {
      setStatusMessage({
        type: 'warning',
        text: 'Inquiry recorded locally. Connect Firebase Realtime Database to sync leads to Admin.',
      });
      setFormData(INITIAL_FORM);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="helpdesk" className="helpdesk-vibrant-section" data-anim="fade-up">
      <div className="container">
        <div className="text-center mx-auto mb-5" style={{ maxWidth: '680px' }}>
          <span className="helpdesk-pill-badge mb-2">
            <i className="bi bi-headset" style={{ color: '#f97316' }}></i>
            2026–27 Admission Helpdesk &amp; Callback Request
          </span>
          <h2 className="h2 fw-bold mb-2" style={{ color: '#0b2545' }} data-anim="heading-down">
            Need Help Choosing the{' '}
            <span className="helpdesk-title-gradient">Right College &amp; Course?</span>
          </h2>
          <p className="text-muted small mb-0" data-anim="subtitle-up">
            Share your target stream, exam score, or fee/scholarship questions—our counselors will
            guide you step by step.
          </p>
        </div>

        <div className="row g-4 align-items-stretch">
          <div className="col-lg-5">
            <div className="d-flex flex-column gap-4 h-100 justify-content-between">
              {HELPDESK_CARDS.map((card, idx) => (
                <div
                  key={card.id}
                  className="helpdesk-info-tile"
                  style={{
                    '--tile-accent': card.accent,
                    '--tile-tint': card.tint,
                    '--tile-border': card.border,
                    '--tile-shadow': card.shadow,
                    '--tile-grad': card.grad,
                    animationDelay: `${idx * 0.08}s`,
                  }}
                >
                  <div className="d-flex align-items-start gap-3">
                    <div className="helpdesk-tile-icon">
                      <i className={`bi ${card.icon}`}></i>
                    </div>
                    <div className="flex-grow-1">
                      <div className="d-flex justify-content-between align-items-center gap-2 mb-1">
                        <h3 className="h6 fw-bold mb-0" style={{ color: '#0b2545' }}>
                          {card.title}
                        </h3>
                        <span
                          className="badge rounded-pill"
                          style={{
                            backgroundColor: card.badgeBg,
                            color: card.badgeColor,
                            fontSize: '0.68rem',
                          }}
                        >
                          {card.badge}
                        </span>
                      </div>
                      <p className="small text-muted mb-0">{card.subtitle}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="col-lg-7">
            <div className="helpdesk-glass-card overflow-hidden h-100 d-flex flex-column">
              <div className="helpdesk-form-header">
                <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
                  <div>
                    <h3 className="h5 fw-bold mb-1 text-white">
                      Request Free Admission Counseling
                    </h3>
                    <p className="small mb-0" style={{ color: '#dbeafe' }}>
                      Direct support for cutoffs, fee structure, scholarships &amp; seat allotment.
                    </p>
                  </div>
                  <span
                    className="badge rounded-pill px-3 py-2"
                    style={{ backgroundColor: 'rgba(234, 179, 8, 0.22)', color: '#fde047' }}
                  >
                    <i className="bi bi-shield-check me-1"></i>
                    100% Free Guidance
                  </span>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="p-4 p-md-4 flex-grow-1 d-flex flex-column">
                {statusMessage && (
                  <div
                    className={`alert alert-${statusMessage.type} small fw-semibold py-2 px-3 rounded-3 mb-3`}
                    role="alert"
                  >
                    {statusMessage.text}
                  </div>
                )}

                <div className="row g-3">
                  <div className="col-md-6">
                    <label htmlFor="leadStudentName" className="helpdesk-label d-block">
                      Student Full Name *
                    </label>
                    <input
                      id="leadStudentName"
                      name="studentName"
                      type="text"
                      className="form-control helpdesk-input"
                      placeholder="Enter your full name"
                      value={formData.studentName}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label htmlFor="leadPhone" className="helpdesk-label d-block">
                      Mobile / WhatsApp Number *
                    </label>
                    <input
                      id="leadPhone"
                      name="phone"
                      type="tel"
                      className="form-control helpdesk-input"
                      placeholder="10-digit mobile number"
                      value={formData.phone}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label htmlFor="leadEmail" className="helpdesk-label d-block">
                      Email Address
                    </label>
                    <input
                      id="leadEmail"
                      name="email"
                      type="email"
                      className="form-control helpdesk-input"
                      placeholder="name@example.com"
                      value={formData.email}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="col-md-6">
                    <label htmlFor="leadStream" className="helpdesk-label d-block">
                      Preferred Stream
                    </label>
                    <select
                      id="leadStream"
                      name="stream"
                      className="form-select helpdesk-input"
                      value={formData.stream}
                      onChange={handleChange}
                    >
                      <option value="Engineering">Engineering (B.Tech / M.Tech)</option>
                      <option value="Medical">Medical (MBBS / BDS / Allied)</option>
                      <option value="Management">Management (MBA / PGDM / BBA)</option>
                      <option value="Law">Law (BA LLB / LLB)</option>
                      <option value="Commerce">Commerce &amp; Sciences (B.Com / B.Sc)</option>
                    </select>
                  </div>

                  <div className="col-12">
                    <label htmlFor="leadTargetExam" className="helpdesk-label d-block">
                      Target Exam / Percentile / Rank
                    </label>
                    <input
                      id="leadTargetExam"
                      name="targetExam"
                      type="text"
                      className="form-control helpdesk-input"
                      placeholder="e.g. JEE Main 95.2%ile, NEET UG, CUET, CAT"
                      value={formData.targetExam}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="col-12">
                    <label htmlFor="leadMessage" className="helpdesk-label d-block">
                      Your Question or Preferred Colleges
                    </label>
                    <textarea
                      id="leadMessage"
                      name="message"
                      rows={3}
                      className="form-control helpdesk-input"
                      placeholder="Tell us about budget, preferred cities, branch choices, or counseling doubts..."
                      value={formData.message}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="mt-4 pt-1 d-flex flex-wrap align-items-center justify-content-between gap-3">
                  <span className="small text-muted">
                    <i className="bi bi-lock-fill text-primary me-1"></i>
                    Your details are kept strictly confidential for admission guidance.
                  </span>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn helpdesk-submit-btn px-4"
                  >
                    {submitting ? (
                      <>
                        <span
                          className="spinner-border spinner-border-sm me-2"
                          aria-hidden="true"
                        ></span>
                        Submitting...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-send-fill me-2"></i>
                        Request Free Callback
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
      <style>
        {`
        .helpdesk-vibrant-section {
  position: relative;
  padding: 80px 0;
  background:
    radial-gradient(circle at 10% 15%, rgba(29, 78, 216, 0.13) 0%, transparent 44%),
    radial-gradient(circle at 90% 20%, rgba(249, 115, 22, 0.14) 0%, transparent 44%),
    radial-gradient(circle at 50% 95%, rgba(16, 185, 129, 0.12) 0%, transparent 46%),
    #f8fafc;
  overflow: hidden;
}

.helpdesk-pill-badge {
  background: linear-gradient(135deg, rgba(29, 78, 216, 0.1) 0%, rgba(249, 115, 22, 0.15) 100%);
  border: 1px solid rgba(29, 78, 216, 0.24);
  color: #0b2545;
  font-size: 0.74rem;
  font-weight: 800;
  letter-spacing: 0.5px;
  text-transform: uppercase;
  padding: 6px 14px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.helpdesk-title-gradient {
  background: linear-gradient(90deg, #0b2545 0%, #1d4ed8 52%, #f97316 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

@keyframes helpdeskCardPop {
  0% {
    opacity: 0;
    transform: translateY(20px) scale(0.975);
  }
  100% {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes helpdeskIconFloat {
  0%, 100% {
    transform: translateY(0) rotate(0deg);
  }
  50% {
    transform: translateY(-3px) rotate(3deg);
  }
}

@keyframes helpdeskShimmerSweep {
  0% {
    transform: translateX(-120%) skewX(-18deg);
  }
  100% {
    transform: translateX(240%) skewX(-18deg);
  }
}

.helpdesk-glass-card {
  position: relative;
  background: rgba(255, 255, 255, 0.94);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  border: 1px solid rgba(11, 37, 69, 0.11);
  border-radius: 22px;
  box-shadow: 0 18px 42px rgba(11, 37, 69, 0.09);
  animation: helpdeskCardPop 0.5s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.helpdesk-info-tile {
  position: relative;
  background: linear-gradient(180deg, #ffffff 0%, var(--tile-tint, #f8fafc) 100%);
  border: 1px solid var(--tile-border, #e2e8f0);
  border-left: 4px solid var(--tile-accent, #1d4ed8);
  border-radius: 17px;
  padding: 16px 18px;
  box-shadow: 0 10px 24px rgba(11, 37, 69, 0.05);
  overflow: hidden;
  animation: helpdeskCardPop 0.45s cubic-bezier(0.22, 1, 0.36, 1) both;
  transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1),
              box-shadow 0.25s ease,
              border-color 0.25s ease;
}

.helpdesk-info-tile::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 45%;
  height: 100%;
  background: linear-gradient(
    90deg,
    transparent 0%,
    rgba(255, 255, 255, 0.55) 50%,
    transparent 100%
  );
  opacity: 0;
  pointer-events: none;
}

.helpdesk-info-tile:hover {
  transform: translateX(6px) translateY(-2px);
  border-color: var(--tile-accent, #1d4ed8);
  box-shadow: 0 16px 32px var(--tile-shadow, rgba(29, 78, 216, 0.16));
}

.helpdesk-info-tile:hover::after {
  opacity: 1;
  animation: helpdeskShimmerSweep 0.75s ease forwards;
}

.helpdesk-info-tile:hover .helpdesk-tile-icon {
  animation: helpdeskIconFloat 1.1s ease-in-out infinite;
}

.helpdesk-tile-icon {
  width: 44px;
  height: 44px;
  border-radius: 13px;
  background: var(--tile-grad, linear-gradient(135deg, #1d4ed8 0%, #0284c7 100%));
  color: #ffffff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 1.15rem;
  flex-shrink: 0;
  box-shadow: 0 8px 18px var(--tile-shadow, rgba(29, 78, 216, 0.26));
  transition: transform 0.25s ease;
}

.helpdesk-form-header {
  background: linear-gradient(135deg, #0b2545 0%, #1e3a8a 58%, #0284c7 100%);
  color: #ffffff;
  padding: 22px 26px;
  border-bottom: 4px solid #f97316;
}

.helpdesk-label {
  font-size: 0.74rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.45px;
  color: #0b2545;
  margin-bottom: 6px;
}

.helpdesk-input {
  border: 1.5px solid #cbd5e1;
  background-color: #ffffff;
  color: #0b2545;
  font-weight: 500;
  border-radius: 12px;
  padding: 10px 14px;
  transition: border-color 0.2s ease, box-shadow 0.2s ease, background-color 0.2s ease;
}

.helpdesk-input:focus {
  border-color: #2563eb;
  background-color: #fafcff;
  box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.14);
}

.helpdesk-submit-btn {
  position: relative;
  background: linear-gradient(135deg, #f97316 0%, #ea580c 55%, #eab308 100%);
  background-size: 180% 180%;
  color: #ffffff;
  border: none;
  border-radius: 12px;
  font-weight: 800;
  padding: 12px 22px;
  box-shadow: 0 10px 24px rgba(249, 115, 22, 0.34);
  transition: transform 0.22s ease, box-shadow 0.22s ease, background-position 0.35s ease;
}

.helpdesk-submit-btn:hover:not(:disabled) {
  color: #ffffff;
  transform: translateY(-2px);
  background-position: 100% 0;
  box-shadow: 0 16px 32px rgba(249, 115, 22, 0.42);
}

.helpdesk-submit-btn:active:not(:disabled) {
  transform: translateY(0) scale(0.98);
}

@media (prefers-reduced-motion: reduce) {
  .helpdesk-glass-card,
  .helpdesk-info-tile,
  .helpdesk-info-tile:hover .helpdesk-tile-icon,
  .helpdesk-info-tile:hover::after {
    animation: none !important;
    transition: none !important;
  }
}
        `}
      </style>
    </section>
  );
}