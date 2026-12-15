'use client';

import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { push, ref, set } from 'firebase/database';
import { toast } from 'sonner';
import { auth, db } from '@/services/firebase';

const STREAMS = [
  'Engineering (PCM)',
  'Medical (PCB)',
  'Management / Commerce',
  'IT / Computer Applications',
  'Law / Arts',
  'Other',
];

const QUALIFICATIONS = [
  'Class 10th',
  'Class 12th Appearing',
  'Class 12th Passed',
  'Undergraduate',
  'Graduate',
];

const MODES = ['Online (Call / Google Meet)', 'Offline (Center Visit)'];

const FORM_FIELDS = [
  {
    name: 'name',
    label: 'Full Name',
    type: 'text',
    placeholder: 'Enter student full name',
    colClass: 'col-12 col-sm-6',
    tone: 'indigo',
    required: true,
    trim: true,
  },
  {
    name: 'phone',
    label: 'Mobile / WhatsApp Number',
    type: 'tel',
    placeholder: '+91 98765 43210',
    colClass: 'col-12 col-sm-6',
    tone: 'cyan',
    required: true,
    trim: true,
  },
  {
    name: 'email',
    label: 'Email Address',
    type: 'email',
    placeholder: 'student@example.com',
    colClass: 'col-12 col-sm-6',
    tone: 'rose',
    required: true,
    trim: true,
  },
  {
    name: 'city',
    label: 'Current City',
    type: 'text',
    placeholder: 'e.g. Lucknow, Delhi, Varanasi',
    colClass: 'col-12 col-sm-6',
    tone: 'orange',
    required: true,
    trim: true,
  },
  {
    name: 'qualification',
    label: 'Current Qualification',
    type: 'select',
    options: QUALIFICATIONS,
    defaultValue: 'Class 12th Passed',
    colClass: 'col-12 col-sm-6 col-md-4',
    tone: 'indigo',
    required: true,
  },
  {
    name: 'stream',
    label: 'Stream',
    type: 'select',
    options: STREAMS,
    defaultValue: 'Engineering (PCM)',
    colClass: 'col-12 col-sm-6 col-md-4',
    tone: 'cyan',
    required: true,
  },
  {
    name: 'interestArea',
    label: 'Target Course',
    type: 'text',
    placeholder: 'e.g. B.Tech CSE, MBBS, MBA, BCA',
    colClass: 'col-12 col-md-4',
    tone: 'amber',
    required: true,
    trim: true,
  },
  {
    name: 'examScore',
    label: 'Entrance Exam / Marks %',
    type: 'text',
    placeholder: 'e.g. JEE 92%ile / 12th 84%',
    colClass: 'col-12 col-sm-6 col-md-4',
    tone: 'orange',
    trim: true,
  },
  {
    name: 'mode',
    label: 'Counseling Mode',
    type: 'select',
    options: MODES,
    defaultValue: 'Online (Call / Google Meet)',
    colClass: 'col-12 col-sm-6 col-md-4',
    tone: 'rose',
  },
  {
    name: 'preferredDate',
    label: 'Preferred Date',
    type: 'date',
    colClass: 'col-12 col-md-4',
    tone: 'indigo',
  },
  {
    name: 'notes',
    label: 'Preferred College, Budget or Specific Questions',
    type: 'textarea',
    rows: 3,
    placeholder: 'e.g. Looking for B.Tech CSE colleges in Delhi NCR under 1.5L/year...',
    colClass: 'col-12',
    tone: 'cyan',
    trim: true,
  },
];

const INITIAL_FORM = FORM_FIELDS.reduce((acc, field) => {
  acc[field.name] = field.defaultValue ?? '';
  return acc;
}, {});

function buildPayload(form, uid) {
  const cleaned = FORM_FIELDS.reduce((acc, field) => {
    const raw = form[field.name] ?? '';
    acc[field.name] = field.trim ? String(raw).trim() : raw;
    return acc;
  }, {});

  return {
    ...cleaned,
    uid: uid || null,
    interestArea: cleaned.interestArea || cleaned.stream,
    requestType: 'Counseling Booking',
    source: 'Counseling Page & Section',
    status: 'New Inquiry',
    createdAt: Date.now(),
  };
}

