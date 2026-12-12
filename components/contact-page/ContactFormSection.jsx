'use client';

import { useState } from 'react';
import { push, ref, set } from 'firebase/database';
import { toast } from 'sonner';
import { db } from '@/services/firebase';
import contactBg from '../../assets/contactbg.png';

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

export default function ContactFormSection({
  nodePath = 'contacts',
  onSubmitted,
  onNotify,
  bgImage = contactBg,
}) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  const bgSrc =
    typeof bgImage === 'string' ? bgImage : bgImage?.src || '';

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
      notify('Message sent successfully.');
    } catch (err) {
      notify(err?.message || 'Could not send message', true);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="py-4 px-2 px-sm-3"
      style={{
        background:
          'linear-gradient(180deg, rgba(219, 234, 254, 0.72) 0%, rgba(239, 246, 255, 0.55) 55%, rgba(248, 250, 252, 0.9) 100%)',
      }}
    >
      <div
        className="cc-card position-relative overflow-hidden rounded-4 border-0 shadow-none mx-auto"
        style={{
          maxWidth: 1040,
          minHeight: 505,
          backgroundColor: 'transparent',
          boxShadow: 'none',
        }}
      >
        {/* Base ContactBG Artwork */}
        {bgSrc && (
          <img
            src={bgSrc}
            alt="Contact Us Background"
            className="position-absolute top-0 start-0 w-100 h-100 d-none d-lg-block"
            style={{
              objectFit: 'fill',
              zIndex: 0,
              pointerEvents: 'none',
            }}
          />
        )}

        {/* Mobile / Tablet Header Fallback */}
        <div className="d-lg-none p-3 pb-2 bg-white" style={{ zIndex: 2 }}>
          <div className="d-flex align-items-center gap-2 mb-1">
            <span
              className="d-inline-block rounded-pill"
              style={{ width: 18, height: 3, backgroundColor: '#1d4ed8' }}
            />
            <span className="fw-semibold" style={{ fontSize: '0.78rem', color: '#1d4ed8' }}>
              Get in Touch
            </span>
          </div>
          <h1 className="fw-bolder mb-1" style={{ fontSize: '1.75rem', color: '#0f172a' }}>
            Contact <span style={{ color: '#1d4ed8' }}>Us</span>
          </h1>
          <p className="text-secondary small mb-0">
            Have a question? We&apos;re here to help. Send us a message and we&apos;ll get back to you shortly.
          </p>
        </div>

        {/* Interactive Overlay Content */}
        <div
          className="row g-0 position-relative h-100 align-items-start     mt-3"
          style={{ zIndex: 2, minHeight: 505 }}
        >
          {/* LEFT FORM OVERLAY */}
          <div className="col-lg-7 px-3 px-sm-4 px-lg-4 pt- pt-lg-0 pb-3 pb-lg-4">
            <form
              onSubmit={handleSubmit}
              className="row g-2"
              style={{ paddingTop: '112px' }}
            >
              {/* Full Name */}
              <div className="col-12 col-sm-6">
                <div
                  className="d-flex align-items-center gap-2 px-3 py-2 rounded-3"
                  style={{
                    backgroundColor: '#f3f6fb',
                  }}
                >
                  <i
                    className="bi bi-person-fill flex-shrink-0"
                    style={{ color: '#1d4ed8', fontSize: '0.95rem' }}
                  />
                  <div className="w-100 min-w-0">
                    <label
                      htmlFor="cfName"
                      className="d-block fw-bold mb-0"
                      style={{ fontSize: '0.72rem', color: '#0f172a', lineHeight: 1.2 }}
                    >
                      Full Name *
                    </label>
                    <input
                      id="cfName"
                      type="text"
                      className="form-control border-0 bg-transparent p-0 shadow-none"
                      style={{ fontSize: '0.75rem', color: '#475569', height: 17 }}
                      placeholder="Enter your full name"
                      value={form.name}
                      onChange={setField('name')}
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Email */}
              <div className="col-12 col-sm-6">
                <div
                  className="d-flex align-items-center gap-2 px-3 py-2 rounded-3"
                  style={{
                    backgroundColor: '#f3f6fb',
                  }}
                >
                  <i
                    className="bi bi-envelope-fill flex-shrink-0"
                    style={{ color: '#1d4ed8', fontSize: '0.92rem' }}
                  />
                  <div className="w-100 min-w-0">
                    <label
                      htmlFor="cfEmail"
                      className="d-block fw-bold mb-0"
                      style={{ fontSize: '0.72rem', color: '#0f172a', lineHeight: 1.2 }}
                    >
                      Email *
                    </label>
                    <input
                      id="cfEmail"
                      type="email"
                      className="form-control border-0 bg-transparent p-0 shadow-none"
                      style={{ fontSize: '0.75rem', color: '#475569', height: 17 }}
                      placeholder="you@example.com"
                      value={form.email}
                      onChange={setField('email')}
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Phone */}
              <div className="col-12 col-sm-6">
                <div
                  className="d-flex align-items-center gap-2 px-3 py-2 rounded-3"
                  style={{
                    backgroundColor: '#f3f6fb',
                  }}
                >
                  <i
                    className="bi bi-telephone-fill flex-shrink-0"
                    style={{ color: '#1d4ed8', fontSize: '0.92rem' }}
                  />
                  <div className="w-100 min-w-0">
                    <label
                      htmlFor="cfPhone"
                      className="d-block fw-bold mb-0"
                      style={{ fontSize: '0.72rem', color: '#0f172a', lineHeight: 1.2 }}
                    >
                      Phone
                    </label>
                    <input
                      id="cfPhone"
                      type="tel"
                      className="form-control border-0 bg-transparent p-0 shadow-none"
                      style={{ fontSize: '0.75rem', color: '#475569', height: 17 }}
                      placeholder="+91 75001 00206"
                      value={form.phone}
                      onChange={setField('phone')}
                    />
                  </div>
                </div>
              </div>

              {/* Subject */}
              <div className="col-12 col-sm-6">
                <div
                  className="d-flex align-items-center gap-2 px-3 py-2 rounded-3"
                  style={{
                    backgroundColor: '#f3f6fb',
                  }}
                >
                  <i
                    className="bi bi-people-fill flex-shrink-0"
                    style={{ color: '#1d4ed8', fontSize: '0.95rem' }}
                  />
                  <div className="w-100 min-w-0">
                    <label
                      htmlFor="cfSubject"
                      className="d-block fw-bold mb-0"
                      style={{ fontSize: '0.72rem', color: '#0f172a', lineHeight: 1.2 }}
                    >
                      Subject
                    </label>
                    <select
                      id="cfSubject"
                      className="form-select border-0 bg-transparent p-0 shadow-none"
                      style={{ fontSize: '0.75rem', color: '#475569', height: 17 }}
                      value={form.subject}
                      onChange={setField('subject')}
                    >
                      <option value="">Select a subject</option>
                      {SUBJECT_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Message */}
              <div className="col-12">
                <div
                  className="d-flex align-items-start gap-2 px-3 py-2 rounded-3"
                  style={{
                    backgroundColor: '#f3f6fb',
                  }}
                >
                  <i
                    className="bi bi-chat-dots-fill flex-shrink-0 mt-1"
                    style={{ color: '#1d4ed8', fontSize: '0.92rem' }}
                  />
                  <div className="w-100 min-w-0">
                    <label
                      htmlFor="cfMessage"
                      className="d-block fw-bold mb-1"
                      style={{ fontSize: '0.72rem', color: '#0f172a', lineHeight: 1.2 }}
                    >
                      Your Message *
                    </label>
                    <textarea
                      id="cfMessage"
                      rows={2}
                      className="form-control border-0 bg-transparent p-0 shadow-none"
                      style={{
                        fontSize: '0.75rem',
                        color: '#475569',
                        resize: 'none',
                      }}
                      placeholder="Write your message..."
                      value={form.message}
                      onChange={setField('message')}
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Submit Message & Reset Buttons */}
              <div className="col-12 pt-2 d-flex flex-wrap align-items-center gap-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn rounded-3 px-3 py-2 fw-semibold border-0 d-inline-flex align-items-center gap-2"
                  style={{
                    background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 55%, #172554 100%)',
                    color: '#ffffff',
                    fontSize: '0.8rem',
                    boxShadow: 'none',
                  }}
                >
                  <i className="bi bi-send-fill" style={{ fontSize: '0.74rem' }} />
                  <span>{submitting ? 'Sending...' : 'Submit Message'}</span>
                  <i className="bi bi-chevron-right" style={{ fontSize: '0.72rem' }} />
                </button>

                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => setForm(EMPTY_FORM)}
                  className="btn rounded-3 px-3 py-2 fw-semibold bg-white d-inline-flex align-items-center gap-2"
                  style={{
                    border: '1.5px solid #2563eb',
                    color: '#1d4ed8',
                    fontSize: '0.8rem',
                    boxShadow: 'none',
                  }}
                >
                  <i className="bi bi-arrow-clockwise" />
                  <span>Reset</span>
                </button>
              </div>
            </form>
          </div>

          {/* RIGHT FLOATING CONTACT CARD */}
          <div
            className="col-lg-5 px-3 px-sm-4 pb-3"
            style={{ marginTop: '262px' }}
          >
            <div
              className="rounded-4 overflow-hidden ms-lg-auto"
              style={{
                maxWidth: 315,
                backgroundColor: '#ffffff',
                boxShadow: 'none',
              }}
            >
              <a
                href="#counseling-desk"
                className="d-flex align-items-center justify-content-between px-3 py-2 text-decoration-none"
                style={{ borderBottom: '1px solid #f1f5f9' }}
              >
                <div className="d-flex align-items-center gap-2">
                  <span
                    className="rounded-circle d-inline-flex align-items-center justify-content-center text-white flex-shrink-0"
                    style={{ width: 26, height: 26, backgroundColor: '#1d4ed8' }}
                  >
                    <i className="bi bi-geo-alt-fill" style={{ fontSize: '0.74rem' }} />
                  </span>
                  <div>
                    <div className="fw-bold text-dark" style={{ fontSize: '0.72rem', lineHeight: 1.2 }}>
                      Location
                    </div>
                    <div className="text-secondary" style={{ fontSize: '0.65rem' }}>
                      India Admissions Desk • Uttar Pradesh
                    </div>
                  </div>
                </div>
                <i className="bi bi-chevron-right text-secondary small" />
              </a>

              <a
                href="tel:+917500100206"
                className="d-flex align-items-center justify-content-between px-3 py-2 text-decoration-none"
                style={{ borderBottom: '1px solid #f1f5f9' }}
              >
                <div className="d-flex align-items-center gap-2">
                  <span
                    className="rounded-circle d-inline-flex align-items-center justify-content-center text-white flex-shrink-0"
                    style={{ width: 26, height: 26, backgroundColor: '#1d4ed8' }}
                  >
                    <i className="bi bi-telephone-fill" style={{ fontSize: '0.72rem' }} />
                  </span>
                  <div>
                    <div className="fw-bold text-dark" style={{ fontSize: '0.72rem', lineHeight: 1.2 }}>
                      Phone
                    </div>
                    <div className="text-secondary" style={{ fontSize: '0.65rem' }}>
                      +91 75001 00206
                    </div>
                  </div>
                </div>
                <i className="bi bi-chevron-right text-secondary small" />
              </a>

              <div className="d-flex align-items-center justify-content-between px-3 py-2">
                <div className="d-flex align-items-center gap-2">
                  <span
                    className="rounded-circle d-inline-flex align-items-center justify-content-center text-white flex-shrink-0"
                    style={{ width: 26, height: 26, backgroundColor: '#1d4ed8' }}
                  >
                    <i className="bi bi-clock-fill" style={{ fontSize: '0.72rem' }} />
                  </span>
                  <div>
                    <div className="fw-bold text-dark" style={{ fontSize: '0.72rem', lineHeight: 1.2 }}>
                      Hours
                    </div>
                    <div className="text-secondary" style={{ fontSize: '0.65rem' }}>
                      Mon–Sat • 9:30 AM – 7:00 PM
                    </div>
                  </div>
                </div>
                <i className="bi bi-chevron-right text-secondary small" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}