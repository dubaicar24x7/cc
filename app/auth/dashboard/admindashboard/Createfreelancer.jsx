'use client';

import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import {
  subscribeCounselors,
  saveCounselor,
  toggleCounselorActive,
  removeCounselor,
} from '@/services/counselorDb';
import {
  subscribeInquiries,
  subscribeAdminNotifications,
  assignRequestToCounselor,
  deleteCounselingRequest,
  normalizeEmail,
} from '@/services/counselingSyncDb';

const COUNSELOR_FIELDS = [
  { key: 'name', type: 'text', placeholder: 'Full Name *', col: 'col-sm-6 col-lg-3' },
  { key: 'email', type: 'email', placeholder: 'Email Address *', col: 'col-sm-6 col-lg-4' },
  { key: 'phone', type: 'tel', placeholder: 'Phone *', col: 'col-sm-12 col-lg-3' },
];

function isConfirmedRequest(item) {
  return Boolean(item?.admissionCompleted) || /admission done|confirm/i.test(String(item?.status || ''));
}

function getUploadedDocs(item) {
  const docs = Array.isArray(item?.documents) ? item.documents.filter((d) => d?.url) : [];
  if (docs.length) return docs;
  const fallback = [];
  if (item?.marksheet10Url) fallback.push({ title: '10th Marksheet', url: item.marksheet10Url });
  if (item?.marksheet12Url) fallback.push({ title: '12th Marksheet', url: item.marksheet12Url });
  return fallback;
}

function DocBadges({ item }) {
  const docs = getUploadedDocs(item);
  if (!docs.length) return null;
  return (
    <div className="d-flex flex-wrap gap-1 mt-1.5">
      {docs.map((doc, i) => (
        <a
          key={`${doc.url}-${i}`}
          href={doc.url}
          target="_blank"
          rel="noreferrer"
          className="cc-doc-pill text-decoration-none"
        >
          <i className="bi bi-paperclip me-1" />
          {doc.title || doc.fileName || `Doc ${i + 1}`}
        </a>
      ))}
    </div>
  );
}

function CounselorSelect({ value, options, onChange }) {
  return (
    <select
      className="form-select form-select-sm cc-select"
      value={normalizeEmail(value)}
      onChange={onChange}
    >
      <option value="">-- Select Counselor --</option>
      {options.map((c) => {
        const email = normalizeEmail(c.email);
        return (
          <option key={c.id} value={email}>
            {c.name} ({email})
          </option>
        );
      })}
    </select>
  );
}

function StatusBadge({ confirmed, status }) {
  return (
    <span className={`cc-status-badge ${confirmed ? 'is-confirmed' : 'is-pending'}`}>
      {confirmed ? '✓ Confirmed' : status || 'New Inquiry'}
    </span>
  );
}