function FormField({ field, value, onChange, minDate }) {
  const inputId = `counseling-${field.name}`;
  const toneClass = field.tone ? `cf-tone-${field.tone}` : 'cf-tone-indigo';
  const controlClass = `${
    field.type === 'select' ? 'form-select' : 'form-control'
  } w-100 cf-control ${toneClass}`;

  const sharedProps = {
    id: inputId,
    name: field.name,
    className: controlClass,
    value,
    onChange,
    required: field.required,
  };

  return (
    <div className={`${field.colClass} min-w-0`}>
      <label htmlFor={inputId} className={`form-label small fw-bold cf-label ${toneClass} mb-1`}>
        <span className="cf-dot" aria-hidden="true" />
        <span>{field.label}</span>
        {field.required && <span className="cf-req">*</span>}
      </label>

      {field.type === 'select' ? (
        <select {...sharedProps}>
          {field.options.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      ) : field.type === 'textarea' ? (
        <textarea {...sharedProps} rows={field.rows || 3} placeholder={field.placeholder} />
      ) : (
        <input
          {...sharedProps}
          type={field.type}
          placeholder={field.placeholder}
          min={field.type === 'date' ? minDate : undefined}
        />
      )}
    </div>
  );
}

export default function CounselingFormSection({ nodePath = 'inquiries', onSubmitted }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [authUser, setAuthUser] = useState({ uid: '', name: '', email: '' });
  const [submitting, setSubmitting] = useState(false);

  const todayISO = useMemo(() => new Date().toISOString().split('T')[0], []);

  useEffect(() => {
    if (!auth) return;

    return onAuthStateChanged(auth, (u) => {
      if (!u) {
        setAuthUser({ uid: '', name: '', email: '' });
        return;
      }

      const nextAuth = {
        uid: u.uid,
        name: u.displayName || '',
        email: u.email || '',
      };
      setAuthUser(nextAuth);

      setForm((prev) => ({
        ...prev,
        name: prev.name || nextAuth.name,
        email: prev.email || nextAuth.email,
      }));
    });
  }, []);

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleReset = () => {
    setForm({
      ...INITIAL_FORM,
      name: authUser.name,
      email: authUser.email,
    });
  };

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    try {
      const payload = buildPayload(form, authUser.uid);

      let savedId = null;
      if (db) {
        const newRef = push(ref(db, nodePath));
        await set(newRef, payload);
        savedId = newRef.key;
      }

      onSubmitted?.({ id: savedId, ...payload });
      handleReset();
      toast.success('Counseling request booked! Our advisor will contact you soon.');
    } catch (err) {
      toast.error(err?.message || 'Could not submit counseling request');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="counseling-form" className="cf-shell w-100 flex-grow-1 rounded-4 overflow-hidden">
      <div className="cf-hero-banner w-100 p-3 p-md-4 d-flex flex-wrap align-items-center justify-content-between gap-3 text-white">
        <div className="d-flex align-items-center gap-3 min-w-0">
          <span className="cf-hero-icon rounded-3 d-inline-flex align-items-center justify-content-center flex-shrink-0">
            <i className="bi bi-calendar2-check-fill fs-5" />
          </span>
          <div className="min-w-0">
            <span className="badge rounded-pill cf-hero-tag mb-1">1-on-1 Admission Desk</span>
            <h2 className="h5 fw-bold mb-0 text-truncate">Book Free Career Counseling</h2>
            <small className="cf-hero-sub d-block">
              Personalized guidance for colleges, courses, fees &amp; entrance exams
            </small>
          </div>
        </div>

        <div className="d-flex flex-wrap gap-2">
          <span className="cf-chip rounded-pill px-3 py-1.5 small fw-semibold">
            <i className="bi bi-lightning-charge-fill me-1" />
            Quick Callback
          </span>
          <span className="cf-chip cf-chip-amber rounded-pill px-3 py-1.5 small fw-bold">
            100% Free
          </span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="w-100 p-3 p-md-4 row g-3 m-0 cf-body">
        {FORM_FIELDS.map((field) => (
          <FormField
            key={field.name}
            field={field}
            value={form[field.name]}
            onChange={handleFieldChange}
            minDate={todayISO}
          />
        ))}

        <div className="col-12 d-flex flex-column flex-md-row align-items-stretch align-items-md-center justify-content-between gap-3 pt-3 mt-2 cf-footer">
          <small className="cf-privacy d-inline-flex align-items-center gap-1.5 fw-medium">
            <i className="bi bi-shield-check-fill text-success flex-shrink-0" />
            <span>Verified counselors &bull; Transparent college shortlisting</span>
          </small>

          <div className="d-flex flex-column flex-sm-row gap-2 w-100 w-md-auto justify-content-md-end">
            <button
              type="button"
              disabled={submitting}
              onClick={handleReset}
              className="btn cf-btn-reset rounded-pill px-4 py-2 fw-semibold w-100 w-sm-auto"
            >
              Reset
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="btn cf-btn-submit rounded-pill px-4 py-2 fw-bold text-white w-100 w-sm-auto"
            >
              {submitting ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
                  Booking...
                </>
              ) : (
                <>
                  <i className="bi bi-send-check-fill me-2" />
                  Book Free Counseling
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      <style>{`
        .cf-shell {
          --cf-surface: #ffffff;
          --cf-ink: #0f172a;
          --cf-muted: #64748b;
          width: 100%;
          max-width: 100%;
          box-sizing: border-box;
          background:
            radial-gradient(circle at 100% 0%, rgba(236, 72, 153, 0.08), transparent 34%),
            radial-gradient(circle at 0% 100%, rgba(6, 182, 212, 0.09), transparent 36%),
            var(--cf-surface);
          border: 1px solid #e2e8f0;
          box-shadow: 0 16px 36px -16px rgba(37, 99, 235, 0.22);
        }

        .cf-body,
        .cf-body > * {
          box-sizing: border-box;
        }

        .cf-hero-banner {
          background:
            linear-gradient(115deg, rgba(29, 78, 216, 0.94) 0%, rgba(79, 70, 229, 0.92) 52%, rgba(8, 145, 178, 0.92) 100%);
          box-shadow: inset 0 -1px 0 rgba(255, 255, 255, 0.16);
        }

        .cf-hero-icon {
          width: 46px;
          height: 46px;
          background: rgba(255, 255, 255, 0.18);
          border: 1px solid rgba(255, 255, 255, 0.28);
          backdrop-filter: blur(6px);
        }

        .cf-hero-tag {
          background: rgba(255, 255, 255, 0.18);
          color: #ffffff;
          font-weight: 600;
          letter-spacing: 0.02em;
        }

        .cf-hero-sub {
          color: rgba(255, 255, 255, 0.88);
        }

        .cf-chip {
          background: rgba(255, 255, 255, 0.16);
          border: 1px solid rgba(255, 255, 255, 0.25);
          color: #ffffff;
        }

        .cf-chip-amber {
          background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%);
          border-color: transparent;
          color: #1e293b;
        }

        .cf-tone-indigo {
          --field-accent: #4f46e5;
          --field-ring: rgba(79, 70, 229, 0.16);
          --field-bg: #f8faff;
        }
        .cf-tone-cyan {
          --field-accent: #0891b2;
          --field-ring: rgba(8, 145, 178, 0.16);
          --field-bg: #f4fbfd;
        }
        .cf-tone-orange {
          --field-accent: #ea580c;
          --field-ring: rgba(234, 88, 12, 0.16);
          --field-bg: #fff8f4;
        }
        .cf-tone-rose {
          --field-accent: #e11d48;
          --field-ring: rgba(225, 29, 72, 0.16);
          --field-bg: #fff5f7;
        }
        .cf-tone-amber {
          --field-accent: #d97706;
          --field-ring: rgba(217, 119, 6, 0.18);
          --field-bg: #fffbeb;
        }

        .cf-label {
          display: inline-flex;
          align-items: center;
          gap: 0.42rem;
          color: var(--cf-ink);
        }

        .cf-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: var(--field-accent);
          flex-shrink: 0;
        }

        .cf-req {
          color: #e11d48;
          margin-left: 1px;
        }

        .cf-control {
          background-color: var(--field-bg);
          border: 1.5px solid #e2e8f0;
          border-left: 3.5px solid var(--field-accent);
          border-radius: 12px;
          padding: 0.65rem 0.9rem;
          color: var(--cf-ink);
          transition: border-color 0.18s ease, box-shadow 0.18s ease, background-color 0.18s ease;
        }

        .cf-control:hover {
          background-color: #ffffff;
          border-color: #cbd5e1;
          border-left-color: var(--field-accent);
        }

        .cf-control:focus {
          background-color: #ffffff;
          border-color: var(--field-accent);
          border-left-color: var(--field-accent);
          box-shadow: 0 0 0 4px var(--field-ring);
        }

        .cf-footer {
          border-top: 1px solid #e2e8f0;
        }

        .cf-privacy {
          color: var(--cf-muted);
        }

        .cf-btn-reset {
          background: #f1f5f9;
          color: #334155;
          border: 1px solid #cbd5e1;
          transition: all 0.18s ease;
        }

        .cf-btn-reset:hover:not(:disabled) {
          background: #ffe4e6;
          border-color: #fda4af;
          color: #be123c;
        }

        .cf-btn-submit {
          background: linear-gradient(135deg, #2563eb 0%, #4f46e5 55%, #ec4899 100%);
          background-size: 160% 160%;
          box-shadow: 0 10px 22px -8px rgba(79, 70, 229, 0.65);
          transition: transform 0.18s ease, box-shadow 0.18s ease, background-position 0.3s ease;
        }

        .cf-btn-submit:hover:not(:disabled) {
          transform: translateY(-1px);
          background-position: 100% 0;
          box-shadow: 0 14px 26px -8px rgba(236, 72, 153, 0.5);
        }

        .cf-btn-submit:active:not(:disabled) {
          transform: translateY(0);
        }
      `}</style>
    </section>
  );
}