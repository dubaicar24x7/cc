'use client';

import { useEffect, useRef, useState } from 'react';
import { push, ref, set } from 'firebase/database';
import { toast } from 'sonner';
import { db } from '@/services/firebase';

const EMPTY_FORM = {
  name: '',
  email: '',
  phone: '',
  subject: '',
  message: '',
};

const SUBJECT_OPTIONS = [
  'Admission / Counseling / Enquiry',
  'B.Tech / Engineering Guidance',
  'MBBS / Medical & Allied',
  'MBA / PGDM / Management',
  'Scholarship & Cutoff Check',
];

const CONTACT_INFO = [
  {
    icon: 'bi-geo-alt-fill',
    title: 'Admissions Desk',
    detail: 'Uttar Pradesh, India',
    subtext: 'In-person & virtual counseling available',
    href: 'counseling',
  },
  {
    icon: 'bi-telephone-fill',
    title: 'Direct Helpline',
    detail: '+91 75001 00206',
    subtext: 'Call or WhatsApp for quick queries',
    href: 'tel:+917500100206',
  },
  {
    icon: 'bi-clock-fill',
    title: 'Working Hours',
    detail: 'Mon – Sat • 9:30 AM – 7:00 PM',
    subtext: 'Sunday by prior appointment',
    href: null,
  },
];

