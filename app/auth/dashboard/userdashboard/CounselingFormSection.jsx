'use client';

import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { toast } from 'sonner';
import { auth } from '@/services/firebase';
import { uploadMediaFile } from '@/services/cloudinaryUpload';
import { createCounselingRequest } from '@/services/counselingSyncDb';

const STREAMS = ['Engineering (PCM)', 'Medical (PCB)', 'Management / Commerce', 'IT / Computer Applications', 'Law / Arts', 'Other'];
const QUALIFICATIONS = ['Class 10th', 'Class 12th Appearing', 'Class 12th Passed', 'Undergraduate', 'Graduate'];
const MODES = ['Online (Call / Google Meet)', 'Offline (Center Visit)'];
const MAX_FILE_BYTES = 5 * 1024 * 1024;

const FORM_FIELDS = [
  { name: 'name', label: 'Full Name', type: 'text', placeholder: 'e.g. Aarav Verma', colClass: 'col-12 col-sm-6', required: true, trim: true },
  { name: 'phone', label: 'Mobile / WhatsApp', type: 'tel', placeholder: '+91 98765 43210', colClass: 'col-12 col-sm-6', required: true, trim: true },
  { name: 'email', label: 'Email Address', type: 'email', placeholder: 'student@example.com', colClass: 'col-12 col-sm-6', required: true, trim: true },
  { name: 'city', label: 'Current City', type: 'text', placeholder: 'e.g. Lucknow, Delhi, Noida', colClass: 'col-12 col-sm-6', required: true, trim: true },
  { name: 'qualification', label: 'Qualification', type: 'select', options: QUALIFICATIONS, defaultValue: 'Class 12th Passed', colClass: 'col-12 col-sm-6 col-md-4', required: true },
  { name: 'stream', label: 'Stream', type: 'select', options: STREAMS, defaultValue: 'Engineering (PCM)', colClass: 'col-12 col-sm-6 col-md-4', required: true },
  { name: 'interestArea', label: 'Target Course', type: 'text', placeholder: 'e.g. B.Tech CSE, MBBS, MBA', colClass: 'col-12 col-md-4', required: true, trim: true },
  { name: 'examScore', label: 'Marks % / Rank', type: 'text', placeholder: 'e.g. 12th 84% / JEE 92%ile', colClass: 'col-12 col-sm-6 col-md-4', trim: true },
  { name: 'mode', label: 'Counseling Mode', type: 'select', options: MODES, defaultValue: 'Online (Call / Google Meet)', colClass: 'col-12 col-sm-6 col-md-4' },
  { name: 'preferredDate', label: 'Preferred Date', type: 'date', colClass: 'col-12 col-md-4' },
  { name: 'enrollmentRef', label: 'Application / Roll Ref (Optional)', type: 'text', placeholder: 'Exam roll no or form ref', colClass: 'col-12', trim: true },
  { name: 'notes', label: 'College Preference, Budget or Questions', type: 'textarea', rows: 3, placeholder: 'Budget, city preference, or scholarship queries...', colClass: 'col-12', trim: true },
];

const INITIAL_FORM = FORM_FIELDS.reduce((acc, f) => {
  acc[f.name] = f.defaultValue ?? '';
  return acc;
}, {});

function validateFile(file) {
  if (!file) return null;
  if (file.size > MAX_FILE_BYTES) return `${file.name} 5MB se bada hai.`;
  return null;
}

