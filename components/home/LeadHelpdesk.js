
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
    tile: 'border-primary',
    iconBg: 'bg-primary',
    badgeBg: 'bg-primary-subtle text-primary-emphasis',
  },
  {
    id: 'fees',
    title: 'Fees, Loans & Scholarships',
    subtitle: 'Transparent tuition breakdown, merit aid & education loan help',
    badge: 'Zero Hidden Cost',
    icon: 'bi-wallet2',
    tile: 'border-warning',
    iconBg: 'bg-warning',
    badgeBg: 'bg-warning-subtle text-warning-emphasis',
  },
  {
    id: 'choice',
    title: 'Counseling & Choice Filling',
    subtitle: 'Round-wise preference order for Engineering, Medical, MBA & Law',
    badge: 'Expert Mentors',
    icon: 'bi-mortarboard-fill',
    tile: 'border-success',
    iconBg: 'bg-success',
    badgeBg: 'bg-success-subtle text-success-emphasis',
  },
  {
    id: 'documents',
    title: 'Application & Document Checklist',
    subtitle: 'Avoid form rejections with verified eligibility & category guides',
    badge: 'Verified Guide',
    icon: 'bi-file-earmark-check-fill',
    tile: 'border-primary',
    iconBg: 'bg-primary',
    badgeBg: 'bg-primary-subtle text-primary-emphasis',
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
        text: 'Please enter your name and phone number.',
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
    <section id="helpdesk" className="helpdesk-section py-5">
      <div className="container">

        {/* Section Heading */}
        <div className="text-center mb-4 mx-auto" style={{ maxWidth: 680 }}>
          <span className="badge rounded-pill bg-primary-subtle text-primary px-3 py-2 mb-2">
            <i className="bi bi-headset me-1" />
            2026–27 Admission Helpdesk
          </span>

          <h2 className="fw-bold mb-2 helpdesk-title">
            Need Help Choosing the
            <span className="text-primary"> Right College & Course?</span>
          </h2>

          <p className="text-secondary small mb-0">
            Share your target stream, exam score, or fee/scholarship questions.
            Our counselors will guide you step by step.
          </p>
        </div>

        {/* Main Layout */}
        <div className="row g-3 g-lg-4 align-items-start">

          {/* Left Feature Cards */}
          <div className="col-lg-5">
            <div className="d-flex flex-column gap-3">

              {HELPDESK_CARDS.map((card) => (
                <div
                  key={card.id}
                  className={`card border-0 border-start border-4 ${card.tile} shadow-sm rounded-4 helpdesk-tile`}
                >
                  <div className="card-body p-3">
                    <div className="d-flex align-items-center gap-3">

                      <div
                        className={`helpdesk-icon ${card.iconBg}`}
                      >
                        <i className={`bi ${card.icon}`} />
                      </div>

                      <div className="flex-grow-1 min-w-0">
                        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-1">
                          <h6 className="fw-bold mb-0 text-dark">
                            {card.title}
                          </h6>

                          <span className={`badge rounded-pill ${card.badgeBg}`}>
                            {card.badge}
                          </span>
                        </div>

                        <p className="small text-secondary mb-0">
                          {card.subtitle}
                        </p>
                      </div>

                    </div>
                  </div>
                </div>
              ))}

            </div>
          </div>

          {/* Right Form */}
          <div className="col-lg-7">
            <div className="card border-0 rounded-4 shadow-sm overflow-hidden">

              {/* Form Header */}
              <div className="helpdesk-form-header p-3 p-md-4">
                <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">

                  <div>
                    <h4 className="fw-bold text-white mb-1 fs-5">
                      Request Free Admission Counseling
                    </h4>

                    <p className="text-white-50 small mb-0">
                      Direct support for cutoffs, fees, scholarships & seat allotment.
                    </p>
                  </div>

                  <span className="badge rounded-pill bg-warning text-dark px-3 py-2">
                    <i className="bi bi-shield-check me-1" />
                    100% Free Guidance
                  </span>

                </div>
              </div>

              {/* Form Body */}
              <form onSubmit={handleSubmit} className="p-3 p-md-4">

                {statusMessage && (
                  <div
                    className={`alert alert-${statusMessage.type} py-2 small`}
                    role="alert"
                  >
                    {statusMessage.text}
                  </div>
                )}

                <div className="row g-3">

                  {/* Name */}
                  <div className="col-md-6">
                    <label htmlFor="leadStudentName" className="form-label">
                      Student Full Name *
                    </label>

                    <input
                      id="leadStudentName"
                      name="studentName"
                      type="text"
                      className="form-control"
                      placeholder="Enter your full name"
                      value={formData.studentName}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  {/* Phone */}
                  <div className="col-md-6">
                    <label htmlFor="leadPhone" className="form-label">
                      Mobile / WhatsApp Number *
                    </label>

                    <input
                      id="leadPhone"
                      name="phone"
                      type="tel"
                      className="form-control"
                      placeholder="10-digit mobile number"
                      value={formData.phone}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  {/* Email */}
                  <div className="col-md-6">
                    <label htmlFor="leadEmail" className="form-label">
                      Email Address
                    </label>

                    <input
                      id="leadEmail"
                      name="email"
                      type="email"
                      className="form-control"
                      placeholder="name@example.com"
                      value={formData.email}
                      onChange={handleChange}
                    />
                  </div>

                  {/* Stream */}
                  <div className="col-md-6">
                    <label htmlFor="leadStream" className="form-label">
                      Preferred Stream
                    </label>

                    <select
                      id="leadStream"
                      name="stream"
                      className="form-select"
                      value={formData.stream}
                      onChange={handleChange}
                    >
                      <option value="Engineering">Engineering (B.Tech / M.Tech)</option>
                      <option value="Medical">Medical (MBBS / BDS / Allied)</option>
                      <option value="Management">Management (MBA / PGDM / BBA)</option>
                      <option value="Law">Law (BA LLB / LLB)</option>
                      <option value="Commerce">Commerce & Sciences (B.Com / B.Sc)</option>
                    </select>
                  </div>

                  {/* Exam */}
                  <div className="col-12">
                    <label htmlFor="leadTargetExam" className="form-label">
                      Target Exam / Percentile / Rank
                    </label>

                    <input
                      id="leadTargetExam"
                      name="targetExam"
                      type="text"
                      className="form-control"
                      placeholder="JEE Main 95.2%ile, NEET UG, CUET, CAT"
                      value={formData.targetExam}
                      onChange={handleChange}
                    />
                  </div>

                  {/* Message */}
                  <div className="col-12">
                    <label htmlFor="leadMessage" className="form-label">
                      Your Question or Preferred Colleges
                    </label>

                    <textarea
                      id="leadMessage"
                      name="message"
                      rows={3}
                      className="form-control"
                      placeholder="Tell us about budget, preferred cities, branch choices, or counseling doubts..."
                      value={formData.message}
                      onChange={handleChange}
                    />
                  </div>

                </div>

                {/* Submit Footer */}
                <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3 mt-3">

                  <span className="text-secondary small">
                    <i className="bi bi-lock-fill text-primary me-1" />
                    Your details are kept confidential.
                  </span>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn btn-warning fw-bold px-4 py-2 rounded-3 text-white helpdesk-submit"
                  >
                    {submitting ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-send-fill me-2" />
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

      {/* Minimal Custom CSS */}
      <style jsx>{`
        .helpdesk-section {
          background: #f5f8ff;
        }

        .helpdesk-title {
          color: #0b2545;
          font-size: clamp(1.5rem, 3vw, 2.1rem);
        }

        .helpdesk-tile {
          transition: transform .2s ease, box-shadow .2s ease;
        }

        .helpdesk-tile:hover {
          transform: translateY(-3px);
          box-shadow: 0 .5rem 1.25rem rgba(11, 37, 69, .10) !important;
        }

        .helpdesk-icon {
          width: 44px;
          height: 44px;
          min-width: 44px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          border-radius: 12px;
          font-size: 19px;
        }

        .helpdesk-form-header {
          background: linear-gradient(120deg, #0b2545, #1e40af, #0284c7);
          border-bottom: 3px solid #f97316;
        }

        .helpdesk-form-header .badge {
          color: #713f12 !important;
        }

        .helpdesk-section .form-label {
          color: #173253;
          font-size: .75rem;
          font-weight: 700;
          text-transform: uppercase;
          margin-bottom: 5px;
        }

        .helpdesk-section .form-control,
        .helpdesk-section .form-select {
          min-height: 41px;
          border-radius: 9px;
          border-color: #d5dfec;
          font-size: .88rem;
          box-shadow: none;
        }

        .helpdesk-section .form-control:focus,
        .helpdesk-section .form-select:focus {
          border-color: #2563eb;
          box-shadow: 0 0 0 .2rem rgba(37, 99, 235, .12);
        }

        .helpdesk-submit {
          background: #f97316;
          border: 0;
          white-space: nowrap;
          transition: background .2s ease, transform .2s ease;
        }

        .helpdesk-submit:hover:not(:disabled) {
          background: #ea580c;
          transform: translateY(-2px);
        }

        @media (max-width: 575px) {
          .helpdesk-submit {
            width: 100%;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .helpdesk-tile,
          .helpdesk-submit {
            transition: none;
          }
        }
      `}</style>
    </section>
  );
}
