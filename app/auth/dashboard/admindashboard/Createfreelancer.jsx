'use client';

import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { subscribeCounselors, saveCounselor, toggleCounselorActive, removeCounselor } from '@/services/counselorDb';
import { subscribeInquiries, assignRequestToCounselor, deleteCounselingRequest, normalizeEmail } from '@/services/counselingSyncDb';


const FIELDS = [
  { key: 'name', type: 'text', placeholder: 'Full Name *', col: 'col-sm-6 col-lg-3' },
  { key: 'email', type: 'email', placeholder: 'Email Address *', col: 'col-sm-6 col-lg-4' },
  { key: 'phone', type: 'tel', placeholder: 'Phone *', col: 'col-sm-12 col-lg-3' },
];

const isConfirmed = (r) => Boolean(r?.admissionCompleted) || /admission done|confirm/i.test(String(r?.status || ''));

const getDocs = (r) => {
  if (Array.isArray(r?.documents) && r.documents.length) return r.documents.filter((d) => d?.url);
  return [
    r?.marksheet10Url && { title: '10th Marksheet', url: r.marksheet10Url },
    r?.marksheet12Url && { title: '12th Marksheet', url: r.marksheet12Url },
  ].filter(Boolean);
};

const Badge = ({ ok, text }) => (
  <span className={`badge rounded-pill text-nowrap ${ok ? 'text-bg-success-subtle text-success border border-success-subtle' : 'text-bg-primary-subtle text-primary border border-primary-subtle'}`}>
    {ok ? '✓ Confirmed' : text || 'New Inquiry'}
  </span>
);

const CounselorSelect = ({ value, options, onChange }) => (
  <select className="form-select form-select-sm bg-light" value={normalizeEmail(value)} onChange={onChange}>
    <option value="">-- Select Counselor --</option>
    {options.map((c) => {
      const email = normalizeEmail(c.email);
      return <option key={c.id} value={email}>{c.name} ({email})</option>;
    })}
  </select>
);

