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

const STATUS_STYLE = {
  'new inquiry': 'text-bg-warning-subtle text-warning-emphasis border-warning-subtle',
  'assigned to counselor': 'text-bg-info-subtle text-info-emphasis border-info-subtle',
  'follow-up needed': 'text-bg-warning-subtle text-dark border-warning-subtle',
  'call not answered': 'text-bg-secondary-subtle text-secondary border-secondary-subtle',
  interested: 'text-bg-primary-subtle text-primary border-primary-subtle',
  'admission done': 'text-bg-success-subtle text-success border-success-subtle',
};

const HEADINGS = {
  confirmed: { title: 'Confirmed Admissions', icon: 'bi-patch-check-fill', tone: 'success' },
  followups: { title: 'Follow-up Students', icon: 'bi-telephone-outbound-fill', tone: 'warning' },
  requests: { title: 'New Counseling Requests', icon: 'bi-inbox-fill', tone: 'primary' },
};

const isPdf = (url = '', name = '') => /\.pdf(\?|$)/i.test(url) || /\.pdf$/i.test(name);
const getStatusTone = (s = '') => STATUS_STYLE[s.trim().toLowerCase()] || 'text-bg-primary-subtle text-primary border-primary-subtle';

const unwrapRecord = (item) => {
  const base = item?.request || item?.lead || item?.student || item || {};
  return { ...base, ...item, id: item?.id || base?.id || '', dbPath: item?.dbPath || base?.dbPath || '' };
};

const getDocs = (rec) => {
  if (Array.isArray(rec.documents) && rec.documents.length) return rec.documents.filter((d) => d?.url);
  return [
    rec.marksheet10Url && { title: '10th Marksheet', url: rec.marksheet10Url },
    rec.marksheet12Url && { title: '12th Marksheet', url: rec.marksheet12Url },
  ].filter(Boolean);
};

const StatusBadge = ({ status }) => (
  <span className={`badge rounded-pill border px-2.5 py-1 text-nowrap ${getStatusTone(status)}`}>
    {status || 'New Inquiry'}
  </span>
);

