'use client';

import { useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { get, ref } from 'firebase/database';
import { toast } from 'sonner';
import { auth, db } from '@/services/firebase';
import { submitAdmissionLead } from '@/services/collegesDb';

const CONTACT_EMAIL = 'Careercounselor1001@gmail.com';
const WHATSAPP_DIRECT_URL = 'https://wa.me/917500100206';
const WHATSAPP_COMMUNITY_URL = 'https://chat.whatsapp.com/EhlaEB60AcECULSwd7mDfa';
const INSTAGRAM_URL =
  'https://www.instagram.com/my_careercounselor?hvrq=MWdlMmZnc3Zod2c2bA==';

const CHANNELS = [
  {
    id: 'email',
    label: 'Email Support',
    value: CONTACT_EMAIL,
    href: `mailto:${CONTACT_EMAIL}`,
    icon: 'bi-envelope-fill',
    accent: '#0b2545',
    badgeBg: '#e2e8f0',
    cardBg: '#f8fafc',
    cta: 'Mail',
    external: false,
    copyValue: CONTACT_EMAIL,
  },
  {
    id: 'wa-direct',
    label: 'Message Career Counselor',
    value: '+91 75001 00206',
    href: WHATSAPP_DIRECT_URL,
    icon: 'bi-whatsapp',
    accent: '#15803d',
    badgeBg: '#bbf7d0',
    cardBg: '#f0fdf4',
    cta: 'Chat',
    external: true,
  },
  {
    id: 'wa-community',
    label: 'WhatsApp Community',
    value: 'Join Student Group',
    href: WHATSAPP_COMMUNITY_URL,
    icon: 'bi-people-fill',
    accent: '#0f766e',
    badgeBg: '#99f6e4',
    cardBg: '#f0fdfa',
    cta: 'Join',
    external: true,
  },
  {
    id: 'instagram',
    label: 'Instagram',
    value: '@my_careercounselor',
    href: INSTAGRAM_URL,
    icon: 'bi-instagram',
    accent: '#d97706',
    badgeBg: '#fde68a',
    cardBg: '#fffbeb',
    cta: 'Follow',
    external: true,
  },
];

const INITIAL_FORM = {
  fullName: '',
  phone: '',
  email: '',
  city: '',
  course: 'B.Tech / Engineering',
  message: '',
};

export default function GetInTouchSection() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [autoFilledFrom, setAutoFilledFrom] = useState('');

  useEffect(() => {
    if (!auth) return undefined;

    return onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setAutoFilledFrom('');
        return;
      }

      let profile = {};
      if (db) {
        try {
          const snap = await get(ref(db, `users/${user.uid}`));
          if (snap.exists()) profile = snap.val() || {};
        } catch {
          // Ignore profile read failure; fallback to auth fields
        }
      }

      const nextName = profile.fullName || profile.name || user.displayName || '';
      const nextEmail = profile.email || user.email || '';
      const nextPhone = profile.phone || profile.mobile || user.phoneNumber || '';
      const nextCity = profile.city || '';
      const nextCourse = profile.course || profile.stream || '';

      setForm((prev) => ({
        ...prev,
        fullName: prev.fullName || nextName,
        email: prev.email || nextEmail,
        phone: prev.phone || nextPhone,
        city: prev.city || nextCity,
        course: nextCourse || prev.course,
      }));

      if (nextName || nextEmail || nextPhone) {
        setAutoFilledFrom(nextEmail || nextName || 'Account');
      }
    });
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      toast.success('Email copied to clipboard');
    } catch {
      toast.info(CONTACT_EMAIL);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.phone.trim() || submitting) return;

    setSubmitting(true);
    try {
      await submitAdmissionLead({
        studentName: form.fullName.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        city: form.city.trim(),
        stream: form.course,
        notes: form.message.trim(),
        source: 'Get In Touch Section',
      });
      toast.success('Inquiry sent! Our counselor will contact you shortly.');
      setForm((prev) => ({ ...INITIAL_FORM, fullName: prev.fullName, email: prev.email, phone: prev.phone, city: prev.city, course: prev.course }));
    } catch (err) {
      toast.error(err?.message || 'Could not send inquiry. Please try WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="get-in-touch" className="py-5 git-section">
      <div className="container">
        <div className="git-banner rounded-4 p-4 p-md-5 mb-4 d-flex flex-wrap align-items-center justify-content-between gap-3">
          <div>
            <span className="git-banner-pill d-inline-block mb-2">Get In Touch</span>
            <h2 className="h3 fw-bold text-white mb-1">Talk to Career Counselor</h2>
            <p className="small mb-0 git-banner-sub">
              Direct admission, cutoff &amp; scholarship support — zero donation policy.
            </p>
          </div>
          <div className="d-flex flex-wrap gap-2">
            <a
              href={WHATSAPP_DIRECT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn git-amber-btn rounded-pill px-4 py-2 fw-bold"
            >
              <i className="bi bi-whatsapp me-1.5" />
              WhatsApp Now
            </a>
            <a
              href={WHATSAPP_COMMUNITY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn git-outline-light rounded-pill px-4 py-2 fw-semibold"
            >
              <i className="bi bi-people-fill me-1.5" />
              Join Community
            </a>
          </div>
        </div>

        <div className="row g-4 align-items-stretch">
          <div className="col-lg-5 d-flex flex-column gap-3">
            {CHANNELS.map((ch) => (
              <div
                key={ch.id}
                className="git-channel-card d-flex align-items-center justify-content-between gap-3"
                style={{
                  '--git-accent': ch.accent,
                  '--git-bg': ch.badgeBg,
                  '--git-card-bg': ch.cardBg,
                }}
              >
                <a
                  href={ch.href}
                  target={ch.external ? '_blank' : undefined}
                  rel={ch.external ? 'noopener noreferrer' : undefined}
                  className="d-flex align-items-center gap-3 text-decoration-none min-w-0 flex-grow-1"
                >
                  <span className="git-icon flex-shrink-0">
                    <i className={`bi ${ch.icon}`} />
                  </span>
                  <div className="min-w-0">
                    <div className="small fw-semibold text-secondary">{ch.label}</div>
                    <div className="fw-bold git-heading text-truncate">{ch.value}</div>
                  </div>
                </a>

                <div className="d-flex align-items-center gap-1.5 flex-shrink-0">
                  {ch.copyValue && (
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="btn btn-sm git-copy-btn"
                      title="Copy email"
                      aria-label="Copy email address"
                    >
                      <i className="bi bi-clipboard" />
                    </button>
                  )}
                  <a
                    href={ch.href}
                    target={ch.external ? '_blank' : undefined}
                    rel={ch.external ? 'noopener noreferrer' : undefined}
                    className="btn btn-sm git-chip-btn fw-bold"
                  >
                    {ch.cta}
                  </a>
                </div>
              </div>
            ))}
          </div>

          <div className="col-lg-7">
            <form onSubmit={handleSubmit} className="git-form-card rounded-4 p-4 h-100 d-flex flex-column">
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                <h3 className="h6 fw-bold git-heading mb-0">Request a Free Callback</h3>
                <span className="badge rounded-pill git-autofill-badge">
                  {autoFilledFrom ? `Auto-filled: ${autoFilledFrom}` : 'Browser Auto-fill Ready'}
                </span>
              </div>

              <div className="row g-3">
                <div className="col-sm-6">
                  <label htmlFor="gitName" className="form-label small fw-bold git-heading">
                    Full Name *
                  </label>
                  <input
                    id="gitName"
                    name="fullName"
                    type="text"
                    autoComplete="name"
                    className="form-control git-input"
                    placeholder="e.g. Aryan Sharma"
                    value={form.fullName}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-sm-6">
                  <label htmlFor="gitPhone" className="form-label small fw-bold git-heading">
                    WhatsApp Number *
                  </label>
                  <input
                    id="gitPhone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    className="form-control git-input"
                    placeholder="+91 75001 00206"
                    value={form.phone}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-sm-6">
                  <label htmlFor="gitEmail" className="form-label small fw-bold git-heading">
                    Email
                  </label>
                  <input
                    id="gitEmail"
                    name="email"
                    type="email"
                    autoComplete="email"
                    className="form-control git-input"
                    placeholder="student@example.com"
                    value={form.email}
                    onChange={handleChange}
                  />
                </div>

                <div className="col-sm-6">
                  <label htmlFor="gitCity" className="form-label small fw-bold git-heading">
                    City &amp; Stream
                  </label>
                  <div className="input-group">
                    <input
                      id="gitCity"
                      name="city"
                      type="text"
                      autoComplete="address-level2"
                      className="form-control git-input"
                      placeholder="City"
                      value={form.city}
                      onChange={handleChange}
                    />
                    <select
                      name="course"
                      aria-label="Preferred Stream"
                      className="form-select git-input"
                      value={form.course}
                      onChange={handleChange}
                    >
                      <option value="B.Tech / Engineering">B.Tech</option>
                      <option value="MBA / PGDM / Management">MBA</option>
                      <option value="MBBS / Medical & Allied">Medical</option>
                      <option value="BCA / MCA">BCA / MCA</option>
                      <option value="BA LLB / Law">Law</option>
                    </select>
                  </div>
                </div>

                <div className="col-12">
                  <label htmlFor="gitMessage" className="form-label small fw-bold git-heading">
                    Marks / Budget / Query
                  </label>
                  <textarea
                    id="gitMessage"
                    name="message"
                    rows={3}
                    className="form-control git-input"
                    placeholder="e.g. 12th PCM 68%, looking for direct admission colleges in NCR..."
                    value={form.message}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="mt-auto pt-3 d-flex flex-wrap align-items-center justify-content-between gap-2">
                <span className="small text-secondary">
                  <i className="bi bi-lock-fill text-warning me-1" />
                  100% Privacy Guaranteed.
                </span>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn git-amber-btn rounded-pill px-4 py-2 fw-bold"
                >
                  {submitting ? 'Sending...' : 'Send Inquiry'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <style jsx>{`
        .git-section {
          background-color: #f8fafc;
          border-top: 1px solid #e2e8f0;
        }
        .git-heading {
          color: #0b2545;
        }
        .git-banner {
          background-color: #0b2545;
          border: 1px solid #1e3a5f;
          border-bottom: 4px solid #f59e0b;
        }
        .git-banner-pill {
          background-color: #163d6e;
          color: #fde68a;
          border: 1px solid #2b5892;
          font-size: 0.72rem;
          font-weight: 700;
          padding: 4px 12px;
          border-radius: 999px;
        }
        .git-banner-sub {
          color: #cbd5e1;
        }
        .git-outline-light {
          color: #ffffff;
          border: 1px solid #64748b;
          background-color: transparent;
        }
        .git-channel-card {
          background-color: var(--git-card-bg, #ffffff);
          border: 1px solid #cbd5e1;
          border-left: 5px solid var(--git-accent);
          border-radius: 14px;
          padding: 14px 16px;
        }
        .git-icon {
          width: 42px;
          height: 42px;
          border-radius: 11px;
          background-color: var(--git-bg);
          color: var(--git-accent);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-size: 1.15rem;
        }
        .git-copy-btn {
          background-color: #ffffff;
          color: #0b2545;
          border: 1px solid #cbd5e1;
          border-radius: 9px;
        }
        .git-chip-btn {
          background-color: var(--git-accent, #0b2545);
          color: #ffffff;
          border: 1px solid var(--git-accent, #0b2545);
          border-radius: 9px;
          padding: 5px 11px;
          font-size: 0.78rem;
        }
        .git-form-card {
          background-color: #ffffff;
          border: 1px solid #cbd5e1;
          border-top: 4px solid #0b2545;
        }
        .git-autofill-badge {
          background-color: #dbeafe;
          color: #1d4ed8;
          border: 1px solid #93c5fd;
          font-weight: 700;
          padding: 5px 10px;
        }
        .git-input {
          background-color: #f8fafc;
          border: 1px solid #cbd5e1;
          color: #0f172a;
          font-size: 0.88rem;
          border-radius: 10px;
        }
        .git-amber-btn {
          background-color: #f59e0b;
          color: #0b2545;
          border: 1px solid #d97706;
        }
      `}</style>
    </section>
  );
}