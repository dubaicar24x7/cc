'use client';

import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { updateLeadStatusInDb, deleteLeadFromDb } from '@/services/collegesDb';

const STATUS_LIST = ['New Inquiry', 'Contacted', 'Counseling Scheduled', 'Enrolled', 'Closed'];

function formatTime(ts) {
  if (!ts) return 'Just now';
  const d = new Date(ts);
  return Number.isNaN(d.getTime())
    ? 'Just now'
    : d.toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

export default function ContactLeadsSection({ leads = [], onNotify }) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [busyId, setBusyId] = useState(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (Array.isArray(leads) ? leads : [])
      .filter((l) => l.requestType !== 'Counseling Booking' && Boolean(l.collegeName))
      .filter((l) => {
        if (statusFilter !== 'ALL' && l.status !== statusFilter) return false;
        if (!q) return true;
        return [l.studentName, l.phone, l.collegeName, l.stream, l.notes, l.status].some((v) =>
          (v || '').toLowerCase().includes(q)
        );
      });
  }, [leads, query, statusFilter]);

  const notify = (msg) => {
    toast.success(msg);
    onNotify?.(msg);
  };

  async function handleStatus(id, status) {
    setBusyId(id);
    try {
      await updateLeadStatusInDb(id, status);
      notify(`Enquiry status updated to "${status}".`);
    } catch (err) {
      toast.error(err?.message || 'Could not update status.');
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(lead) {
    setBusyId(lead.id);
    try {
      await deleteLeadFromDb(lead.id);
      notify(`Deleted enquiry from ${lead.studentName || 'student'}.`);
    } catch (err) {
      toast.error(err?.message || 'Could not delete enquiry.');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="cc-card overflow-hidden p-0">
      <div className="p-3 p-sm-4 text-white cc-lead-header">
        <div className="d-flex flex-column flex-md-row align-items-stretch align-items-md-center justify-content-between gap-2">
          <div>
            <span className="badge rounded-pill bg-white text-primary fw-bold px-3 py-1 mb-1">
              College &amp; Contact Enquiries ({filtered.length})
            </span>
            <h2 className="h6 fw-bold mb-0 text-white">Admission &amp; Contact Leads</h2>
          </div>

          <div className="d-flex gap-2 flex-wrap">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="form-control form-control-sm rounded-pill px-3 border-0 bg-white"
              placeholder="Search student, college, phone..."
            />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="form-select form-select-sm rounded-pill px-3 border-0 fw-semibold w-auto bg-white text-dark"
            >
              <option value="ALL">All Statuses</option>
              {STATUS_LIST.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="p-3 p-sm-4">
        {filtered.length === 0 ? (
          <div className="text-center py-4 rounded-4 bg-white small text-muted">
            No enquiries found.
          </div>
        ) : (
          <div className="table-responsive bg-white cc-table-wrap">
            <table className="table table-hover align-middle mb-0 small">
              <thead className="cc-table-head">
                <tr>
                  <th>Student</th>
                  <th>Phone</th>
                  <th>College / Stream</th>
                  <th>Notes</th>
                  <th>Status</th>
                  <th className="text-end">Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((lead) => {
                  const busy = busyId === lead.id;
                  return (
                    <tr key={lead.id}>
                      <td>
                        <div className="fw-bold text-dark">{lead.studentName || 'Student'}</div>
                        <div className="text-muted small">{formatTime(lead.createdAt)}</div>
                      </td>
                      <td className="fw-semibold text-nowrap">{lead.phone || '—'}</td>
                      <td>
                        <div className="fw-semibold cc-link-indigo">{lead.collegeName || 'General'}</div>
                        <div className="text-muted small">{lead.stream || lead.interestArea || '—'}</div>
                      </td>
                      <td className="text-secondary">{lead.notes || '—'}</td>
                      <td>
                        <select
                          disabled={busy}
                          value={lead.status || 'New Inquiry'}
                          onChange={(e) => handleStatus(lead.id, e.target.value)}
                          className="form-select form-select-sm rounded-pill w-auto fw-semibold"
                        >
                          {STATUS_LIST.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="text-end">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleDelete(lead)}
                          className="btn btn-sm btn-outline-danger rounded-pill px-2"
                        >
                          <i className="bi bi-trash3" />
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
    </div>
  );
}