'use client';

import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import {
  subscribeCounselors,
  saveCounselor,
  toggleCounselorActive,
  removeCounselor,
  assignLeadToCounselor,
  assignStudentToCounselor,
} from '@/services/counselorDb';

export default function Createfreelancer({ leads = [], users = [] }) {
  const [counselors, setCounselors] = useState([]);
  const [form, setForm] = useState({ name: '', email: '', phone: '' });
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [view, setView] = useState('leads'); // 'leads' | 'students'

  useEffect(() => subscribeCounselors(setCounselors), []);

  const activeCounselors = useMemo(
    () => counselors.filter((c) => c.active !== false),
    [counselors]
  );

  const studentUsers = useMemo(
    () =>
      (users || []).filter((u) => {
        const r = String(u.role || 'user').toLowerCase();
        return r !== 'admin' && r !== 'counselor';
      }),
    [users]
  );

  const filteredLeads = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return leads;
    return leads.filter((l) =>
      [l.studentName, l.name, l.phone, l.stream, l.assignedToName, l.status]
        .some((v) => String(v || '').toLowerCase().includes(q))
    );
  }, [leads, search]);

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return studentUsers;
    return studentUsers.filter((s) =>
      [s.name, s.email, s.phone, s.assignedToName, s.status]
        .some((v) => String(v || '').toLowerCase().includes(q))
    );
  }, [studentUsers, search]);

  async function handleCreate(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await saveCounselor(form);
      setForm({ name: '', email: '', phone: '' });
      toast.success('Freelancer / Counselor created.');
    } catch (err) {
      toast.error(err?.message || 'Failed to create freelancer');
    } finally {
      setSaving(false);
    }
  }

  async function handleAssignLead(leadId, email) {
    const counselor = counselors.find((c) => c.email === email);
    if (!counselor) return;
    try {
      await assignLeadToCounselor(leadId, counselor);
      toast.success(`Lead assigned to ${counselor.name}`);
    } catch (err) {
      toast.error(err?.message || 'Assign failed');
    }
  }

  async function handleAssignStudent(uid, email) {
    const counselor = counselors.find((c) => c.email === email);
    if (!counselor) return;
    try {
      await assignStudentToCounselor(uid, counselor);
      toast.success(`Student assigned to ${counselor.name}`);
    } catch (err) {
      toast.error(err?.message || 'Student assign failed');
    }
  }

  async function handleToggle(c) {
    try {
      await toggleCounselorActive(c.id, c.active === false);
      toast.success('Status updated.');
    } catch (err) {
      toast.error(err?.message || 'Update failed');
    }
  }

  async function handleRemove(id) {
    try {
      await removeCounselor(id);
      toast.success('Freelancer removed.');
    } catch (err) {
      toast.error(err?.message || 'Remove failed');
    }
  }

  return (
    <div className="d-flex flex-column gap-3">
      {/* Create Freelancer */}
      <div className="cc-card p-3 p-md-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <div>
            <h2 className="h6 fw-bold mb-0 text-dark">Create Freelancer / Counselor</h2>
            <small className="text-muted">
              Name, Email &amp; Phone se account map karein — login/signup par Freelancer Dashboard milega.
            </small>
          </div>
          <span className="badge rounded-pill text-bg-primary-subtle text-primary">
            {activeCounselors.length} Active / {counselors.length} Listed
          </span>
        </div>

        <form onSubmit={handleCreate} className="row g-2">
          <div className="col-md-3">
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="Full Name *"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              required
            />
          </div>
          <div className="col-md-4">
            <input
              type="email"
              className="form-control form-control-sm"
              placeholder="Email Address *"
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              required
            />
          </div>
          <div className="col-md-3">
            <input
              type="tel"
              className="form-control form-control-sm"
              placeholder="Phone Number *"
              value={form.phone}
              onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
              required
            />
          </div>
          <div className="col-md-2 d-grid">
            <button type="submit" disabled={saving} className="btn btn-sm btn-primary fw-semibold">
              {saving ? 'Creating...' : 'Create'}
            </button>
          </div>
        </form>

        {counselors.length > 0 && (
          <div className="table-responsive mt-3 border rounded-3 bg-white">
            <table className="table table-sm align-middle mb-0 small">
              <thead className="table-light">
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Access</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {counselors.map((c) => {
                  const isActive = c.active !== false;
                  return (
                    <tr key={c.id}>
                      <td className="fw-semibold text-dark">{c.name}</td>
                      <td>{c.email}</td>
                      <td>{c.phone || '—'}</td>
                      <td>
                        <span className={`badge ${isActive ? 'text-bg-success' : 'text-bg-secondary'}`}>
                          {isActive ? 'Active' : 'Paused'}
                        </span>
                      </td>
                      <td className="text-end text-nowrap">
                        <button
                          type="button"
                          onClick={() => handleToggle(c)}
                          className="btn btn-sm btn-outline-secondary py-0 px-2 me-1"
                        >
                          {isActive ? 'Pause' : 'Enable'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemove(c.id)}
                          className="btn btn-sm btn-outline-danger py-0 px-2"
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
        )}
      </div>

      {/* Assign Leads & Students */}
      <div className="cc-card p-3 p-md-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <div className="d-flex flex-wrap align-items-center gap-2">
            <button
              type="button"
              onClick={() => setView('leads')}
              className={`btn btn-sm rounded-pill fw-semibold ${
                view === 'leads' ? 'btn-primary' : 'btn-outline-primary'
              }`}
            >
              Enquiries / Leads ({leads.length})
            </button>
            <button
              type="button"
              onClick={() => setView('students')}
              className={`btn btn-sm rounded-pill fw-semibold ${
                view === 'students' ? 'btn-primary' : 'btn-outline-primary'
              }`}
            >
              Assign Students ({studentUsers.length})
            </button>
          </div>

          <input
            type="search"
            className="form-control form-control-sm"
            style={{ maxWidth: 240 }}
            placeholder="Search student / counselor..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {view === 'leads' ? (
          <div className="table-responsive border rounded-3 bg-white">
            <table className="table table-hover table-sm align-middle mb-0 small">
              <thead className="table-light">
                <tr>
                  <th>Student</th>
                  <th>Phone</th>
                  <th>Assign To</th>
                  <th>Status</th>
                  <th>Response</th>
                </tr>
              </thead>
              <tbody>
                {filteredLeads.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center py-4 text-muted">
                      No student leads found.
                    </td>
                  </tr>
                ) : (
                  filteredLeads.map((lead) => (
                    <tr key={lead.id}>
                      <td className="fw-semibold text-dark">{lead.studentName || lead.name || '—'}</td>
                      <td>{lead.phone || '—'}</td>
                      <td style={{ minWidth: 180 }}>
                        <select
                          className="form-select form-select-sm"
                          value={lead.assignedTo || ''}
                          onChange={(e) => handleAssignLead(lead.id, e.target.value)}
                        >
                          <option value="">-- Select Freelancer --</option>
                          {activeCounselors.map((c) => (
                            <option key={c.id} value={c.email}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <span className="badge rounded-pill text-bg-primary-subtle text-primary">
                          {lead.status || 'New Inquiry'}
                        </span>
                      </td>
                      <td className="text-muted">{lead.counselorRemark || 'Waiting for call...'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="table-responsive border rounded-3 bg-white">
            <table className="table table-hover table-sm align-middle mb-0 small">
              <thead className="table-light">
                <tr>
                  <th>Student Name</th>
                  <th>Email / Phone</th>
                  <th>Assign To</th>
                  <th>Status</th>
                  <th>Response</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center py-4 text-muted">
                      No registered students found.
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((stu) => {
                    const id = stu.uid || stu.id;
                    return (
                      <tr key={id}>
                        <td className="fw-semibold text-dark">{stu.name || 'Student'}</td>
                        <td>
                          <div>{stu.email || '—'}</div>
                          <small className="text-muted">{stu.phone || '—'}</small>
                        </td>
                        <td style={{ minWidth: 180 }}>
                          <select
                            className="form-select form-select-sm"
                            value={stu.assignedTo || ''}
                            onChange={(e) => handleAssignStudent(id, e.target.value)}
                          >
                            <option value="">-- Select Freelancer --</option>
                            {activeCounselors.map((c) => (
                              <option key={c.id} value={c.email}>
                                {c.name}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td>
                          <span className="badge rounded-pill text-bg-info-subtle text-info-emphasis">
                            {stu.status || 'Registered'}
                          </span>
                        </td>
                        <td className="text-muted">{stu.counselorRemark || 'Not called yet'}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}