export default function ContactFormSection({
  nodePath = 'contacts',
  onSubmitted,
  onNotify,
}) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [focusedField, setFocusedField] = useState(null);
  const [hoveredCard, setHoveredCard] = useState(null);
  const sectionRef = useRef(null);

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;

    const targets = root.querySelectorAll('[data-anim]');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );

    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const setField = (key) => (e) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const notify = (msg, isError = false) => {
    (isError ? toast.error : toast.success)(msg);
    onNotify?.(msg);
  };

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        subject: form.subject.trim(),
        message: form.message.trim(),
        status: 'new',
        createdAt: Date.now(),
      };

      let savedId = null;
      if (db) {
        const newRef = push(ref(db, nodePath));
        await set(newRef, payload);
        savedId = newRef.key;
      }

      onSubmitted?.({ id: savedId, ...payload });
      setForm(EMPTY_FORM);
      notify('Message sent successfully. Our counselor will reach out soon!');
    } catch (err) {
      notify(err?.message || 'Could not send message', true);
    } finally {
      setSubmitting(false);
    }
  }

  const getFieldBoxStyle = (fieldName) => {
    const isFocused = focusedField === fieldName;
    return {
      backgroundColor: isFocused ? '#ffffff' : '#f8fafc',
      border: isFocused ? '1.5px solid #2563eb' : '1.5px solid #e2e8f0',
      boxShadow: isFocused ? '0 0 0 4px rgba(37, 99, 235, 0.12)' : 'none',
      transition: 'all 0.2s ease',
    };
  };

  return (
    <section
      ref={sectionRef}
      className="py-5 px-3 position-relative overflow-hidden"
      style={{
        background:
          'linear-gradient(180deg, #eff6ff 0%, #f8fafc 45%, #ffffff 100%)',
      }}
    >
      <div className="container position-relative" style={{ maxWidth: 1100, zIndex: 1 }}>
        {/* Section Header */}
        <div className="text-center mx-auto mb-4 mb-md-5" style={{ maxWidth: 640 }}>
          <div data-anim="fade-up">
            <span
              className="d-inline-flex align-items-center gap-2 px-3 py-1 rounded-pill fw-semibold mb-2"
              style={{
                backgroundColor: '#dbeafe',
                color: '#1d4ed8',
                fontSize: '0.8rem',
                border: '1px solid #bfdbfe',
              }}
            >
              <i className="bi bi-headset" />
              Get in Touch
            </span>
          </div>

          <h2
            data-anim="heading-down"
            data-delay="1"
            className="fw-bolder mb-2"
            style={{
              color: '#0f172a',
              fontSize: 'clamp(1.65rem, 3vw, 2.25rem)',
              letterSpacing: '-0.02em',
            }}
          >
            Start Your <span style={{ color: '#2563eb' }}>Admission Journey</span>
          </h2>

          <p
            data-anim="subtitle-up"
            data-delay="2"
            className="text-secondary mb-0"
            style={{ fontSize: '0.96rem', lineHeight: 1.6 }}
          >
            Have questions about courses, cutoffs, or scholarships? Drop us a message and our counselors will guide you step by step.
          </p>
        </div>

        {/* Main Card Container */}
        <div
          data-anim="zoom-in"
          data-delay="1"
          className="rounded-4 overflow-hidden bg-white"
          style={{
            border: '1px solid #e2e8f0',
            boxShadow: '0 24px 48px -16px rgba(15, 23, 42, 0.1)',
          }}
        >
          <div className="row g-0">
            {/* LEFT COLUMN: Form */}
            <div className="col-lg-7 p-4 p-md-5">
              <div data-anim="fade-right" data-delay="1" className="mb-4">
                <h3 className="fw-bold mb-1" style={{ fontSize: '1.25rem', color: '#0f172a' }}>
                  Send Us a Message
                </h3>
                <p className="text-secondary mb-0" style={{ fontSize: '0.84rem' }}>
                  Fill out the form below and we&apos;ll connect you with an admissions advisor.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="row g-3">
                {/* Full Name */}
                <div className="col-12 col-sm-6" data-anim="fade-up" data-delay="1">
                  <label
                    htmlFor="cfName"
                    className="form-label fw-semibold mb-1"
                    style={{ fontSize: '0.82rem', color: '#1e293b' }}
                  >
                    Full Name <span className="text-danger">*</span>
                  </label>
                  <div
                    className="d-flex align-items-center gap-2 px-3 py-2 rounded-3"
                    style={getFieldBoxStyle('name')}
                  >
                    <i
                      className="bi bi-person-fill flex-shrink-0"
                      style={{ color: focusedField === 'name' ? '#2563eb' : '#64748b' }}
                    />
                    <input
                      id="cfName"
                      type="text"
                      className="form-control border-0 bg-transparent p-0 shadow-none"
                      style={{ fontSize: '0.88rem', lineHeight: 1.45, color: '#0f172a' }}
                      placeholder="Enter your full name"
                      value={form.name}
                      onChange={setField('name')}
                      onFocus={() => setFocusedField('name')}
                      onBlur={() => setFocusedField(null)}
                      required
                    />
                  </div>
                </div>

                {/* Email */}
                <div className="col-12 col-sm-6" data-anim="fade-up" data-delay="2">
                  <label
                    htmlFor="cfEmail"
                    className="form-label fw-semibold mb-1"
                    style={{ fontSize: '0.82rem', color: '#1e293b' }}
                  >
                    Email Address <span className="text-danger">*</span>
                  </label>
                  <div
                    className="d-flex align-items-center gap-2 px-3 py-2 rounded-3"
                    style={getFieldBoxStyle('email')}
                  >
                    <i
                      className="bi bi-envelope-fill flex-shrink-0"
                      style={{ color: focusedField === 'email' ? '#2563eb' : '#64748b' }}
                    />
                    <input
                      id="cfEmail"
                      type="email"
                      className="form-control border-0 bg-transparent p-0 shadow-none"
                      style={{ fontSize: '0.88rem', lineHeight: 1.45, color: '#0f172a' }}
                      placeholder="you@example.com"
                      value={form.email}
                      onChange={setField('email')}
                      onFocus={() => setFocusedField('email')}
                      onBlur={() => setFocusedField(null)}
                      required
                    />
                  </div>
                </div>

                {/* Phone */}
                <div className="col-12 col-sm-6" data-anim="fade-up" data-delay="2">
                  <label
                    htmlFor="cfPhone"
                    className="form-label fw-semibold mb-1"
                    style={{ fontSize: '0.82rem', color: '#1e293b' }}
                  >
                    Phone Number
                  </label>
                  <div
                    className="d-flex align-items-center gap-2 px-3 py-2 rounded-3"
                    style={getFieldBoxStyle('phone')}
                  >
                    <i
                      className="bi bi-telephone-fill flex-shrink-0"
                      style={{ color: focusedField === 'phone' ? '#2563eb' : '#64748b' }}
                    />
                    <input
                      id="cfPhone"
                      type="tel"
                      className="form-control border-0 bg-transparent p-0 shadow-none"
                      style={{ fontSize: '0.88rem', lineHeight: 1.45, color: '#0f172a' }}
                      placeholder="+91 75001 00206"
                      value={form.phone}
                      onChange={setField('phone')}
                      onFocus={() => setFocusedField('phone')}
                      onBlur={() => setFocusedField(null)}
                    />
                  </div>
                </div>

                {/* Subject */}
                <div className="col-12 col-sm-6" data-anim="fade-up" data-delay="3">
                  <label
                    htmlFor="cfSubject"
                    className="form-label fw-semibold mb-1"
                    style={{ fontSize: '0.82rem', color: '#1e293b' }}
                  >
                    Area of Interest
                  </label>
                  <div
                    className="d-flex align-items-center gap-2 px-3 py-2 rounded-3"
                    style={getFieldBoxStyle('subject')}
                  >
                    <i
                      className="bi bi-mortarboard-fill flex-shrink-0"
                      style={{ color: focusedField === 'subject' ? '#2563eb' : '#64748b' }}
                    />
                    <select
                      id="cfSubject"
                      className="w-100 border-0 bg-transparent pe-4 shadow-none"
                      style={{
                        fontSize: '0.88rem',
                        lineHeight: 1.45,
                        color: form.subject ? '#0f172a' : '#64748b',
                        outline: 'none',
                        cursor: 'pointer',
                      }}
                      value={form.subject}
                      onChange={setField('subject')}
                      onFocus={() => setFocusedField('subject')}
                      onBlur={() => setFocusedField(null)}
                    >
                      <option value="">Select a topic</option>
                      {SUBJECT_OPTIONS.map((opt) => (
                        <option key={opt} value={opt} style={{ color: '#0f172a' }}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Message */}
                <div className="col-12" data-anim="fade-up" data-delay="3">
                  <label
                    htmlFor="cfMessage"
                    className="form-label fw-semibold mb-1"
                    style={{ fontSize: '0.82rem', color: '#1e293b' }}
                  >
                    Your Message <span className="text-danger">*</span>
                  </label>
                  <div
                    className="d-flex align-items-start gap-2 px-3 py-2 rounded-3"
                    style={getFieldBoxStyle('message')}
                  >
                    <i
                      className="bi bi-chat-dots-fill flex-shrink-0 mt-1"
                      style={{ color: focusedField === 'message' ? '#2563eb' : '#64748b' }}
                    />
                    <textarea
                      id="cfMessage"
                      rows={4}
                      className="form-control border-0 bg-transparent p-0 shadow-none"
                      style={{
                        fontSize: '0.88rem',
                        lineHeight: 1.5,
                        color: '#0f172a',
                        resize: 'none',
                      }}
                      placeholder="Tell us about your preferred course, college, or query..."
                      value={form.message}
                      onChange={setField('message')}
                      onFocus={() => setFocusedField('message')}
                      onBlur={() => setFocusedField(null)}
                      required
                    />
                  </div>
                </div>

                {/* Actions */}
                <div
                  className="col-12 pt-2 d-flex flex-wrap align-items-center gap-2"
                  data-anim="fade-up"
                  data-delay="4"
                >
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn rounded-3 px-4 py-2 fw-semibold border-0 d-inline-flex align-items-center gap-2"
                    style={{
                      background:
                        'linear-gradient(135deg, #2563eb 0%, #1d4ed8 60%, #1e3a8a 100%)',
                      color: '#ffffff',
                      fontSize: '0.88rem',
                      boxShadow: '0 8px 20px -6px rgba(37, 99, 235, 0.55)',
                    }}
                  >
                    <i className="bi bi-send-fill" style={{ fontSize: '0.8rem' }} />
                    <span>{submitting ? 'Sending...' : 'Submit Message'}</span>
                    <i className="bi bi-arrow-right" style={{ fontSize: '0.82rem' }} />
                  </button>

                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => setForm(EMPTY_FORM)}
                    className="btn rounded-3 px-3 py-2 fw-semibold d-inline-flex align-items-center gap-2"
                    style={{
                      backgroundColor: '#f8fafc',
                      color: '#475569',
                      border: '1.5px solid #e2e8f0',
                      fontSize: '0.88rem',
                    }}
                  >
                    <i className="bi bi-arrow-counterclockwise" />
                    <span>Reset</span>
                  </button>
                </div>
              </form>
            </div>

            {/* RIGHT COLUMN: Contact Info Panel */}
            <div
              className="col-lg-5 p-4 p-md-5 text-white d-flex flex-column justify-content-center position-relative overflow-hidden"
              style={{
                background:
                  'linear-gradient(150deg, #0f172a 0%, #1e3a8a 45%, #2563eb 100%)',
              }}
            >
              <div
                className="position-absolute rounded-circle"
                style={{
                  width: 220,
                  height: 220,
                  top: -70,
                  right: -70,
                  background: 'radial-gradient(circle, rgba(96,165,250,0.28) 0%, transparent 70%)',
                  pointerEvents: 'none',
                }}
              />
              <div
                className="position-absolute rounded-circle"
                style={{
                  width: 180,
                  height: 180,
                  bottom: -60,
                  left: -50,
                  background: 'radial-gradient(circle, rgba(59,130,246,0.25) 0%, transparent 70%)',
                  pointerEvents: 'none',
                }}
              />

              <div className="position-relative" style={{ zIndex: 1 }}>
                <div data-anim="fade-left" data-delay="1">
                  <span
                    className="d-inline-block px-2 py-1 rounded-2 fw-semibold mb-2"
                    style={{
                      fontSize: '0.72rem',
                      backgroundColor: 'rgba(255, 255, 255, 0.14)',
                      color: '#bfdbfe',
                      letterSpacing: '0.03em',
                    }}
                  >
                    DIRECT SUPPORT
                  </span>
                  <h3 className="fw-bold mb-2" style={{ fontSize: '1.4rem' }}>
                    Contact Information
                  </h3>
                  <p
                    className="mb-4"
                    style={{ color: '#dbeafe', fontSize: '0.88rem', lineHeight: 1.55 }}
                  >
                    Prefer speaking directly with an admissions counselor? Reach out through any of the channels below.
                  </p>
                </div>

                <div className="d-flex flex-column gap-3">
                  {CONTACT_INFO.map((item, idx) => {
                    const Wrapper = item.href ? 'a' : 'div';
                    const isHovered = hoveredCard === item.title;

                    return (
                      <div
                        key={item.title}
                        data-anim="fade-left"
                        data-delay={String(idx + 2)}
                      >
                        <Wrapper
                          {...(item.href ? { href: item.href } : {})}
                          onMouseEnter={() => setHoveredCard(item.title)}
                          onMouseLeave={() => setHoveredCard(null)}
                          className="d-flex align-items-center justify-content-between gap-3 p-3 rounded-3 text-decoration-none text-white"
                          style={{
                            backgroundColor: isHovered
                              ? 'rgba(255, 255, 255, 0.18)'
                              : 'rgba(255, 255, 255, 0.1)',
                            border: '1px solid rgba(255, 255, 255, 0.18)',
                            transform: isHovered ? 'translateY(-2px)' : 'translateY(0)',
                            transition: 'all 0.22s ease',
                          }}
                        >
                          <div className="d-flex align-items-start gap-3 min-w-0">
                            <span
                              className="rounded-3 d-inline-flex align-items-center justify-content-center flex-shrink-0"
                              style={{
                                width: 40,
                                height: 40,
                                backgroundColor: 'rgba(255, 255, 255, 0.18)',
                              }}
                            >
                              <i className={`bi ${item.icon}`} style={{ fontSize: '1.05rem' }} />
                            </span>
                            <div className="min-w-0">
                              <div
                                className="fw-semibold text-uppercase"
                                style={{
                                  fontSize: '0.7rem',
                                  letterSpacing: '0.05em',
                                  color: '#93c5fd',
                                }}
                              >
                                {item.title}
                              </div>
                              <div className="fw-bold" style={{ fontSize: '0.94rem' }}>
                                {item.detail}
                              </div>
                              <div style={{ fontSize: '0.76rem', color: '#dbeafe' }}>
                                {item.subtext}
                              </div>
                            </div>
                          </div>

                          {item.href && (
                            <i
                              className="bi bi-chevron-right flex-shrink-0"
                              style={{
                                color: '#bfdbfe',
                                transform: isHovered ? 'translateX(3px)' : 'translateX(0)',
                                transition: 'transform 0.2s ease',
                              }}
                            />
                          )}
                        </Wrapper>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}