export default function Createfreelancer({ leads = [] }) {
  const [counselors, setCounselors] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [form, setForm] = useState({ name: '', email: '', phone: '' });
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [search, setSearch] = useState('');
  const [activeId, setActiveId] = useState(null);

  useEffect(() => {
    const u1 = subscribeCounselors(setCounselors);
    const u2 = subscribeInquiries(setInquiries);
    return () => { u1(); u2(); };
  }, []);

  useEffect(() => {
    if (!activeId) return;
    const onEsc = (e) => e.key === 'Escape' && setActiveId(null);
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [activeId]);

  const activeCounselors = useMemo(() => counselors.filter((c) => c.active !== false), [counselors]);

  const requests = useMemo(() => {
    const map = new Map();
    for (const l of leads || []) if (l?.id) map.set(l.id, { ...l });
    for (const i of inquiries || []) if (i?.id) map.set(i.id, { ...(map.get(i.id) || {}), ...i });
    const list = Array.from(map.values()).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter((r) => [r.studentName, r.name, r.phone, r.email, r.city, r.assignedToName, r.assignedTo, r.status, r.confirmedCollege].some((v) => String(v || '').toLowerCase().includes(q)));
  }, [leads, inquiries, search]);

  const item = useMemo(() => requests.find((r) => r.id === activeId) || null, [requests, activeId]);

  const run = async (fn, okMsg, errMsg) => {
    try { await fn(); toast.success(okMsg); } catch (e) { toast.error(e?.message || errMsg); }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    await run(async () => { await saveCounselor(form); setForm({ name: '', email: '', phone: '' }); }, 'Counselor created.', 'Create failed');
    setSaving(false);
  };

  const handleAssign = (req, email) => {
    const c = counselors.find((x) => normalizeEmail(x.email) === normalizeEmail(email));
    if (c) run(() => assignRequestToCounselor(req, c), `${req.studentName || req.name} assigned to ${c.name}`, 'Assign failed');
  };

  const handleDelete = async (req) => {
    if (!window.confirm(`Delete "${req.studentName || req.name || 'request'}"?`)) return;
    setDeleting(true);
    await run(() => deleteCounselingRequest(req.id), 'Request deleted.', 'Delete failed');
    setDeleting(false);
  };

  const handleDeleteAll = async () => {
    if (!requests.length || !window.confirm(`Delete all ${requests.length} requests?`)) return;
    setDeleting(true);
    await run(async () => {
      await Promise.all(requests.map((r) => deleteCounselingRequest(r.id)));
      setActiveId(null);
    }, `Deleted ${requests.length} requests.`, 'Delete all failed');
    setDeleting(false);
  };

  const detailRows = item ? [
    ['Email', item.email], ['Phone', item.phone], ['Course', item.interestArea || item.stream],
    ['City', item.city], ['Qualification', item.qualification], ['Exam Score', item.examScore],
    ['Mode', item.mode], ['Date', item.preferredDate], ['Ref', item.enrollmentRef],
    ['Counselor', item.assignedToName || item.assignedTo || 'Unassigned'],
    ['College', item.confirmedCollege], ['Remark', item.counselorRemark || 'Waiting for counselor call...'],
    ['Notes', item.notes],
  ] : [];

  return (
    <div className="d-flex flex-column gap-4">
      <section className="card border-0 border-top border-3 border-primary shadow-sm rounded-4 p-3 p-md-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 pb-3 mb-3 border-bottom">
          <div className="d-flex align-items-center gap-2">
            <span className="cc-icon bg-primary-subtle text-primary"><i className="bi bi-person-plus-fill" /></span>
            <div>
              <h2 className="h6 fw-bold mb-0">Create Freelancer / Counselor</h2>
              <small className="text-muted">Manage counselor access for inquiry routing</small>
            </div>
          </div>
          <span className="badge rounded-pill text-bg-primary-subtle text-primary px-3 py-2">
            {activeCounselors.length} Active / {counselors.length} Listed
          </span>
        </div>

        <form onSubmit={handleCreate} className="row g-2">
          {FIELDS.map((f) => (
            <div key={f.key} className={f.col}>
              <input type={f.type} className="form-control form-control-sm bg-light" placeholder={f.placeholder} value={form[f.key]} onChange={(e) => setForm((p) => ({ ...p, [f.key]: e.target.value }))} required />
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
              <table className="table table-hover align-middle mb-0 small">
                <thead className="table-light">
                  <tr><th>Name</th><th>Email</th><th>Phone</th><th>Access</th><th className="text-end">Actions</th></tr>
                </thead>
                <tbody>
                  {counselors.map((c) => {
                    const active = c.active !== false;
                    return (
                      <tr key={c.id}>
                        <td className="fw-semibold">{c.name}</td>
                        <td className="text-secondary text-break">{c.email}</td>
                        <td className="text-nowrap">{c.phone || '—'}</td>
                        <td><Badge ok={active} text={active ? 'Active' : 'Paused'} /></td>
                        <td className="text-end text-nowrap">
                          <button type="button" onClick={() => toggleCounselorActive(c.id, !active)} className="btn btn-sm btn-outline-secondary py-0 px-2 me-1">{active ? 'Pause' : 'Enable'}</button>
                          <button type="button" onClick={() => removeCounselor(c.id)} className="btn btn-sm btn-outline-danger py-0 px-2">Delete</button>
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
                  <div key={c.id} className="border rounded-3 bg-light p-3">
                    <div className="d-flex justify-content-between align-items-start gap-2">
                      <div className="min-w-0">
                        <div className="fw-semibold">{c.name}</div>
                        <div className="small text-muted text-break">{c.email}</div>
                        <div className="small text-secondary">{c.phone || '—'}</div>
                      </div>
                      <Badge ok={active} text={active ? 'Active' : 'Paused'} />
                    </div>
                    <div className="d-flex gap-2 mt-2 pt-2 border-top">
                      <button type="button" onClick={() => toggleCounselorActive(c.id, !active)} className="btn btn-sm btn-outline-secondary flex-fill">{active ? 'Pause' : 'Enable'}</button>
                      <button type="button" onClick={() => removeCounselor(c.id)} className="btn btn-sm btn-outline-danger flex-fill">Delete</button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </section>

      <section className="card border-0 border-top border-3 border-warning shadow-sm rounded-4 p-3 p-md-4">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 pb-3 mb-3 border-bottom">
          <div className="d-flex align-items-center gap-2">
            <span className="cc-icon bg-warning-subtle text-warning-emphasis"><i className="bi bi-diagram-3-fill" /></span>
            <div>
              <h2 className="h6 fw-bold mb-0">Assign Counseling Requests ({requests.length})</h2>
              <small className="text-muted">Click Info to inspect full student sheet</small>
            </div>
          </div>
          <div className="d-flex flex-column flex-sm-row gap-2">
            <input type="search" className="form-control form-control-sm bg-light" style={{ minWidth: 210 }} placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} />
            {requests.length > 0 && (
              <button type="button" onClick={handleDeleteAll} disabled={deleting} className="btn btn-sm btn-outline-danger fw-semibold text-nowrap">
                <i className="bi bi-trash3 me-1" />Delete All ({requests.length})
              </button>
            )}
          </div>
        </div>

        {!requests.length ? (
          <div className="text-center py-4 small text-muted border border-dashed rounded-3 bg-light">No counseling requests yet.</div>
        ) : (
          <>
            <div className="table-responsive border rounded-3 d-none d-lg-block">
              <table className="table table-hover align-middle mb-0 small">
                <thead className="table-light">
                  <tr><th>Student</th><th>Course</th><th>Assign Counselor</th><th>Status</th><th className="text-end">Actions</th></tr>
                </thead>
                <tbody>
                  {requests.map((r) => (
                    <tr key={r.id}>
                      <td className="fw-semibold">{r.studentName || r.name || 'Student'}</td>
                      <td className="text-muted">{r.interestArea || r.stream || '—'}</td>
                      <td style={{ minWidth: 210 }}><CounselorSelect value={r.assignedTo} options={activeCounselors} onChange={(e) => handleAssign(r, e.target.value)} /></td>
                      <td><Badge ok={isConfirmed(r)} text={r.status} /></td>
                      <td className="text-end text-nowrap">
                        <button type="button" onClick={() => setActiveId(r.id)} className="btn btn-sm btn-outline-primary py-0 px-2 me-1"><i className="bi bi-info-circle me-1" />Info</button>
                        <button type="button" onClick={() => handleDelete(r)} disabled={deleting} className="btn btn-sm btn-outline-danger py-0 px-2">Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="d-grid gap-2 d-lg-none">
              {requests.map((r) => (
                <div key={r.id} className="border rounded-3 bg-light p-3">
                  <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                    <div className="min-w-0">
                      <div className="fw-semibold">{r.studentName || r.name || 'Student'}</div>
                      <div className="small text-muted">{r.interestArea || r.stream || '—'}</div>
                    </div>
                    <Badge ok={isConfirmed(r)} text={r.status} />
                  </div>
                  <CounselorSelect value={r.assignedTo} options={activeCounselors} onChange={(e) => handleAssign(r, e.target.value)} />
                  <div className="d-flex justify-content-end gap-2 mt-2 pt-2 border-top">
                    <button type="button" onClick={() => setActiveId(r.id)} className="btn btn-sm btn-outline-primary"><i className="bi bi-info-circle me-1" />Info</button>
                    <button type="button" onClick={() => handleDelete(r)} disabled={deleting} className="btn btn-sm btn-outline-danger">Delete</button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </section>

      {item && (
        <>
          <div className="offcanvas offcanvas-end show cc-drawer" tabIndex={-1} role="dialog" aria-modal="true">
            <div className="offcanvas-header border-bottom bg-light">
              <div>
                <h5 className="offcanvas-title fw-bold mb-1">{item.studentName || item.name || 'Student'}</h5>
                <Badge ok={isConfirmed(item)} text={item.status} />
              </div>
              <button type="button" className="btn-close" onClick={() => setActiveId(null)} />
            </div>

            <div className="offcanvas-body d-flex flex-column gap-3">
              <div>
                <label className="form-label small fw-semibold text-secondary mb-1">Assign Counselor</label>
                <CounselorSelect value={item.assignedTo} options={activeCounselors} onChange={(e) => handleAssign(item, e.target.value)} />
              </div>

              <ul className="list-group list-group-flush border rounded-3 small">
                {detailRows.map(([k, v]) => (
                  <li key={k} className="list-group-item d-flex justify-content-between gap-3">
                    <span className="text-muted fw-medium">{k}</span>
                    <span className="fw-semibold text-end text-break">{v || '—'}</span>
                  </li>
                ))}
              </ul>

              <div>
                <div className="small fw-semibold text-secondary mb-2">Documents</div>
                {getDocs(item).length ? (
                  <div className="d-flex flex-wrap gap-2">
                    {getDocs(item).map((d, i) => (
                      <a key={`${d.url}-${i}`} href={d.url} target="_blank" rel="noreferrer" className="btn btn-sm btn-outline-primary rounded-pill">
                        <i className="bi bi-paperclip me-1" />{d.title || d.fileName || `Doc ${i + 1}`}
                      </a>
                    ))}
                  </div>
                ) : (
                  <small className="text-muted">No documents uploaded.</small>
                )}
              </div>

              <div className="mt-auto pt-3 border-top d-flex gap-2">
                <button type="button" onClick={() => setActiveId(null)} className="btn btn-sm btn-secondary flex-fill">Close</button>
                <button type="button" onClick={async () => { await handleDelete(item); setActiveId(null); }} className="btn btn-sm btn-danger flex-fill">Delete</button>
              </div>
            </div>
          </div>
          <div className="offcanvas-backdrop fade show" onClick={() => setActiveId(null)} />
        </>
      )}
      <style>
        {`
        .cc-icon {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  display: inline-grid;
  place-items: center;
  flex-shrink: 0;
}

.cc-drawer {
  width: min(92vw, 410px);
  z-index: 1065;
}
        `}
      </style>
    </div>
  );
}