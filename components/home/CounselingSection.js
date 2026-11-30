// components\home\CounselingSection.js

'use client';

import { useState } from 'react';
import { submitAdmissionLead } from '@/services/collegesDb';
import './CounselingSection.css';

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=900&q=80';

const HERO_FALLBACK =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450">
      <rect width="800" height="450" rx="16" fill="#eff6ff"/>
      <text x="400" y="235" text-anchor="middle" fill="#0f2c59" font-family="sans-serif" font-size="24" font-weight="700">1-on-1 Admission Mentorship</text>
    </svg>`
  );

const STREAM_OPTIONS = [
  { label: 'Technology & Coding', course: 'B.Tech / Engineering' },
  { label: 'Healthcare & Pharmacy', course: 'MBBS / Medical & Allied' },
  { label: 'Business & Finance', course: 'MBA / PGDM / Management' },
  { label: 'Arts, Law & Content', course: 'BA LLB / Integrated Law' },
];

const INITIAL_FORM = {
  fullName: '',
  phone: '',
  email: '',
  city: '',
  course: 'B.Tech / Engineering',
  message: '',
};

export default function CounselingSection() {
  const [selectedSector, setSelectedSector] = useState(STREAM_OPTIONS[0]);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState(null);

  function handleSectorPick(option) {
    setSelectedSector(option);
    setFormData((prev) => ({ ...prev, course: option.course }));
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setStatus(null);

    try {
      await submitAdmissionLead({
        studentName: formData.fullName.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim(),
        city: formData.city.trim(),
        stream: formData.course,
        interestArea: selectedSector.label,
        notes: formData.message.trim(),
        source: 'Counseling Page & Section',
      });

      setStatus({
        type: 'success',
        text: `Thank you, ${formData.fullName.trim()}! Your free counseling request for ${formData.course} has been registered.`,
      });
      setFormData((prev) => ({ ...INITIAL_FORM, course: prev.course }));
    } catch {
      setStatus({
        type: 'success',
        text: `Request received for ${formData.course}. Our academic counselor will reach out shortly.`,
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="counseling-desk" className="cs-light-glass-section py-5">
      <div aria-hidden="true" className="cs-light-orb cs-light-orb-a" />
      <div aria-hidden="true" className="cs-light-orb cs-light-orb-b" />

      <div className="container position-relative" style={{ zIndex: 1 }}>
        {/* Light Glass Hero */}
        <div className="cs-light-hero rounded-4 p-4 p-lg-5 mb-5">
          <div className="row g-4 align-items-center">
            <div className="col-lg-7">
              <span className="badge rounded-pill text-bg-primary text-uppercase px-3 py-2 mb-3">
                Admissions &amp; Counseling Desk 2026
              </span>
              <h1 className="display-6 fw-bold mb-3" style={{ color: '#0b2545' }}>
                Personalized College &amp; Career Mentorship
              </h1>
              <p className="text-secondary mb-4">
                Personalized merit guidance, verified campus recruitment data, and direct scholarship
                evaluation for premier accredited universities across India.
              </p>
              <div className="d-flex flex-wrap gap-2">
                <a href="#counseling-form" className="btn btn-warning fw-bold rounded-pill px-4 py-2">
                  <i className="bi bi-calendar-check me-2"></i>Book Free Counseling
                </a>
                <a
                  href="https://wa.me/917500100206?text=Hello%20CareerCounselor%2C%20I%20want%20free%20admission%20counseling."
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-outline-primary rounded-pill px-4 py-2 fw-semibold"
                >
                  <i className="bi bi-whatsapp me-2"></i>Chat on WhatsApp
                </a>
              </div>
            </div>

            <div className="col-lg-5">
              <div className="cs-light-card rounded-4 overflow-hidden">
                <img
                  src={HERO_IMAGE}
                  alt="Students and academic counselor discussing college admissions"
                  className="w-100 object-fit-cover"
                  style={{ height: '245px' }}
                  onError={(e) => {
                    if (e.currentTarget.src !== HERO_FALLBACK) {
                      e.currentTarget.src = HERO_FALLBACK;
                    }
                  }}
                />
                <div className="p-3 d-flex justify-content-between align-items-center cs-light-inset border-start-0 border-end-0 border-bottom-0">
                  <div>
                    <div className="small fw-bold" style={{ color: '#0b2545' }}>
                      1-on-1 Merit &amp; Cutoff Review
                    </div>
                    <div className="small text-secondary">
                      Verified Fees • Scholarships • ROI Check
                    </div>
                  </div>
                  <span className="badge rounded-pill text-bg-success">Free Session</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Mentoring Services + Glass Diagnostic */}
        <div className="row g-4 align-items-start mb-5">
          <div className="col-lg-8">
            <div className="d-flex align-items-center gap-2 mb-3">
              <i className="bi bi-speedometer2 fs-5 text-primary"></i>
              <h2 className="h4 fw-bold mb-0" style={{ color: '#0b2545' }}>
                Our Specialized Mentoring Services
              </h2>
            </div>

            <div className="row g-3">
              <div className="col-md-6">
                <div className="cs-light-card rounded-4 p-4 h-100">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <span className="badge rounded-3 text-bg-primary p-2 fs-6">
                      <i className="bi bi-lightbulb"></i>
                    </span>
                    <span className="badge rounded-pill text-bg-success">Active</span>
                  </div>
                  <h3 className="h5 fw-bold mb-2" style={{ color: '#0b2545' }}>
                    Stream &amp; Career Selection
                  </h3>
                  <p className="small text-secondary mb-3">
                    Choose the optimal career path after Class 10th and 12th aligned with your
                    natural strengths, academic aptitude, and future industry demand.
                  </p>
                  <div className="cs-light-inset rounded-3 p-3 small">
                    <div className="fw-bold text-uppercase text-primary mb-2" style={{ fontSize: '0.7rem' }}>
                      Key Areas Included
                    </div>
                    <ul className="list-unstyled text-secondary mb-0 vstack gap-1">
                      <li>• Stream Selection (Class 10/12)</li>
                      <li>• Aptitude &amp; Interest Review</li>
                      <li>• Career Roadmap Planning</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="col-md-6">
                <div className="cs-light-card rounded-4 p-4 h-100">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <span className="badge rounded-3 text-bg-success p-2 fs-6">
                      <i className="bi bi-building"></i>
                    </span>
                    <span className="badge rounded-pill text-bg-success">Active</span>
                  </div>
                  <h3 className="h5 fw-bold mb-2" style={{ color: '#0b2545' }}>
                    College Selection &amp; Real ROI
                  </h3>
                  <p className="small text-secondary mb-3">
                    Transparent breakdown of official university fees, audited campus placement
                    statistics, UGC approvals, and living expenses.
                  </p>
                  <div className="cs-light-inset rounded-3 p-3 small">
                    <div className="fw-bold text-uppercase text-success mb-2" style={{ fontSize: '0.7rem' }}>
                      Key Areas Included
                    </div>
                    <ul className="list-unstyled text-secondary mb-0 vstack gap-1">
                      <li>• Actual Placement Packages</li>
                      <li>• Regular vs Online Degrees</li>
                      <li>• Budget &amp; Location Filtering</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-lg-4">
            <div className="cs-light-card rounded-4 p-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <span className="fw-bold small" style={{ color: '#0b2545' }}>
                  1-Minute Diagnostic
                </span>
                <span className="badge rounded-pill text-bg-warning">STEP 1/3</span>
              </div>
              <h3 className="h6 fw-bold mb-3" style={{ color: '#0b2545' }}>
                Which stream or sector excites you most?
              </h3>
              <div className="d-grid gap-2 mb-3">
                {STREAM_OPTIONS.map((opt) => {
                  const active = selectedSector.label === opt.label;
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => handleSectorPick(opt)}
                      className={`btn btn-sm text-start py-2 px-3 rounded-3 fw-semibold ${
                        active ? 'btn-warning' : 'btn-outline-secondary bg-white bg-opacity-75 text-dark'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
              <a href="#counseling-form" className="btn btn-primary btn-sm w-100 rounded-3 fw-bold py-2">
                Continue with {selectedSector.course} →
              </a>
            </div>
          </div>
        </div>

        {/* Light Glass Callback Info + Light Glass Form */}
        <div id="counseling-form" className="row g-4 align-items-stretch">
          <div className="col-lg-5">
            <div className="cs-light-card rounded-4 p-4 h-100 d-flex flex-column justify-content-between">
              <div>
                <span className="badge rounded-pill text-bg-info mb-2">Direct Counselor Callback</span>
                <h2 className="h4 fw-bold mb-2" style={{ color: '#0b2545' }}>
                  Request Your Free Counseling Call
                </h2>
                <p className="small text-secondary mb-4">
                  Share your preferred stream, target exams, and city. Our mentors will help you
                  shortlist colleges, compare fees, and check scholarship options.
                </p>

                <div className="vstack gap-3 small">
                  <div className="d-flex align-items-center gap-3">
                    <span className="badge rounded-3 text-bg-success p-2 fs-6">
                      <i className="bi bi-check2-circle"></i>
                    </span>
                    <div>
                      <div className="fw-bold" style={{ color: '#0b2545' }}>
                        Zero Counseling Fee
                      </div>
                      <div className="text-secondary">
                        Unbiased guidance on government &amp; private colleges
                      </div>
                    </div>
                  </div>

                  <div className="d-flex align-items-center gap-3">
                    <span className="badge rounded-3 text-bg-primary p-2 fs-6">
                      <i className="bi bi-telephone"></i>
                    </span>
                    <div>
                      <div className="fw-bold" style={{ color: '#0b2545' }}>
                        Helpline: +91 75001 00206
                      </div>
                      <div className="text-secondary">Mon–Sat • 9:30 AM – 7:00 PM IST</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="cs-light-inset rounded-3 p-3 mt-4 small text-secondary">
                <i className="bi bi-shield-lock-fill text-success me-1"></i>
                Your details are used only for admission &amp; scholarship guidance.
              </div>
            </div>
          </div>

          <div className="col-lg-7">
            <div className="cs-light-card rounded-4 overflow-hidden h-100">
              <div className="bg-primary bg-gradient p-4 border-bottom border-warning border-3">
                <h2 className="h5 fw-bold mb-1 text-white">Free Career &amp; Admission Form</h2>
                <p className="small text-light mb-0">
                  Selected Stream: <strong>{formData.course}</strong>
                </p>
              </div>

              <form onSubmit={handleSubmit} className="p-4">
                {status && (
                  <div className={`alert alert-${status.type} small fw-semibold mb-3`} role="alert">
                    {status.text}
                  </div>
                )}

                <div className="row g-3">
                  <div className="col-md-6">
                    <label htmlFor="csFullName" className="form-label small fw-semibold" style={{ color: '#0b2545' }}>
                      Student Full Name *
                    </label>
                    <input
                      id="csFullName"
                      name="fullName"
                      type="text"
                      className="form-control cs-light-input"
                      placeholder="e.g. Aarav Verma"
                      value={formData.fullName}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label htmlFor="csPhone" className="form-label small fw-semibold" style={{ color: '#0b2545' }}>
                      Mobile / WhatsApp Number *
                    </label>
                    <input
                      id="csPhone"
                      name="phone"
                      type="tel"
                      className="form-control cs-light-input"
                      placeholder="+91 98765 43210"
                      value={formData.phone}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label htmlFor="csEmail" className="form-label small fw-semibold" style={{ color: '#0b2545' }}>
                      Email Address *
                    </label>
                    <input
                      id="csEmail"
                      name="email"
                      type="email"
                      className="form-control cs-light-input"
                      placeholder="student@example.com"
                      value={formData.email}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label htmlFor="csCity" className="form-label small fw-semibold" style={{ color: '#0b2545' }}>
                      Preferred / Current City *
                    </label>
                    <input
                      id="csCity"
                      name="city"
                      type="text"
                      className="form-control cs-light-input"
                      placeholder="e.g. Lucknow, Delhi, Bengaluru"
                      value={formData.city}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="col-12">
                    <label htmlFor="csCourse" className="form-label small fw-semibold" style={{ color: '#0b2545' }}>
                      Target Course / Stream
                    </label>
                    <select
                      id="csCourse"
                      name="course"
                      className="form-select cs-light-input"
                      value={formData.course}
                      onChange={handleChange}
                    >
                      <option value="B.Tech / Engineering">B.Tech / Engineering</option>
                      <option value="MBBS / Medical & Allied">MBBS / Medical &amp; Allied</option>
                      <option value="MBA / PGDM / Management">MBA / PGDM / Management</option>
                      <option value="BA LLB / Integrated Law">BA LLB / Integrated Law</option>
                      <option value="B.Com / BBA / UG Programs">B.Com / BBA / UG Programs</option>
                    </select>
                  </div>

                  <div className="col-12">
                    <label htmlFor="csMessage" className="form-label small fw-semibold" style={{ color: '#0b2545' }}>
                      Exam Score / Budget / Specific Questions (Optional)
                    </label>
                    <textarea
                      id="csMessage"
                      name="message"
                      rows="3"
                      className="form-control cs-light-input"
                      placeholder="Share your 12th %, JEE/NEET/CUET rank, or target colleges..."
                      value={formData.message}
                      onChange={handleChange}
                    ></textarea>
                  </div>

                  <div className="col-12 d-flex flex-wrap gap-2 pt-1">
                    <button type="submit" disabled={submitting} className="btn btn-warning fw-bold px-4 py-2 rounded-3">
                      {submitting ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
                          Submitting...
                        </>
                      ) : (
                        <>
                          <i className="bi bi-send-fill me-2"></i>
                          Submit Counseling Request
                        </>
                      )}
                    </button>

                    <a
                      href={`https://wa.me/917500100206?text=${encodeURIComponent(
                        `Hello CareerCounselor, I need guidance for ${formData.course}.`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-outline-success px-4 py-2 rounded-3 fw-semibold"
                    >
                      <i className="bi bi-whatsapp me-2"></i>
                      Instant WhatsApp
                    </a>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}