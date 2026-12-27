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
    <div className="d-flex flex-wrap gap-1 mt-1">
      {docs.map((doc, i) => (
        <a
          key={`${doc.url}-${i}`}
          href={doc.url}
          target="_blank"
          rel="noreferrer"
          className="badge rounded-pill text-bg-light border text-primary text-decoration-none px-2 py-0.5"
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
    <select className="form-select form-select-sm" value={normalizeEmail(value)} onChange={onChange}>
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
    <div className="cc-freelancer-wrap d-flex flex-column gap-3">
      {unreadConfirmations.length > 0 && (
        <div className="alert alert-success border-0 rounded-4 shadow-sm mb-0 py-2.5 px-3 d-flex flex-wrap align-items-center justify-content-between gap-2 small">
          <div>
            <i className="bi bi-check-circle-fill me-2" />
            <strong>{unreadConfirmations.length}</strong> admission confirmation(s) received from counselors.
          </div>
          <div className="text-truncate">
            {unreadConfirmations.slice(0, 3).map((n) => `${n.studentName} (${n.confirmedCollege || 'Confirmed'})`).join(' • ')}
          </div>
        </div>
      )}

      <section className="cc-glass-panel p-3 p-md-4 rounded-4">
        <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
          <div>
            <h2 className="h6 fw-bold mb-0 text-dark">Create Freelancer / Counselor</h2>
          </div>
          <span className="badge rounded-pill text-bg-primary-subtle text-primary">
            {activeCounselors.length} Active / {counselors.length} Listed
          </span>
        </div>

        <form onSubmit={handleCreateCounselor} className="row g-2">
          {COUNSELOR_FIELDS.map((field) => (
            <div key={field.key} className={field.col}>
              <input
                type={field.type}
                className="form-control form-control-sm"
                placeholder={field.placeholder}
                value={form[field.key]}
                onChange={(e) => setForm((p) => ({ ...p, [field.key]: e.target.value }))}
                required
              />
            </div>
          ))}
          <div className="col-sm-12 col-lg-2 d-grid">
            <button type="submit" disabled={saving} className="btn btn-sm btn-primary fw-semibold">
              {saving ? 'Creating...' : 'Create'}
            </button>
          </div>
        </form>

        {counselors.length > 0 && (
          <>
            <div className="table-responsive mt-3 border rounded-3 d-none d-lg-block">
              <table className="table table-sm align-middle mb-0 small">
                <thead className="table-light">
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
                        <td className="fw-semibold">{c.name}</td>
                        <td className="text-break">{c.email}</td>
                        <td className="text-nowrap">{c.phone || '—'}</td>
                        <td><span className={`badge ${active ? 'text-bg-success' : 'text-bg-secondary'}`}>{active ? 'Active' : 'Paused'}</span></td>
                        <td className="text-end text-nowrap">
                          <button type="button" onClick={() => toggleCounselorActive(c.id, !active)} className="btn btn-sm btn-outline-secondary py-0 px-2 me-1">
                            {active ? 'Pause' : 'Enable'}
                          </button>
                          <button type="button" onClick={() => removeCounselor(c.id)} className="btn btn-sm btn-outline-danger py-0 px-2">
                            Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="d-grid gap-2 mt-3 d-lg-none">
              {counselors.map((c) => {
                const active = c.active !== false;
                return (
                  <div key={c.id} className="cc-mobile-item p-3 rounded-3">
                    <div className="d-flex justify-content-between align-items-start gap-2">
                      <div className="min-w-0">
                        <div className="fw-semibold text-dark">{c.name}</div>
                        <div className="small text-muted text-break">{c.email}</div>
                        <div className="small text-muted">{c.phone || '—'}</div>
                      </div>
                      <span className={`badge ${active ? 'text-bg-success' : 'text-bg-secondary'}`}>{active ? 'Active' : 'Paused'}</span>
                    </div>
                    <div className="d-flex gap-2 mt-2 pt-2 border-top">
                      <button type="button" onClick={() => toggleCounselorActive(c.id, !active)} className="btn btn-sm btn-outline-secondary flex-fill py-1">
                        {active ? 'Pause' : 'Enable'}
                      </button>
                      <button type="button" onClick={() => removeCounselor(c.id)} className="btn btn-sm btn-outline-danger flex-fill py-1">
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

      <section className="cc-glass-panel p-3 p-md-4 rounded-4">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 mb-3">
          <h2 className="h6 fw-bold mb-0 text-dark">
            Assign Counseling Requests to Counselor ({combinedRequests.length})
          </h2>
          <div className="d-flex flex-column flex-sm-row gap-2">
            <input
              type="search"
              className="form-control form-control-sm"
              style={{ minWidth: 210 }}
              placeholder="Search student / counselor..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {combinedRequests.length > 0 && (
              <button
                type="button"
                onClick={handleDeleteAll}
                disabled={deleting}
                className="btn btn-sm btn-outline-danger fw-semibold text-nowrap"
              >
                <i className="bi bi-trash3 me-1" />
                {deleting ? 'Deleting...' : `Delete All (${combinedRequests.length})`}
              </button>
            )}
          </div>
        </div>

        {combinedRequests.length === 0 ? (
          <div className="text-center py-4 text-muted small border rounded-3 bg-white bg-opacity-75">
            No counseling requests yet.
          </div>
        ) : (
          <>
            <div className="table-responsive border rounded-3 d-none d-lg-block">
              <table className="table table-hover table-sm align-middle mb-0 small">
                <thead className="table-light">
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
                          <div className="text-nowrap">{item.phone || '—'}</div>
                          <small className="text-muted">{item.interestArea || item.stream || '—'}</small>
                        </td>
                        <td style={{ minWidth: 195 }}>
                          <CounselorSelect value={item.assignedTo} options={activeCounselors} onChange={(e) => handleAssign(item, e.target.value)} />
                        </td>
                        <td className="text-nowrap">
                          <span className={`badge rounded-pill ${confirmed ? 'bg-success' : 'text-bg-primary-subtle text-primary'}`}>
                            {confirmed ? '✓ Confirmed' : item.status || 'New Inquiry'}
                          </span>
                        </td>
                        <td className="text-muted">
                          {item.confirmedCollege && <div className="text-success fw-semibold">College: {item.confirmedCollege}</div>}
                          {item.counselorRemark || 'Waiting for counselor call...'}
                        </td>
                        <td className="text-end text-nowrap">
                          <button type="button" onClick={() => handleDeleteOne(item)} disabled={deleting} className="btn btn-sm btn-outline-danger py-0 px-2">
                            Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="d-grid gap-2 d-lg-none">
              {combinedRequests.map((item) => {
                const confirmed = isConfirmedRequest(item);
                const meta = [item.city, item.qualification, item.examScore, item.mode, item.preferredDate]
                  .filter(Boolean)
                  .join(' • ');
                return (
                  <div key={item.id} className="cc-mobile-item p-3 rounded-3">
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
                      <span className={`badge rounded-pill text-nowrap ${confirmed ? 'bg-success' : 'text-bg-primary-subtle text-primary'}`}>
                        {confirmed ? '✓ Confirmed' : item.status || 'New Inquiry'}
                      </span>
                    </div>

                    <CounselorSelect value={item.assignedTo} options={activeCounselors} onChange={(e) => handleAssign(item, e.target.value)} />

                    <div className="d-flex justify-content-between align-items-center gap-2 mt-2 pt-2 border-top small">
                      <span className="text-muted text-truncate">
                        {item.confirmedCollege ? `College: ${item.confirmedCollege}` : item.counselorRemark || 'Waiting for counselor call...'}
                      </span>
                      <button type="button" onClick={() => handleDeleteOne(item)} disabled={deleting} className="btn btn-sm btn-outline-danger py-0 px-2 flex-shrink-0">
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
        .cc-glass-panel {
          background: rgba(255, 255, 255, 0.88);
          border: 1px solid rgba(37, 99, 235, 0.14);
          backdrop-filter: blur(10px);
          box-shadow: 0 10px 28px -22px rgba(11, 37, 69, 0.35);
        }
        .cc-mobile-item {
          background: #ffffff;
          border: 1px solid #e2e8f0;
        }
      `}</style>
    </div>
  );
}