const PortalModal = ({ zIndex, backdropZ, onClose, dialogClass = 'modal-lg', children }) =>
  createPortal(
    <>
      <div className="modal fade show d-block" style={{ zIndex }} tabIndex={-1} role="dialog" aria-modal="true" onClick={onClose}>
        <div className={`modal-dialog ${dialogClass} modal-dialog-centered modal-dialog-scrollable mx-2 mx-sm-auto`} onClick={(e) => e.stopPropagation()}>
          <div className="modal-content rounded-4 border-0 shadow-lg overflow-hidden" style={{ maxHeight: '88vh' }}>
            {children}
          </div>
        </div>
      </div>
      <div className="modal-backdrop fade show" style={{ zIndex: backdropZ }} />
    </>,
    document.body
  );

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
  const [activeKey, setActiveKey] = useState(null);
  const [previewDoc, setPreviewDoc] = useState(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!activeKey && !previewDoc) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [activeKey, previewDoc]);

  const records = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (Array.isArray(items) ? items : [])
      .map(unwrapRecord)
      .filter((r) => !q || [r.studentName, r.name, r.phone, r.email, r.city, r.qualification, r.interestArea, r.targetCourse, r.stream, r.examScore, r.notes, r.status].some((v) => String(v || '').toLowerCase().includes(q)));
  }, [items, search]);

  const activeRec = useMemo(() => records.find((r) => (r.dbPath || r.id) === activeKey) || null, [records, activeKey]);

  const getDraft = (rec) => {
    const key = rec.dbPath || rec.id;
    return drafts[key] || { status: rec.status || 'New Inquiry', counselorRemark: rec.counselorRemark || '', confirmedCollege: rec.confirmedCollege || '' };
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

  const head = HEADINGS[mode] || HEADINGS.requests;
  const activeDraft = activeRec ? getDraft(activeRec) : null;
  const activeDocs = activeRec ? getDocs(activeRec) : [];
  const activeDetails = activeRec
    ? [
        ['Phone', activeRec.phone],
        ['Email', activeRec.email],
        ['Course', activeRec.interestArea || activeRec.targetCourse || activeRec.stream],
        ['City', activeRec.city],
        ['Qualification', activeRec.qualification],
        ['Exam Score', activeRec.examScore],
        ['Mode', activeRec.mode],
        ['Preferred Date', activeRec.preferredDate],
        ['Ref', activeRec.enrollmentRef],
        ['Student Note', activeRec.notes],
      ]
    : [];

  return (
    <>
      <div className="bg-white border rounded-4 p-3 p-md-4 shadow-sm">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 pb-3 mb-3 border-bottom">
          <div className="d-flex align-items-center gap-2">
            <span className={`rounded-3 d-inline-flex align-items-center justify-content-center bg-${head.tone}-subtle text-${head.tone}`} style={{ width: 36, height: 36 }}>
              <i className={`bi ${head.icon}`} />
            </span>
            <div>
              <h3 className="h6 fw-bold mb-0" style={{ color: '#0b2545' }}>{head.title}</h3>
              <small className="text-muted">Click Info / Update to view details &amp; sync status</small>
            </div>
          </div>

          <div className="d-flex align-items-center gap-2">
            <span className={`badge rounded-pill bg-${head.tone}-subtle text-${head.tone} px-3 py-2`}>
              {records.length}
            </span>
            <input
              type="search"
              className="form-control form-control-sm rounded-pill bg-light px-3"
              style={{ width: 220 }}
              placeholder="Search student, phone, city..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {!records.length ? (
          <div className="text-center py-4 rounded-3 bg-light border border-dashed text-muted small">
            No records found in this section.
          </div>
        ) : (
          <div className="row g-3">
            {records.map((rec) => {
              const key = rec.dbPath || rec.id;
              const draft = getDraft(rec);
              const name = rec.studentName || rec.name || 'Student';
              const course = rec.interestArea || rec.targetCourse || rec.stream || '—';

              return (
                <div key={key} className="col-12 col-md-6 col-xl-4">
                  <div className="card h-100 border rounded-4 bg-light shadow-2xs">
                    <div className="card-body p-3 d-flex flex-column justify-content-between gap-3">
                      <div className="d-flex justify-content-between align-items-start gap-2">
                        <div className="min-w-0">
                          <div className="fw-bold text-dark text-truncate">{name}</div>
                          <div className="small text-muted text-truncate">{course}</div>
                        </div>
                        <StatusBadge status={draft.status} />
                      </div>

                      <div className="d-flex justify-content-between align-items-center pt-2 border-top">
                        <span className="small text-muted text-truncate me-2">
                          {rec.confirmedCollege ? `College: ${rec.confirmedCollege}` : rec.city || 'Ready to review'}
                        </span>
                        <button
                          type="button"
                          onClick={() => setActiveKey(key)}
                          className="btn btn-sm btn-primary rounded-pill px-3 fw-semibold flex-shrink-0"
                        >
                          <i className="bi bi-sliders2 me-1" />
                          Info / Update
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {mounted && activeRec && activeDraft && (
        <PortalModal zIndex={1065} backdropZ={1060} onClose={() => setActiveKey(null)}>
          <div className="modal-header bg-light py-3 px-4">
            <div>
              <h5 className="modal-title fw-bold mb-1">{activeRec.studentName || activeRec.name || 'Student'}</h5>
              <StatusBadge status={activeDraft.status} />
            </div>
            <button type="button" className="btn-close" aria-label="Close" onClick={() => setActiveKey(null)} />
          </div>

          <div className="modal-body p-4 d-flex flex-column gap-3">
            <ul className="list-group list-group-flush border rounded-3 small">
              {activeDetails.map(([k, v]) => (
                <li key={k} className="list-group-item d-flex justify-content-between gap-3 py-2 px-3">
                  <span className="text-muted fw-medium">{k}</span>
                  <span className="fw-semibold text-end text-break">{v || '—'}</span>
                </li>
              ))}
            </ul>

            <div>
              <div className="small fw-semibold text-secondary mb-2">Documents</div>
              {activeDocs.length ? (
                <div className="d-flex flex-wrap gap-2">
                  {activeDocs.map((d, i) => (
                    <button
                      key={`${d.url}-${i}`}
                      type="button"
                      onClick={() => setPreviewDoc({ title: d.title || d.fileName || `Doc ${i + 1}`, url: d.url, fileName: d.fileName || '' })}
                      className="btn btn-sm btn-outline-primary rounded-pill px-3"
                    >
                      <i className="bi bi-paperclip me-1" />
                      {d.title || d.fileName || `Doc ${i + 1}`}
                    </button>
                  ))}
                </div>
              ) : (
                <small className="text-muted">No documents uploaded.</small>
              )}
            </div>

            <div className="border-top pt-3 d-flex flex-column gap-2">
              <div className="small fw-semibold text-secondary">Update Counselor Response</div>
              <div className="row g-2">
                <div className="col-sm-6">
                  <select className="form-select form-select-sm bg-light" value={activeDraft.status} onChange={(e) => setDraftField(activeRec, { status: e.target.value })}>
                    {STATUS_OPTIONS.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
                  </select>
                </div>
                <div className="col-sm-6">
                  <input
                    type="text"
                    className="form-control form-control-sm bg-light"
                    placeholder="Confirmed College (optional)"
                    value={activeDraft.confirmedCollege}
                    onChange={(e) => setDraftField(activeRec, { confirmedCollege: e.target.value })}
                  />
                </div>
              </div>
              <input
                type="text"
                className="form-control form-control-sm bg-light"
                placeholder="Call notes / counselor remark..."
                value={activeDraft.counselorRemark}
                onChange={(e) => setDraftField(activeRec, { counselorRemark: e.target.value })}
              />
            </div>
          </div>

          <div className="modal-footer py-2 px-4 bg-white">
            <button type="button" onClick={() => setActiveKey(null)} className="btn btn-sm btn-secondary rounded-pill px-3">Close</button>
            <button type="button" disabled={savingId === (activeRec.dbPath || activeRec.id)} onClick={() => handleSave(activeRec)} className="btn btn-sm btn-primary rounded-pill px-4 fw-semibold">
              {savingId === (activeRec.dbPath || activeRec.id) ? 'Saving...' : 'Save Update'}
            </button>
          </div>
        </PortalModal>
      )}

      {mounted && previewDoc && (
        <PortalModal zIndex={1085} backdropZ={1080} dialogClass="modal-xl" onClose={() => setPreviewDoc(null)}>
          <div className="modal-header py-2 px-3 px-md-4 bg-light">
            <h5 className="modal-title h6 fw-bold mb-0 text-truncate">{previewDoc.title}</h5>
            <button type="button" className="btn-close" onClick={() => setPreviewDoc(null)} />
          </div>
          <div className="modal-body bg-light d-flex align-items-center justify-content-center p-2 p-md-3">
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
        </PortalModal>
      )}
    </>
  );
}