export default function Createfreelancer({ leads = [] }) {
  const [counselors, setCounselors] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [form, setForm] = useState({ name: '', email: '', phone: '' });
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const unsubC = subscribeCounselors(setCounselors);
    const unsubI = subscribeInquiries(setInquiries);
    const unsubN = subscribeAdminNotifications(setNotifications);
    return () => {
      unsubC();
      unsubI();
      unsubN();
    };
  }, []);

  const activeCounselors = useMemo(() => counselors.filter((c) => c.active !== false), [counselors]);
  const unreadConfirmations = useMemo(() => notifications.filter((n) => n && n.read !== true), [notifications]);

  const combinedRequests = useMemo(() => {
    const map = new Map();
    for (const l of leads || []) if (l?.id) map.set(l.id, { ...l });
    for (const inq of inquiries || []) if (inq?.id) map.set(inq.id, { ...(map.get(inq.id) || {}), ...inq });

    const list = Array.from(map.values()).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    const q = search.trim().toLowerCase();
    if (!q) return list;

    return list.filter((r) =>
      [
        r.studentName, r.name, r.phone, r.email, r.city, r.qualification, r.examScore,
        r.enrollmentRef, r.assignedToName, r.assignedTo, r.status, r.confirmedCollege, r.counselorRemark,
      ].some((v) => String(v || '').toLowerCase().includes(q))
    );
  }, [leads, inquiries, search]);

  async function handleCreateCounselor(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await saveCounselor(form);
      setForm({ name: '', email: '', phone: '' });
      toast.success('Counselor / Freelancer created.');
    } catch (err) {
      toast.error(err?.message || 'Create failed');
    } finally {
      setSaving(false);
    }
  }

  async function handleAssign(item, counselorEmail) {
    const targetEmail = normalizeEmail(counselorEmail);
    const counselor = counselors.find((c) => normalizeEmail(c.email) === targetEmail);
    if (!counselor) return;
    try {
      await assignRequestToCounselor(item, counselor);
      toast.success(`${item.studentName || item.name} assigned to ${counselor.name}`);
    } catch (err) {
      toast.error(err?.message || 'Assign failed');
    }
  }

  async function handleDeleteOne(item) {
    const label = item.studentName || item.name || 'this request';
    if (!window.confirm(`Delete counseling request for "${label}"?`)) return;
    setDeleting(true);
    try {
      await deleteCounselingRequest(item.id);
      toast.success('Request deleted.');
    } catch (err) {
      toast.error(err?.message || 'Delete failed');
    } finally {
      setDeleting(false);
    }
  }

  async function handleDeleteAll() {
    if (!combinedRequests.length) return;
    if (!window.confirm(`Delete all ${combinedRequests.length} counseling requests?`)) return;
    setDeleting(true);
    try {
      await Promise.all(combinedRequests.map((r) => deleteCounselingRequest(r.id)));
      toast.success(`Deleted ${combinedRequests.length} requests.`);
    } catch (err) {
      toast.error(err?.message || 'Delete all failed');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="cc-freelancer-wrap d-flex flex-column gap-4">
      {unreadConfirmations.length > 0 && (
        <div className="cc-alert-banner d-flex flex-wrap align-items-center justify-content-between gap-2 small">
          <div className="d-flex align-items-center gap-2">
            <i className="bi bi-check-circle-fill fs-6" />
            <span>
              <strong>{unreadConfirmations.length}</strong> admission confirmation(s) received from counselors.
            </span>
          </div>
          <div className="text-truncate fw-medium opacity-75">
            {unreadConfirmations.slice(0, 3).map((n) => `${n.studentName} (${n.confirmedCollege || 'Confirmed'})`).join(' • ')}
          </div>
        </div>
      )}

      <section className="cc-panel p-3 p-md-4 rounded-4">
        <div className="cc-panel-head d-flex flex-wrap justify-content-between align-items-center gap-2 pb-3 mb-3">
          <div className="d-flex align-items-center gap-2.5">
            <span className="cc-head-icon">
              <i className="bi bi-person-plus-fill" />
            </span>
            <div>
              <h2 className="h6 fw-bold mb-0 text-dark">Create Freelancer / Counselor</h2>
              <div className="small text-muted">Add and manage counselor access for inquiry assignment</div>
            </div>
          </div>
          <span className="cc-count-pill">
            {activeCounselors.length} Active / {counselors.length} Listed
          </span>
        </div>

        <form onSubmit={handleCreateCounselor} className="row g-2">
          {COUNSELOR_FIELDS.map((field) => (
            <div key={field.key} className={field.col}>
              <input
                type={field.type}
                className="form-control form-control-sm cc-input"
                placeholder={field.placeholder}
                value={form[field.key]}
                onChange={(e) => setForm((p) => ({ ...p, [field.key]: e.target.value }))}
                required
              />
            </div>
          ))}
          <div className="col-sm-12 col-lg-2 d-grid">
            <button type="submit" disabled={saving} className="btn btn-sm cc-btn-primary fw-semibold">
              {saving ? 'Creating...' : 'Create'}
            </button>
          </div>
        </form>

        {counselors.length > 0 && (
          <>
            <div className="table-responsive mt-3 cc-table-wrap d-none d-lg-block">
              <table className="table table-hover align-middle mb-0 small cc-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Access</th>
                    <th className="text-end text-nowrap">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {counselors.map((c) => {
                    const active = c.active !== false;
                    return (
                      <tr key={c.id}>
                        <td className="fw-semibold text-dark">{c.name}</td>
                        <td className="text-break text-secondary">{c.email}</td>
                        <td className="text-nowrap">{c.phone || '—'}</td>
                        <td>
                          <span className={`cc-access-badge ${active ? 'is-active' : 'is-paused'}`}>
                            {active ? 'Active' : 'Paused'}
                          </span>
                        </td>
                        <td className="text-end text-nowrap">
                          <button
                            type="button"
                            onClick={() => toggleCounselorActive(c.id, !active)}
                            className="btn btn-sm cc-btn-soft py-1 px-2 me-1.5"
                          >
                            {active ? 'Pause' : 'Enable'}
                          </button>
                          <button
                            type="button"
                            onClick={() => removeCounselor(c.id)}
                            className="btn btn-sm cc-btn-danger-soft py-1 px-2"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="d-grid gap-2.5 mt-3 d-lg-none">
              {counselors.map((c) => {
                const active = c.active !== false;
                return (
                  <div key={c.id} className="cc-mobile-card p-3 rounded-3">
                    <div className="d-flex justify-content-between align-items-start gap-2">
                      <div className="min-w-0">
                        <div className="fw-semibold text-dark">{c.name}</div>
                        <div className="small text-muted text-break">{c.email}</div>
                        <div className="small text-secondary mt-0.5">{c.phone || '—'}</div>
                      </div>
                      <span className={`cc-access-badge ${active ? 'is-active' : 'is-paused'}`}>
                        {active ? 'Active' : 'Paused'}
                      </span>
                    </div>
                    <div className="d-flex gap-2 mt-3 pt-2 border-top">
                      <button
                        type="button"
                        onClick={() => toggleCounselorActive(c.id, !active)}
                        className="btn btn-sm cc-btn-soft flex-fill"
                      >
                        {active ? 'Pause' : 'Enable'}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeCounselor(c.id)}
                        className="btn btn-sm cc-btn-danger-soft flex-fill"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </section>

      <section className="cc-panel p-3 p-md-4 rounded-4">
        <div className="cc-panel-head d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 pb-3 mb-3">
          <div className="d-flex align-items-center gap-2.5">
            <span className="cc-head-icon is-accent">
              <i className="bi bi-diagram-3-fill" />
            </span>
            <div>
              <h2 className="h6 fw-bold mb-0 text-dark">
                Assign Counseling Requests ({combinedRequests.length})
              </h2>
              <div className="small text-muted">Route incoming student leads &amp; track counselor responses</div>
            </div>
          </div>

          <div className="d-flex flex-column flex-sm-row gap-2">
            <input
              type="search"
              className="form-control form-control-sm cc-input"
              style={{ minWidth: 220 }}
              placeholder="Search student / counselor..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {combinedRequests.length > 0 && (
              <button
                type="button"
                onClick={handleDeleteAll}
                disabled={deleting}
                className="btn btn-sm cc-btn-danger-soft fw-semibold text-nowrap"
              >
                <i className="bi bi-trash3 me-1" />
                {deleting ? 'Deleting...' : `Delete All (${combinedRequests.length})`}
              </button>
            )}
          </div>
        </div>

        {combinedRequests.length === 0 ? (
          <div className="cc-empty text-center py-4 small rounded-3">
            No counseling requests yet.
          </div>
        ) : (
          <>
            <div className="table-responsive cc-table-wrap d-none d-lg-block">
              <table className="table table-hover align-middle mb-0 small cc-table">
                <thead>
                  <tr>
                    <th>Student &amp; Details</th>
                    <th>Contact / Course</th>
                    <th>Assign Counselor</th>
                    <th>Status</th>
                    <th>Counselor Response</th>
                    <th className="text-end text-nowrap">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {combinedRequests.map((item) => {
                    const confirmed = isConfirmedRequest(item);
                    const meta = [item.city, item.qualification, item.examScore, item.mode, item.preferredDate]
                      .filter(Boolean)
                      .join(' • ');
                    return (
                      <tr key={item.id}>
                        <td className="fw-semibold text-dark">
                          {item.studentName || item.name || 'Student'}
                          <div className="text-muted fw-normal text-break">{item.email || '—'}</div>
                          {meta && <div className="text-muted fw-normal">{meta}</div>}
                          {item.notes && <div className="text-secondary fw-normal">Note: {item.notes}</div>}
                          <DocBadges item={item} />
                        </td>
                        <td>
                          <div className="fw-medium text-dark text-nowrap">{item.phone || '—'}</div>
                          <small className="text-muted">{item.interestArea || item.stream || '—'}</small>
                        </td>
                        <td style={{ minWidth: 205 }}>
                          <CounselorSelect
                            value={item.assignedTo}
                            options={activeCounselors}
                            onChange={(e) => handleAssign(item, e.target.value)}
                          />
                        </td>
                        <td className="text-nowrap">
                          <StatusBadge confirmed={confirmed} status={item.status} />
                        </td>
                        <td className="text-muted">
                          {item.confirmedCollege && (
                            <div className="text-success fw-semibold">College: {item.confirmedCollege}</div>
                          )}
                          {item.counselorRemark || 'Waiting for counselor call...'}
                        </td>
                        <td className="text-end text-nowrap">
                          <button
                            type="button"
                            onClick={() => handleDeleteOne(item)}
                            disabled={deleting}
                            className="btn btn-sm cc-btn-danger-soft py-1 px-2"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="d-grid gap-2.5 d-lg-none">
              {combinedRequests.map((item) => {
                const confirmed = isConfirmedRequest(item);
                const meta = [item.city, item.qualification, item.examScore, item.mode, item.preferredDate]
                  .filter(Boolean)
                  .join(' • ');
                return (
                  <div key={item.id} className="cc-mobile-card p-3 rounded-3">
                    <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                      <div className="min-w-0">
                        <div className="fw-semibold text-dark">{item.studentName || item.name || 'Student'}</div>
                        <div className="small text-muted text-break">{item.email || '—'}</div>
                        <div className="small text-dark mt-1">
                          {item.phone || '—'} • <span className="text-muted">{item.interestArea || item.stream || '—'}</span>
                        </div>
                        {meta && <div className="small text-muted mt-0.5">{meta}</div>}
                        {item.notes && <div className="small text-secondary mt-0.5">Note: {item.notes}</div>}
                        <DocBadges item={item} />
                      </div>
                      <StatusBadge confirmed={confirmed} status={item.status} />
                    </div>

                    <CounselorSelect
                      value={item.assignedTo}
                      options={activeCounselors}
                      onChange={(e) => handleAssign(item, e.target.value)}
                    />

                    <div className="d-flex justify-content-between align-items-center gap-2 mt-2.5 pt-2 border-top small">
                      <span className="text-muted text-truncate">
                        {item.confirmedCollege ? `College: ${item.confirmedCollege}` : item.counselorRemark || 'Waiting for counselor call...'}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteOne(item)}
                        disabled={deleting}
                        className="btn btn-sm cc-btn-danger-soft py-1 px-2 flex-shrink-0"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </section>

      <style jsx>{`
        .cc-panel {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-top: 3px solid #2563eb;
          box-shadow: 0 10px 26px -18px rgba(11, 37, 69, 0.35);
        }
        .cc-panel-head {
          border-bottom: 1px solid #eef2f6;
        }
        .cc-head-icon {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background: #eff6ff;
          color: #1d4ed8;
          flex-shrink: 0;
        }
        .cc-head-icon.is-accent {
          background: #fff7ed;
          color: #ea580c;
        }
        .cc-count-pill {
          background: #eff6ff;
          color: #1d4ed8;
          border: 1px solid #bfdbfe;
          font-size: 0.75rem;
          font-weight: 700;
          padding: 4px 12px;
          border-radius: 999px;
        }
        .cc-alert-banner {
          background: #ecfdf5;
          color: #065f46;
          border: 1px solid #a7f3d0;
          border-radius: 14px;
          padding: 10px 14px;
        }
        .cc-input,
        .cc-select {
          border-color: #cbd5e1;
          border-radius: 9px;
          background-color: #f8fafc;
        }
        .cc-input:focus,
        .cc-select:focus {
          background-color: #ffffff;
          border-color: #2563eb;
          box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.14);
        }
        .cc-btn-primary {
          background: linear-gradient(135deg, #0b2545 0%, #2563eb 100%);
          color: #ffffff;
          border: 0;
          border-radius: 9px;
        }
        .cc-btn-primary:hover:not(:disabled) {
          color: #ffffff;
          filter: brightness(1.06);
        }
        .cc-btn-soft {
          background: #f1f5f9;
          color: #0f172a;
          border: 1px solid #cbd5e1;
          border-radius: 8px;
          font-weight: 600;
        }
        .cc-btn-soft:hover {
          background: #e2e8f0;
          color: #0f172a;
        }
        .cc-btn-danger-soft {
          background: #fef2f2;
          color: #b91c1c;
          border: 1px solid #fecaca;
          border-radius: 8px;
        }
        .cc-btn-danger-soft:hover:not(:disabled) {
          background: #fee2e2;
          color: #991b1b;
        }
        .cc-table-wrap {
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          overflow: hidden;
        }
        .cc-table thead th {
          background: #f8fafc;
          color: #475569;
          font-size: 0.72rem;
          text-transform: uppercase;
          letter-spacing: 0.04em;
          font-weight: 700;
          padding: 10px 12px;
          border-bottom: 1px solid #e2e8f0;
        }
        .cc-table tbody td {
          padding: 11px 12px;
          border-color: #f1f5f9;
        }
        .cc-mobile-card {
          background: #f8fafc;
          border: 1px solid #e2e8f0;
        }
        .cc-status-badge,
        .cc-access-badge {
          display: inline-flex;
          align-items: center;
          padding: 3px 10px;
          border-radius: 999px;
          font-size: 0.72rem;
          font-weight: 700;
        }
        .cc-status-badge.is-confirmed,
        .cc-access-badge.is-active {
          background: #dcfce7;
          color: #166534;
          border: 1px solid #86efac;
        }
        .cc-status-badge.is-pending {
          background: #eff6ff;
          color: #1d4ed8;
          border: 1px solid #bfdbfe;
        }
        .cc-access-badge.is-paused {
          background: #f1f5f9;
          color: #475569;
          border: 1px solid #cbd5e1;
        }
        .cc-doc-pill {
          display: inline-flex;
          align-items: center;
          padding: 2px 8px;
          border-radius: 999px;
          font-size: 0.7rem;
          font-weight: 600;
          background: #eff6ff;
          color: #1d4ed8;
          border: 1px solid #bfdbfe;
        }
        .cc-empty {
          background: #f8fafc;
          border: 1px dashed #cbd5e1;
          color: #64748b;
        }
      `}</style>
    </div>
  );
}