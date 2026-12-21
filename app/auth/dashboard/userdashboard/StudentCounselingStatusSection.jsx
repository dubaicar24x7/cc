'use client';

import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { push, ref, set } from 'firebase/database';
import { toast } from 'sonner';
import { auth, db } from '@/services/firebase';
import { uploadMediaFile } from '@/services/cloudinaryUpload';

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
    name: 'idReference',
    label: 'Identity / Enrollment Ref (Optional)',
    type: 'text',
    placeholder: 'e.g. Roll No / Application Ref (avoid sensitive ID digits)',
    colClass: 'col-12 col-sm-6',
    tone: 'amber',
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

  const [marksheet10File, setMarksheet10File] = useState(null);
  const [marksheet12File, setMarksheet12File] = useState(null);

  const [extraDocs, setExtraDocs] = useState([]);
  const [newDocTitle, setNewDocTitle] = useState('');
  const [newDocFile, setNewDocFile] = useState(null);
  const [docInputKey, setDocInputKey] = useState(0);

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

  function handleAddExtraDoc() {
    const title = newDocTitle.trim();
    if (!title || !newDocFile) {
      toast.error('Document title aur file dono select karein.');
      return;
    }
    setExtraDocs((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title,
        file: newDocFile,
        fileName: newDocFile.name,
      },
    ]);
    setNewDocTitle('');
    setNewDocFile(null);
    setDocInputKey((k) => k + 1);
  }

  function handleRemoveExtraDoc(id) {
    setExtraDocs((prev) => prev.filter((d) => d.id !== id));
  }

  const handleReset = () => {
    setForm({
      ...INITIAL_FORM,
      name: authUser.name,
      email: authUser.email,
    });
    setMarksheet10File(null);
    setMarksheet12File(null);
    setExtraDocs([]);
    setNewDocTitle('');
    setNewDocFile(null);
    setDocInputKey((k) => k + 1);
  };

  async function uploadSingleDoc(title, file, folder) {
    if (!file) return null;
    const uploaded = await uploadMediaFile(file, { folder });
    return {
      title,
      url: uploaded?.url || uploaded?.secure_url || '',
      fileName: file.name,
      uploadedAt: Date.now(),
    };
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    try {
      const cleaned = FORM_FIELDS.reduce((acc, field) => {
        const raw = form[field.name] ?? '';
        acc[field.name] = field.trim ? String(raw).trim() : raw;
        return acc;
      }, {});

      const documents = [];
      const docFolder = `counseling-docs/${authUser.uid || 'guest'}`;

      if (marksheet10File) {
        const d10 = await uploadSingleDoc('10th Marksheet', marksheet10File, docFolder);
        if (d10?.url) documents.push(d10);
      }

      if (marksheet12File) {
        const d12 = await uploadSingleDoc('12th Marksheet', marksheet12File, docFolder);
        if (d12?.url) documents.push(d12);
      }

      for (const doc of extraDocs) {
        const uploadedExtra = await uploadSingleDoc(doc.title, doc.file, docFolder);
        if (uploadedExtra?.url) documents.push(uploadedExtra);
      }

      const payload = {
        ...cleaned,
        uid: authUser.uid || null,
        interestArea: cleaned.interestArea || cleaned.stream,
        requestType: 'Counseling Booking',
        source: 'Counseling Page & Section',
        status: 'New Inquiry',
        documents,
        marksheet10Url: documents.find((d) => d.title === '10th Marksheet')?.url || '',
        marksheet12Url: documents.find((d) => d.title === '12th Marksheet')?.url || '',
        createdAt: Date.now(),
      };

      let savedId = null;
      if (db) {
        const newRef = push(ref(db, nodePath));
        await set(newRef, payload);
        savedId = newRef.key;
      }

      onSubmitted?.({ id: savedId, ...payload });
      handleReset();
      toast.success('Counseling request & documents submitted! Admin panel mein sync ho gaye.');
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
              Personalized guidance + document upload for colleges &amp; counseling
            </small>
          </div>
        </div>

        <div className="d-flex flex-wrap gap-2">
          <span className="cf-chip rounded-pill px-3 py-1.5 small fw-semibold">
            <i className="bi bi-file-earmark-check-fill me-1" />
            Docs Sync to Admin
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

        {/* Marksheets & Add New Document */}
        <div className="col-12">
          <div className="p-3 rounded-4 border bg-light d-flex flex-column gap-3">
            <div>
              <h3 className="h6 fw-bold mb-0 text-dark">
                <i className="bi bi-folder-plus text-primary me-2" />
                Student Documents (10th, 12th Marksheet &amp; Add New)
              </h3>
              <small className="text-muted">
                PDF, JPG ya PNG upload karein — Admin panel mein directly show honge.
              </small>
            </div>

            <div className="row g-3">
              <div className="col-md-6">
                <label htmlFor="marksheet10" className="form-label small fw-bold text-dark mb-1">
                  10th Marksheet
                </label>
                <input
                  id="marksheet10"
                  type="file"
                  accept=".pdf,image/*"
                  className="form-control form-control-sm"
                  onChange={(e) => setMarksheet10File(e.target.files?.[0] || null)}
                />
                {marksheet10File && (
                  <small className="text-success d-block mt-1">
                    Selected: {marksheet10File.name}
                  </small>
                )}
              </div>

              <div className="col-md-6">
                <label htmlFor="marksheet12" className="form-label small fw-bold text-dark mb-1">
                  12th Marksheet
                </label>
                <input
                  id="marksheet12"
                  type="file"
                  accept=".pdf,image/*"
                  className="form-control form-control-sm"
                  onChange={(e) => setMarksheet12File(e.target.files?.[0] || null)}
                />
                {marksheet12File && (
                  <small className="text-success d-block mt-1">
                    Selected: {marksheet12File.name}
                  </small>
                )}
              </div>
            </div>

            {/* Add New Document Row */}
            <div className="border-top pt-3">
              <div className="small fw-bold text-dark mb-2">Add New Document</div>
              <div className="row g-2 align-items-center">
                <div className="col-md-4">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Document Name / Title (e.g. TC, Migration)"
                    value={newDocTitle}
                    onChange={(e) => setNewDocTitle(e.target.value)}
                  />
                </div>
                <div className="col-md-5">
                  <input
                    key={docInputKey}
                    type="file"
                    accept=".pdf,image/*"
                    className="form-control form-control-sm"
                    onChange={(e) => setNewDocFile(e.target.files?.[0] || null)}
                  />
                </div>
                <div className="col-md-3 d-grid">
                  <button
                    type="button"
                    onClick={handleAddExtraDoc}
                    className="btn btn-sm btn-outline-primary fw-semibold"
                  >
                    <i className="bi bi-plus-circle me-1" />
                    Add New
                  </button>
                </div>
              </div>

              {extraDocs.length > 0 && (
                <div className="d-flex flex-wrap gap-2 mt-2">
                  {extraDocs.map((doc) => (
                    <span
                      key={doc.id}
                      className="badge rounded-pill bg-white text-dark border px-3 py-2 d-inline-flex align-items-center gap-2"
                    >
                      <span>
                        <strong>{doc.title}:</strong> {doc.fileName}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveExtraDoc(doc.id)}
                        className="btn-close"
                        style={{ width: 8, height: 8 }}
                        aria-label="Remove document"
                      />
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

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
                  Uploading &amp; Booking...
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
        .cf-body, .cf-body > * { box-sizing: border-box; }
        .cf-hero-banner {
          background: linear-gradient(115deg, rgba(29, 78, 216, 0.94) 0%, rgba(79, 70, 229, 0.92) 52%, rgba(8, 145, 178, 0.92) 100%);
          box-shadow: inset 0 -1px 0 rgba(255, 255, 255, 0.16);
        }
        .cf-hero-icon {
          width: 46px; height: 46px;
          background: rgba(255, 255, 255, 0.18);
          border: 1px solid rgba(255, 255, 255, 0.28);
          backdrop-filter: blur(6px);
        }
        .cf-hero-tag { background: rgba(255, 255, 255, 0.18); color: #ffffff; font-weight: 600; }
        .cf-hero-sub { color: rgba(255, 255, 255, 0.88); }
        .cf-chip { background: rgba(255, 255, 255, 0.16); border: 1px solid rgba(255, 255, 255, 0.25); color: #ffffff; }
        .cf-chip-amber { background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%); border-color: transparent; color: #1e293b; }
        .cf-tone-indigo { --field-accent: #4f46e5; --field-ring: rgba(79, 70, 229, 0.16); --field-bg: #f8faff; }
        .cf-tone-cyan { --field-accent: #0891b2; --field-ring: rgba(8, 145, 178, 0.16); --field-bg: #f4fbfd; }
        .cf-tone-orange { --field-accent: #ea580c; --field-ring: rgba(234, 88, 12, 0.16); --field-bg: #fff8f4; }
        .cf-tone-rose { --field-accent: #e11d48; --field-ring: rgba(225, 29, 72, 0.16); --field-bg: #fff5f7; }
        .cf-tone-amber { --field-accent: #d97706; --field-ring: rgba(217, 119, 6, 0.18); --field-bg: #fffbeb; }
        .cf-label { display: inline-flex; align-items: center; gap: 0.42rem; color: var(--cf-ink); }
        .cf-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--field-accent); flex-shrink: 0; }
        .cf-req { color: #e11d48; margin-left: 1px; }
        .cf-control {
          background-color: var(--field-bg);
          border: 1.5px solid #e2e8f0;
          border-left: 3.5px solid var(--field-accent);
          border-radius: 12px;
          padding: 0.65rem 0.9rem;
          color: var(--cf-ink);
        }
        .cf-control:focus {
          background-color: #ffffff;
          border-color: var(--field-accent);
          box-shadow: 0 0 0 4px var(--field-ring);
        }
        .cf-footer { border-top: 1px solid #e2e8f0; }
        .cf-privacy { color: var(--cf-muted); }
        .cf-btn-reset { background: #f1f5f9; color: #334155; border: 1px solid #cbd5e1; }
        .cf-btn-submit {
          background: linear-gradient(135deg, #2563eb 0%, #4f46e5 55%, #ec4899 100%);
          box-shadow: 0 10px 22px -8px rgba(79, 70, 229, 0.65);
        }
      `}</style>
    </section>
  );
}