function FormField({ field, value, onChange, minDate }) {
  const id = `cf-${field.name}`;
  const cls = `${field.type === 'select' ? 'form-select' : 'form-control'} cf-input`;
  return (
    <div className={`${field.colClass} min-w-0`}>
      <label htmlFor={id} className="form-label small fw-semibold text-dark mb-1">
        {field.label} {field.required && <span className="text-danger">*</span>}
      </label>
      {field.type === 'select' ? (
        <select id={id} name={field.name} className={cls} value={value} onChange={onChange} required={field.required}>
          {field.options.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
        </select>
      ) : field.type === 'textarea' ? (
        <textarea id={id} name={field.name} rows={field.rows || 3} className={cls} placeholder={field.placeholder} value={value} onChange={onChange} required={field.required} />
      ) : (
        <input id={id} name={field.name} type={field.type} className={cls} placeholder={field.placeholder} min={field.type === 'date' ? minDate : undefined} value={value} onChange={onChange} required={field.required} />
      )}
    </div>
  );
}

export default function CounselingFormSection({ onSubmitted }) {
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
      const next = { uid: u.uid, name: u.displayName || '', email: u.email || '' };
      setAuthUser(next);
      setForm((prev) => ({ ...prev, name: prev.name || next.name, email: prev.email || next.email }));
    });
  }, []);

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  function handleFilePick(setter) {
    return (e) => {
      const file = e.target.files?.[0] || null;
      const err = validateFile(file);
      if (err) {
        toast.error(err);
        e.target.value = '';
        setter(null);
        return;
      }
      setter(file);
    };
  }

  function handleAddExtraDoc() {
    const title = newDocTitle.trim();
    if (!title || !newDocFile) {
      toast.error('Document title aur file dono select karein.');
      return;
    }
    setExtraDocs((prev) => [
      ...prev,
      { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, title, file: newDocFile, fileName: newDocFile.name },
    ]);
    setNewDocTitle('');
    setNewDocFile(null);
    setDocInputKey((k) => k + 1);
  }

  const handleReset = () => {
    setForm({ ...INITIAL_FORM, name: authUser.name, email: authUser.email });
    setMarksheet10File(null);
    setMarksheet12File(null);
    setExtraDocs([]);
    setNewDocTitle('');
    setNewDocFile(null);
    setDocInputKey((k) => k + 1);
  };

  async function uploadSingleDoc(title, file, folder) {
    const uploaded = await uploadMediaFile(file, { folder });
    const url = uploaded?.url || uploaded?.secure_url || '';
    if (!url) throw new Error(`${title} upload failed.`);
    return { title, url, fileName: file.name, uploadedAt: Date.now() };
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);

    try {
      const cleaned = FORM_FIELDS.reduce((acc, f) => {
        const raw = form[f.name] ?? '';
        acc[f.name] = f.trim ? String(raw).trim() : raw;
        return acc;
      }, {});

      const docFolder = `counseling-docs/${authUser.uid || 'guest'}`;
      const documents = [];
      if (marksheet10File) documents.push(await uploadSingleDoc('10th Marksheet', marksheet10File, docFolder));
      if (marksheet12File) documents.push(await uploadSingleDoc('12th Marksheet', marksheet12File, docFolder));
      for (const doc of extraDocs) documents.push(await uploadSingleDoc(doc.title, doc.file, docFolder));

      const saved = await createCounselingRequest({
        ...cleaned,
        studentName: cleaned.name,
        uid: authUser.uid || null,
        interestArea: cleaned.interestArea || cleaned.stream,
        requestType: 'Counseling Booking',
        source: 'Counseling Form Section',
        status: 'New Inquiry',
        documents,
        marksheet10Url: documents.find((d) => d.title === '10th Marksheet')?.url || '',
        marksheet12Url: documents.find((d) => d.title === '12th Marksheet')?.url || '',
        createdAt: Date.now(),
      });

      onSubmitted?.(saved);
      handleReset();
      toast.success('Counseling request & documents submitted.');
    } catch (err) {
      toast.error(err?.message || 'Could not submit counseling request');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="counseling-form-section" className="cf-glass rounded-4 overflow-hidden">
      <div className="cf-banner p-3 p-md-4 text-white d-flex flex-wrap align-items-center justify-content-between gap-2">
        <div>
          <span className="badge rounded-pill bg-white bg-opacity-25 mb-1">1-on-1 Admission Desk</span>
          <h2 className="h5 fw-bold mb-0">Book Free Career Counseling</h2>
          <small className="opacity-90">Profile details + marksheets upload for verified shortlisting</small>
        </div>
        <span className="badge rounded-pill bg-warning text-dark fw-bold px-3 py-2">100% Free</span>
      </div>

      <form onSubmit={handleSubmit} className="p-3 p-md-4 row g-3">
        {FORM_FIELDS.map((field) => (
          <FormField key={field.name} field={field} value={form[field.name]} onChange={handleFieldChange} minDate={todayISO} />
        ))}

        <div className="col-12">
          <div className="p-3 rounded-3 border bg-white bg-opacity-75 d-flex flex-column gap-3">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-1">
              <h3 className="h6 fw-bold mb-0 text-dark"><i className="bi bi-folder-plus text-primary me-2" />Documents (Optional)</h3>
              <small className="text-muted">PDF, JPG, PNG • Max 5MB each</small>
            </div>

            <div className="row g-2">
              <div className="col-md-6">
                <label htmlFor="marksheet10" className="form-label small fw-semibold mb-1">10th Marksheet</label>
                <input id="marksheet10" type="file" accept=".pdf,image/*" className="form-control form-control-sm cf-input" onChange={handleFilePick(setMarksheet10File)} />
                {marksheet10File && <small className="text-success d-block mt-1">{marksheet10File.name}</small>}
              </div>
              <div className="col-md-6">
                <label htmlFor="marksheet12" className="form-label small fw-semibold mb-1">12th Marksheet</label>
                <input id="marksheet12" type="file" accept=".pdf,image/*" className="form-control form-control-sm cf-input" onChange={handleFilePick(setMarksheet12File)} />
                {marksheet12File && <small className="text-success d-block mt-1">{marksheet12File.name}</small>}
              </div>
            </div>

            <div className="border-top pt-2">
              <div className="row g-2">
                <div className="col-md-4">
                  <input type="text" className="form-control form-control-sm cf-input" placeholder="Extra doc title (e.g. TC)" value={newDocTitle} onChange={(e) => setNewDocTitle(e.target.value)} />
                </div>
                <div className="col-md-5">
                  <input key={docInputKey} type="file" accept=".pdf,image/*" className="form-control form-control-sm cf-input" onChange={handleFilePick(setNewDocFile)} />
                </div>
                <div className="col-md-3 d-grid">
                  <button type="button" onClick={handleAddExtraDoc} className="btn btn-sm btn-outline-primary fw-semibold">
                    <i className="bi bi-plus-circle me-1" />Add Doc
                  </button>
                </div>
              </div>

              {extraDocs.length > 0 && (
                <div className="d-flex flex-wrap gap-2 mt-2">
                  {extraDocs.map((doc) => (
                    <span key={doc.id} className="badge rounded-pill bg-light text-dark border px-3 py-2 d-inline-flex align-items-center gap-2">
                      <span><strong>{doc.title}:</strong> {doc.fileName}</span>
                      <button type="button" onClick={() => setExtraDocs((p) => p.filter((d) => d.id !== doc.id))} className="btn-close" style={{ width: 8, height: 8 }} aria-label="Remove document" />
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="col-12 d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2 pt-2 border-top">
          <small className="text-muted"><i className="bi bi-shield-check text-success me-1" />Verified counselors &amp; confidential data</small>
          <div className="d-flex gap-2">
            <button type="button" disabled={submitting} onClick={handleReset} className="btn btn-outline-secondary rounded-pill px-4">Reset</button>
            <button type="submit" disabled={submitting} className="btn cf-submit rounded-pill px-4 fw-bold text-white">
              {submitting ? 'Uploading...' : 'Book Free Counseling'}
            </button>
          </div>
        </div>
      </form>

      <style jsx>{`
        .cf-glass { background: rgba(255, 255, 255, 0.9); border: 1px solid rgba(37, 99, 235, 0.16); backdrop-filter: blur(12px); box-shadow: 0 16px 36px -22px rgba(11, 37, 69, 0.35); }
        .cf-banner { background: linear-gradient(120deg, #0b2545 0%, #2563eb 60%, #4f46e5 100%); }
        .cf-input { border-radius: 10px; border-color: #cbd5e1; background: #ffffff; }
        .cf-input:focus { border-color: #2563eb; box-shadow: 0 0 0 0.18rem rgba(37, 99, 235, 0.14); }
        .cf-submit { background: linear-gradient(135deg, #2563eb 0%, #4f46e5 100%); border: none; }
      `}</style>
    </section>
  );
}