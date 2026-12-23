'use client';

import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { syncCounselorResponse } from '@/services/counselingSyncDb';

const STATUS_OPTIONS = [
  'New Inquiry',
  'Assigned to Counselor',
  'Called - No Answer',
  'Follow-up Required',
  'Verified / Interested',
  'Admission Done',
  'Not Interested',
];

function collectDocs(item) {
  const docs = Array.isArray(item?.documents) ? [...item.documents] : [];
  if (item?.marksheet10Url && !docs.some((d) => d.title === '10th Marksheet')) {
    docs.push({ title: '10th Marksheet', url: item.marksheet10Url });
  }
  if (item?.marksheet12Url && !docs.some((d) => d.title === '12th Marksheet')) {
    docs.push({ title: '12th Marksheet', url: item.marksheet12Url });
  }
  return docs.filter((d) => d?.url);
}

export default function CounselingRequestsSection({
  items = [],
  userEmail = '',
  userName = '',
  mode = 'requests',
  onConfirmedTab,
}) {
  const [statuses, setStatuses] = useState({});
  const [remarks, setRemarks] = useState({});
  const [colleges, setColleges] = useState({});
  const [saving, setSaving] = useState({ key: '', action: '' });
  const [docModal, setDocModal] = useState(null);

  const title = useMemo(() => {
    if (mode === 'confirmed') return `Confirmed Admissions (${items.length})`;
    if (mode === 'followups') return `Follow-up Queue (${items.length})`;
    return `Assigned Counseling Requests (${items.length})`;
  }, [mode, items.length]);

  async function handleSave(item, confirm = false) {
    const key = item.key || item.id;
    setSaving({ key, action: confirm ? 'confirm' : 'save' });
    try {
      await syncCounselorResponse(item, {
        status: statuses[key] ?? item.status ?? 'Assigned to Counselor',
        remark: remarks[key] ?? item.counselorRemark ?? '',
        collegeName:
          colleges[key] ?? item.confirmedCollege ?? item.interestArea ?? item.stream ?? '',
        confirm,
        counselorEmail: userEmail,
        counselorName: userName,
      });

      toast.success(
        confirm
          ? `${item.name} admission confirmed & Admin DB updated!`
          : `Response sent to Admin for ${item.name}.`
      );
      if (confirm) onConfirmedTab?.();
    } catch (err) {
      toast.error(err?.message || 'Sync failed');
    } finally {
      setSaving({ key: '', action: '' });
    }
  }

  return (
    <>
      <div className="d-flex justify-content-between align-items-center">
        <h3 className="h6 fw-bold mb-0" style={{ color: '#0b2545' }}>
          {title}
        </h3>
        <span className="small text-muted">Call student → Verify → Confirm → Admin DB Sync</span>
      </div>

      {items.length === 0 ? (
        <div className="bg-white border rounded-4 p-5 text-center shadow-sm">
          <h4 className="h6 fw-bold text-dark mb-1">No Assigned Requests Here</h4>
          <p className="text-muted small mb-0">
            Admin jab <strong>{userEmail}</strong> ko student assign karega, woh yahan aayega.
          </p>
        </div>
      ) : (
        <div className="row g-3">
          {items.map((item, index) => {
            const key = item.key || item.id || `row-${index}`;
            const docs = collectDocs(item);
            const isConfirmed =
              Boolean(item.admissionCompleted) ||
              /admission done|confirm/i.test(String(item.status || ''));
            const cleanPhone = String(item.phone || '').replace(/\D/g, '');
            const busy = saving.key === key;

            return (
              <div key={key} className="col-md-6 col-xl-4">
                <div className="fc-lead-card h-100 d-flex flex-column gap-2">
                  <div className="d-flex justify-content-between align-items-start gap-2">
                    <div>
                      <h4 className="h6 fw-bold mb-0" style={{ color: '#0b2545' }}>
                        {item.name}
                      </h4>
                      <small className="text-muted">
                        {item.stream || 'General'} • {item.city || '—'}
                      </small>
                    </div>
                    <span
                      className={`badge rounded-pill ${
                        isConfirmed ? 'bg-success' : 'bg-primary-subtle text-primary'
                      }`}
                    >
                      {isConfirmed ? '✓ Confirmed' : item.status || 'Assigned'}
                    </span>
                  </div>

                  <div className="small bg-light border rounded-3 p-2.5 d-flex flex-column gap-1">
                    <div>
                      <strong>Phone:</strong> {item.phone || '—'}
                    </div>
                    {item.email && (
                      <div className="text-truncate">
                        <strong>Email:</strong> {item.email}
                      </div>
                    )}
                    <div>
                      <strong>Course:</strong> {item.interestArea || item.targetCourse || '—'}
                    </div>
                    <div>
                      <strong>Qualification:</strong> {item.qualification || '—'}
                    </div>
                    <div>
                      <strong>Marks/Exam:</strong> {item.examScore || '—'}
                    </div>
                    {item.notes && (
                      <div className="pt-1 border-top">
                        <strong>Notes:</strong> {item.notes}
                      </div>
                    )}
                  </div>

                  <div className="d-flex justify-content-between align-items-center px-2 py-1.5 border rounded-3 bg-white small">
                    <span className="fw-semibold">Documents ({docs.length})</span>
                    {docs.length > 0 ? (
                      <button
                        type="button"
                        onClick={() => setDocModal({ name: item.name, docs })}
                        className="btn btn-sm btn-outline-primary rounded-pill py-0 px-2"
                      >
                        View Docs
                      </button>
                    ) : (
                      <span className="text-muted">None</span>
                    )}
                  </div>

                  {cleanPhone && (
                    <div className="d-flex gap-2">
                      <a
                        href={`tel:${item.phone}`}
                        className="btn btn-sm btn-success rounded-pill flex-fill fw-semibold"
                      >
                        <i className="bi bi-telephone-fill me-1" />
                        Call &amp; Verify
                      </a>
                      <a
                        href={`https://wa.me/91${cleanPhone.slice(-10)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-sm btn-outline-success rounded-pill flex-fill fw-semibold"
                      >
                        WhatsApp
                      </a>
                    </div>
                  )}

                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Confirmed College / Course..."
                    value={colleges[key] ?? item.confirmedCollege ?? ''}
                    onChange={(e) => setColleges((p) => ({ ...p, [key]: e.target.value }))}
                  />

                  <select
                    className="form-select form-select-sm"
                    value={statuses[key] ?? item.status ?? 'Assigned to Counselor'}
                    onChange={(e) => setStatuses((p) => ({ ...p, [key]: e.target.value }))}
                  >
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>

                  <textarea
                    rows={2}
                    className="form-control form-control-sm"
                    placeholder="Call verification notes for Admin..."
                    value={remarks[key] ?? item.counselorRemark ?? ''}
                    onChange={(e) => setRemarks((p) => ({ ...p, [key]: e.target.value }))}
                  />

                  <div className="d-grid gap-2 mt-auto">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleSave(item, false)}
                      className="btn btn-sm btn-outline-primary rounded-pill fw-semibold"
                    >
                      {busy && saving.action === 'save'
                        ? 'Sending...'
                        : 'Send Response to Admin'}
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleSave(item, true)}
                      className="btn btn-sm btn-success rounded-pill fw-semibold"
                    >
                      {busy && saving.action === 'confirm'
                        ? 'Confirming...'
                        : isConfirmed
                        ? 'Update Confirmation'
                        : 'Confirm Admission & Sync Admin'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {docModal && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{ background: 'rgba(15,23,42,0.55)', zIndex: 2060 }}
          onClick={() => setDocModal(null)}
        >
          <div
            className="bg-white rounded-4 p-4 shadow-lg w-100"
            style={{ maxWidth: 520 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h3 className="h6 fw-bold mb-0">{docModal.name} — Documents</h3>
              <button
                type="button"
                className="btn-close"
                onClick={() => setDocModal(null)}
              />
            </div>
            <div className="d-flex flex-column gap-2">
              {docModal.docs.map((doc, idx) => (
                <a
                  key={`${doc.url}-${idx}`}
                  href={doc.url}
                  target="_blank"
                  rel="noreferrer"
                  className="d-flex justify-content-between align-items-center p-2.5 rounded-3 border text-decoration-none text-dark bg-light"
                >
                  <span className="small fw-semibold">
                    {doc.title || doc.fileName || `Document ${idx + 1}`}
                  </span>
                  <span className="badge text-bg-primary">Open</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}