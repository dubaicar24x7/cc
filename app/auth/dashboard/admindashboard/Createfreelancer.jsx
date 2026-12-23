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
  assignRequestToCounselor,
} from '@/services/counselingSyncDb';

export default function Createfreelancer({ leads = [] }) {
  const [counselors, setCounselors] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [form, setForm] = useState({ name: '', email: '', phone: '' });
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const unsubC = subscribeCounselors(setCounselors);
    const unsubI = subscribeInquiries(setInquiries);
    return () => {
      unsubC();
      unsubI();
    };
  }, []);

  const activeCounselors = useMemo(
    () => counselors.filter((c) => c.active !== false),
    [counselors]
  );

  // Merge inquiries + leads by id so Admin sees both new bookings & counselor responses/confirmations
  const combinedRequests = useMemo(() => {
    const map = new Map();
    for (const l of leads || []) {
      if (l?.id) map.set(l.id, { ...l });
    }
    for (const inq of inquiries || []) {
      if (inq?.id) map.set(inq.id, { ...(map.get(inq.id) || {}), ...inq });
    }
    const list = Array.from(map.values()).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter((r) =>
      [r.studentName, r.name, r.phone, r.email, r.assignedToName, r.assignedTo, r.status, r.counselorRemark]
        .some((v) => String(v || '').toLowerCase().includes(q))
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
    const counselor = counselors.find((c) => c.email === counselorEmail);
    if (!counselor) return;
    try {
      await assignRequestToCounselor(item, counselor);
      toast.success(`${item.studentName || item.name} assigned to ${counselor.name}`);
    } catch (err) {
      toast.error(err?.message || 'Assign failed');
    }
  }

  return (
    <div className="d-flex flex-column gap-3">
      {/* Create Counselor */}
      <div className="cc-card p-3 p-md-4 rounded-4 bg-white border shadow-sm">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div>
            <h2 className="h6 fw-bold mb-0 text-dark">Create Freelancer / Counselor</h2>
            <small className="text-muted">Email map karein — counselor usi email se login karke assigned students dekhega.</small>
          </div>
          <span className="badge rounded-pill text-bg-primary-subtle text-primary">
            {activeCounselors.length} Active / {counselors.length} Listed
          </span>
        </div>

        <form onSubmit={handleCreateCounselor} className="row g-2">
          <div className="col-md-3">
            <input type="text" className="form-control form-control-sm" placeholder="Full Name *" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} required />
          </div>
          <div className="col-md-4">
            <input type="email" className="form-control form-control-sm" placeholder="Email Address *" value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} required />
          </div>
          <div className="col-md-3">
            <input type="tel" className="form-control form-control-sm" placeholder="Phone *" value={form.phone} onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} required />
          </div>
          <div className="col-md-2 d-grid">
            <button type="submit" disabled={saving} className="btn btn-sm btn-primary fw-semibold">
              {saving ? 'Creating...' : 'Create'}
            </button>
          </div>
        </form>

        {counselors.length > 0 && (
          <div className="table-responsive mt-3 border rounded-3">
            <table className="table table-sm align-middle mb-0 small">
              <thead className="table-light">
                <tr><th>Name</th><th>Email</th><th>Phone</th><th>Access</th><th className="text-end">Actions</th></tr>
              </thead>
              <tbody>
                {counselors.map((c) => {
                  const active = c.active !== false;
                  return (
                    <tr key={c.id}>
                      <td className="fw-semibold">{c.name}</td>
                      <td>{c.email}</td>
                      <td>{c.phone || '—'}</td>
                      <td><span className={`badge ${active ? 'text-bg-success' : 'text-bg-secondary'}`}>{active ? 'Active' : 'Paused'}</span></td>
                      <td className="text-end">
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
        )}
      </div>

      {/* Assign Student Counseling Requests to Counselor */}
      <div className="cc-card p-3 p-md-4 rounded-4 bg-white border shadow-sm">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <h2 className="h6 fw-bold mb-0 text-dark">
            Assign Counseling Requests to Counselor ({combinedRequests.length})
          </h2>
          <input type="search" className="form-control form-control-sm" style={{ maxWidth: 250 }} placeholder="Search student / counselor..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>

        <div className="table-responsive border rounded-3">
          <table className="table table-hover table-sm align-middle mb-0 small">
            <thead className="table-light">
              <tr>
                <th>Student</th>
                <th>Phone / Course</th>
                <th>Assign Counselor</th>
                <th>Status</th>
                <th>Counselor Response</th>
              </tr>
            </thead>
            <tbody>
              {combinedRequests.length === 0 ? (
                <tr><td colSpan={5} className="text-center py-4 text-muted">No counseling requests yet.</td></tr>
              ) : (
                combinedRequests.map((item) => {
                  const isConfirmed = Boolean(item.admissionCompleted) || /admission done|confirm/i.test(String(item.status || ''));
                  return (
                    <tr key={item.id}>
                      <td className="fw-semibold text-dark">
                        {item.studentName || item.name || 'Student'}
                        <div className="text-muted fw-normal">{item.email || '—'}</div>
                      </td>
                      <td>
                        <div>{item.phone || '—'}</div>
                        <small className="text-muted">{item.interestArea || item.stream || '—'}</small>
                      </td>
                      <td style={{ minWidth: 190 }}>
                        <select
                          className="form-select form-select-sm"
                          value={item.assignedTo || ''}
                          onChange={(e) => handleAssign(item, e.target.value)}
                        >
                          <option value="">-- Select Counselor --</option>
                          {activeCounselors.map((c) => (
                            <option key={c.id} value={c.email}>{c.name} ({c.email})</option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <span className={`badge rounded-pill ${isConfirmed ? 'bg-success' : 'text-bg-primary-subtle text-primary'}`}>
                          {isConfirmed ? '✓ Confirmed' : item.status || 'New Inquiry'}
                        </span>
                      </td>
                      <td className="text-muted">
                        {item.confirmedCollege && <div className="text-success fw-semibold">College: {item.confirmedCollege}</div>}
                        {item.counselorRemark || 'Waiting for counselor call...'}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}