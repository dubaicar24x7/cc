'use client';

import { useState } from 'react';
import { auth } from '@/services/firebase';
import { submitAdmissionLead } from '@/services/collegesDb';
import './CounselingSection.css';

const STREAM_OPTIONS = [
  'B.Tech / Engineering',
  'MBBS / Medical & Allied',
  'MBA / PGDM / Management',
  'BA LLB / Integrated Law',
  'B.Com / BBA / UG Programs',
];

const HIGHLIGHTS = [
  {
    tone: 'indigo',
    icon: 'bi-mortarboard',
    title: 'Merit & Cutoff Guidance',
    desc: 'Shortlist colleges based on your scores, budget, and preferred location.',
  },
  {
    tone: 'teal',
    icon: 'bi-bar-chart-line',
    title: 'Real Placement & ROI Check',
    desc: 'Compare transparent fee structures against verified placement outcomes.',
  },
  {
    tone: 'amber',
    icon: 'bi-award',
    title: 'Scholarship Assistance',
    desc: 'Explore merit, need-based, and university scholarships before applying.',
  },
];

const INITIAL_FORM = {
  fullName: '',
  email: '',
  phone: '',
  city: '',
  course: 'B.Tech / Engineering',
  message: '',
};

export default function CounselingSection() {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState(null);

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setStatus(null);

    const trimmedName = formData.fullName.trim();
    const trimmedEmail = formData.email.trim();
    const currentUser = auth?.currentUser || null;

    try {
      await submitAdmissionLead({
        userId: currentUser?.uid || null,
        studentName: trimmedName,
        phone: formData.phone.trim(),
        email: trimmedEmail,
        city: formData.city.trim(),
        stream: formData.course,
        interestArea: formData.course,
        notes: formData.message.trim(),
        requestType: 'Counseling Booking',
        source: 'Counseling Page & Section',
      });

      setStatus({
        type: 'success',
        text: `Thank you, ${trimmedName}! Your counseling request for ${formData.course} has been submitted and sent to our admissions team.`,
      });
      setFormData((prev) => ({ ...INITIAL_FORM, course: prev.course }));
    } catch {
      setStatus({
        type: 'warning',
        text: 'Request could not be sent right now. Please try again or message us on WhatsApp.',
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="counseling-desk" className="git-section py-5">
      <div className="container py-2">
        <div className="text-center mb-5">
          <h2 className="h2 git-heading mb-2">Get In Touch</h2>
          <p className="git-subtitle">
            Personalized merit guidance, verified campus placement comparisons, and direct
            scholarship evaluation for premier universities across India.
          </p>
        </div>

        <div id="counseling-form" className="git-card mx-auto" style={{ maxWidth: '980px' }}>
          <div className="row g-0 align-items-stretch">
            <div className="col-lg-5">
              <div className="git-info-panel">
                <div className="git-info-content">
                  <h3 className="h5 fw-bold mb-2 text-white">Counseling Information</h3>
                  <p className="small mb-4" style={{ color: 'rgba(240, 253, 250, 0.9)', lineHeight: 1.65 }}>
                    Book a free 1-on-1 session to check course eligibility, real fees, cutoffs, and scholarships.
                  </p>

                  <div className="vstack gap-3 mb-4">
                    <a href="tel:+917500100206" className="git-info-item">
                      <i className="bi bi-telephone-fill git-info-icon" />
                      <span>+91 75001 00206</span>
                    </a>

                    <a href="mailto:info@careercounselor.co.in" className="git-info-item">
                      <i className="bi bi-envelope-fill git-info-icon" />
                      <span>info@careercounselor.co.in</span>
                    </a>

                    <div className="git-info-item">
                      <i className="bi bi-geo-alt-fill git-info-icon" />
                      <span>India Admissions Desk • Mon–Sat (9:30 AM – 7:00 PM)</span>
                    </div>
                  </div>
                </div>

                <div className="git-info-content small pt-3" style={{ color: 'rgba(240, 253, 250, 0.9)' }}>
                  <i className="bi bi-shield-check me-1" />
                  100% Free &amp; Confidential Guidance
                </div>
              </div>
            </div>

            <div className="col-lg-7">
              <div className="git-form-panel">
                <form onSubmit={handleSubmit}>
                  {status && (
                    <div className={`alert alert-${status.type} small py-2 px-3 mb-4`} role="alert">
                      {status.text}
                    </div>
                  )}

                  <div className="row g-4">
                    <div className="col-sm-6">
                      <div className="git-field-group">
                        <label htmlFor="csFullName" className="git-field-label">
                          Your Name *
                        </label>
                        <input
                          id="csFullName"
                          name="fullName"
                          type="text"
                          className="git-underline-control"
                          placeholder="Aarav Verma"
                          value={formData.fullName}
                          onChange={handleChange}
                          required
                        />
                      </div>
                    </div>

                    <div className="col-sm-6">
                      <div className="git-field-group">
                        <label htmlFor="csEmail" className="git-field-label">
                          Your Email *
                        </label>
                        <input
                          id="csEmail"
                          name="email"
                          type="email"
                          className="git-underline-control"
                          placeholder="student@example.com"
                          value={formData.email}
                          onChange={handleChange}
                          required
                        />
                      </div>
                    </div>

                    <div className="col-sm-6">
                      <div className="git-field-group">
                        <label htmlFor="csPhone" className="git-field-label">
                          Phone / WhatsApp *
                        </label>
                        <input
                          id="csPhone"
                          name="phone"
                          type="tel"
                          className="git-underline-control"
                          placeholder="+91 98765 43210"
                          value={formData.phone}
                          onChange={handleChange}
                          required
                        />
                      </div>
                    </div>

                    <div className="col-sm-6">
                      <div className="git-field-group">
                        <label htmlFor="csCity" className="git-field-label">
                          Preferred City *
                        </label>
                        <input
                          id="csCity"
                          name="city"
                          type="text"
                          className="git-underline-control"
                          placeholder="Lucknow / Delhi / Bengaluru"
                          value={formData.city}
                          onChange={handleChange}
                          required
                        />
                      </div>
                    </div>

                    <div className="col-12">
                      <div className="git-field-group">
                        <label htmlFor="csCourse" className="git-field-label">
                          Target Stream / Course
                        </label>
                        <select
                          id="csCourse"
                          name="course"
                          className="git-underline-control"
                          value={formData.course}
                          onChange={handleChange}
                        >
                          {STREAM_OPTIONS.map((stream) => (
                            <option key={stream} value={stream}>
                              {stream}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="col-12">
                      <div className="git-field-group">
                        <label htmlFor="csMessage" className="git-field-label git-field-label--active">
                          Message
                        </label>
                        <textarea
                          id="csMessage"
                          name="message"
                          rows="2"
                          className="git-underline-control"
                          placeholder="Write your exam score, budget, or college questions..."
                          value={formData.message}
                          onChange={handleChange}
                        />
                      </div>
                    </div>

                    <div className="col-12 pt-2 d-flex flex-wrap align-items-center justify-content-between gap-3">
                      <button type="submit" disabled={submitting} className="btn git-submit-btn">
                        {submitting ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
                            Sending...
                          </>
                        ) : (
                          'Send Message'
                        )}
                      </button>

                      <a
                        href={`https://wa.me/917500100206?text=${encodeURIComponent(
                          `Hello CareerCounselor, I need guidance for ${formData.course}.`
                        )}`}
                        target="_blank"
                        rel="noreferrer"
                        className="git-wa-link"
                      >
                        <i className="bi bi-whatsapp" />
                        <span>Chat on WhatsApp</span>
                      </a>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>

        <div className="row g-3 mx-auto mt-4" style={{ maxWidth: '980px' }}>
          {HIGHLIGHTS.map((item) => (
            <div key={item.title} className="col-md-4">
              <div className={`git-highlight-card git-highlight-card--${item.tone} d-flex align-items-start gap-3`}>
                <span className={`git-highlight-icon git-highlight-icon--${item.tone}`}>
                  <i className={`bi ${item.icon}`} />
                </span>
                <div>
                  <div className="fw-bold small mb-1" style={{ color: '#0f172a' }}>
                    {item.title}
                  </div>
                  <div className="small text-secondary" style={{ lineHeight: 1.5 }}>
                    {item.desc}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}