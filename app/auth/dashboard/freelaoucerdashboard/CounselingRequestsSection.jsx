'use client';

import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { toast } from 'sonner';
import { syncCounselorResponse } from '@/services/counselingSyncDb';

const STATUS_OPTIONS = [
  'New Inquiry',
  'Assigned to Counselor',
  'Follow-up Needed',
  'Call Not Answered',
  'Interested',
  'Admission Done',
];

const isPdf = (url = '', name = '') => /\.pdf(\?|$)/i.test(url) || /\.pdf$/i.test(name);

function unwrapRecord(item) {
  const base = item?.request || item?.lead || item?.student || item || {};
  return { ...base, ...item, id: item?.id || base?.id || '', dbPath: item?.dbPath || base?.dbPath || '' };
}

function getDocs(rec) {
  const docs = Array.isArray(rec.documents) ? rec.documents.filter((d) => d?.url) : [];
  if (docs.length) return docs;
  const out = [];
  if (rec.marksheet10Url) out.push({ title: '10th Marksheet', url: rec.marksheet10Url });
  if (rec.marksheet12Url) out.push({ title: '12th Marksheet', url: rec.marksheet12Url });
  return out;
}

export default function CounselingRequestsSection({
  items = [],
  userEmail = '',
  userName = '',
  mode = 'requests',
  onConfirmedTab,
}) {
  const [savingId, setSavingId] = useState('');
  const [drafts, setDrafts] = useState({});
  const [search, setSearch] = useState('');
  const [previewDoc, setPreviewDoc] = useState(null);

  useEffect(() => {
    if (!previewDoc) return;
    const onKey = (e) => e.key === 'Escape' && setPreviewDoc(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [previewDoc]);

  const records = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (Array.isArray(items) ? items : [])
      .map(unwrapRecord)
      .filter((r) => {
        if (!q) return true;
        return [
          r.studentName, r.name, r.phone, r.email, r.city, r.qualification,
          r.interestArea, r.targetCourse, r.stream, r.examScore, r.notes, r.status,
        ].some((v) => String(v || '').toLowerCase().includes(q));
      });
  }, [items, search]);

  const getDraft = (rec) => {
    const key = rec.dbPath || rec.id;
    return (
      drafts[key] || {
        status: rec.status || 'New Inquiry',
        counselorRemark: rec.counselorRemark || '',
        confirmedCollege: rec.confirmedCollege || '',
      }
    );
  };

  const setDraftField = (rec, patch) => {
    const key = rec.dbPath || rec.id;
    setDrafts((p) => ({ ...p, [key]: { ...getDraft(rec), ...patch } }));
  };

  async function handleSave(rec) {
    const key = rec.dbPath || rec.id;
    const draft = getDraft(rec);
    const confirm = draft.status === 'Admission Done' || Boolean(draft.confirmedCollege?.trim());

    setSavingId(key);
    try {
      await syncCounselorResponse(rec, {
        status: draft.status,
        remark: draft.counselorRemark,
        collegeName: draft.confirmedCollege,
        confirm,
        counselorEmail: userEmail,
        counselorName: userName,
      });
      toast.success('Student update saved & synced with Admin.');
      if (confirm && typeof onConfirmedTab === 'function') onConfirmedTab();
    } catch (err) {
      toast.error(err?.message || 'Failed to save update.');
    } finally {
      setSavingId('');
    }
  }

  const heading =
    mode === 'confirmed'
      ? 'Confirmed Admissions'
      : mode === 'followups'
      ? 'Follow-up Students'
      : 'New Counseling Requests';

  return (
    <div className="bg-white border rounded-4 p-3 p-md-4 shadow-sm">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h3 className="h6 fw-bold mb-0" style={{ color: '#0b2545' }}>
          {heading} ({records.length})
        </h3>
        <input
          type="search"
          className="form-control form-control-sm"
          style={{ maxWidth: 260 }}
          placeholder="Search student, phone, city..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {records.length === 0 ? (
        <div className="text-muted small py-3">No records found in this section.</div>
      ) : (
        <div className="row g-3">
          {records.map((rec) => {
            const key = rec.dbPath || rec.id;
            const draft = getDraft(rec);
            const busy = savingId === key;
            const docs = getDocs(rec);
            const name = rec.studentName || rec.name || 'Student';
            const course = rec.interestArea || rec.targetCourse || rec.stream || '—';
            const meta = [
              rec.city && `City: ${rec.city}`,
              rec.qualification && `Qual: ${rec.qualification}`,
              rec.examScore && `Score: ${rec.examScore}`,
              rec.mode && `Mode: ${rec.mode}`,
              rec.preferredDate && `Date: ${rec.preferredDate}`,
              rec.enrollmentRef && `Ref: ${rec.enrollmentRef}`,
            ].filter(Boolean);

            return (
              <div key={key} className="col-12 col-xl-6">
                <div className="border rounded-3 p-3 h-100 bg-light d-flex flex-column gap-2">
                  <div className="d-flex justify-content-between align-items-start gap-2">
                    <div className="min-w-0">
                      <div className="fw-bold text-dark text-break">{name}</div>
                      <div className="small text-muted text-break">
                        {rec.phone || '—'} • {rec.email || '—'}
                      </div>
                    </div>
                    <span className="badge rounded-pill text-bg-primary-subtle text-primary text-nowrap">
                      {draft.status}
                    </span>
                  </div>

                  <div className="small text-secondary">
                    Course: <strong className="text-dark">{course}</strong>
                  </div>

                  {meta.length > 0 && (
                    <div className="small text-muted">{meta.join(' • ')}</div>
                  )}

                  {rec.notes && (
                    <div className="small bg-white border rounded-2 px-2.5 py-1.5 text-dark text-break">
                      <strong>Student Note:</strong> {rec.notes}
                    </div>
                  )}

                  <div className="d-flex flex-wrap gap-1.5 align-items-center">
                    {docs.length > 0 ? (
                      docs.map((d, i) => (
                        <button
                          key={`${d.url}-${i}`}
                          type="button"
                          onClick={() => setPreviewDoc({ title: d.title || d.fileName || `Doc ${i + 1}`, url: d.url, fileName: d.fileName || '' })}
                          className="btn btn-sm btn-outline-primary rounded-pill py-0 px-2.5"
                        >
                          <i className="bi bi-paperclip me-1" />
                          {d.title || d.fileName || `Doc ${i + 1}`}
                        </button>
                      ))
                    ) : (
                      <span className="small text-muted">No documents uploaded</span>
                    )}
                  </div>

                  <div className="row g-2 pt-1">
                    <div className="col-sm-6">
                      <select
                        className="form-select form-select-sm"
                        value={draft.status}
                        onChange={(e) => setDraftField(rec, { status: e.target.value })}
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </select>
                    </div>
                    <div className="col-sm-6">
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Confirmed College (optional)"
                        value={draft.confirmedCollege}
                        onChange={(e) => setDraftField(rec, { confirmedCollege: e.target.value })}
                      />
                    </div>
                  </div>

                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Call notes / counselor remark..."
                    value={draft.counselorRemark}
                    onChange={(e) => setDraftField(rec, { counselorRemark: e.target.value })}
                  />

                  <div className="d-flex justify-content-end mt-auto pt-1">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleSave(rec)}
                      className="btn btn-sm btn-primary rounded-3 px-3"
                    >
                      {busy ? 'Saving...' : 'Save Update'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {previewDoc && typeof document !== 'undefined' &&
        createPortal(
          <>
            <div className="modal fade show d-block" tabIndex={-1} style={{ zIndex: 1085 }} onClick={() => setPreviewDoc(null)}>
              <div className="modal-dialog modal-xl modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
                <div className="modal-content rounded-4 border-0 shadow-lg d-flex flex-column overflow-hidden" style={{ maxHeight: '88vh' }}>
                  <div className="modal-header py-2.5 px-3 px-md-4">
                    <h5 className="modal-title h6 fw-bold mb-0 text-truncate">{previewDoc.title}</h5>
                    <button type="button" className="btn-close" onClick={() => setPreviewDoc(null)} />
                  </div>
                  <div className="modal-body bg-light d-flex align-items-center justify-content-center p-2 p-md-3 flex-grow-1 overflow-auto">
                    {isPdf(previewDoc.url, previewDoc.fileName) ? (
                      <iframe src={previewDoc.url} title={previewDoc.title} className="w-100 rounded-3 border bg-white" style={{ height: '70vh' }} />
                    ) : (
                      <img src={previewDoc.url} alt={previewDoc.title} className="rounded-3 bg-white" style={{ maxWidth: '100%', maxHeight: '70vh', objectFit: 'contain' }} />
                    )}
                  </div>
                  <div className="modal-footer py-2 px-3 px-md-4 justify-content-between bg-white">
                    <a href={previewDoc.url} target="_blank" rel="noreferrer" className="btn btn-sm btn-primary rounded-pill px-3">Open in New Tab</a>
                    <button type="button" className="btn btn-sm btn-outline-secondary rounded-pill px-3" onClick={() => setPreviewDoc(null)}>Close</button>
                  </div>
                </div>
              </div>
            </div>
            <div className="modal-backdrop fade show" style={{ zIndex: 1080 }} />
          </>,
          document.body
        )}
    </div>
  );
}