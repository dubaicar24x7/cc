'use client';

import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { updateLeadStatusInDb, deleteLeadFromDb } from '@/services/collegesDb';

const STATUS_OPTIONS = [
  'New Inquiry',
  'Contacted',
  'Counseling Scheduled',
  'Enrolled',
  'Closed',
];

const STATUS_BADGE = {
  'new inquiry': 'bg-warning text-dark',
  contacted: 'bg-info text-dark',
  'counseling scheduled': 'bg-success text-white',
  enrolled: 'bg-primary text-white',
  closed: 'bg-secondary text-white',
};

const getBadge = (s = '') => STATUS_BADGE[s.trim().toLowerCase()] || 'bg-primary text-white';

const formatTime = (ts) =>
  ts && !Number.isNaN(new Date(ts).getTime())
    ? new Date(ts).toLocaleString('en-IN', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      })
    : 'Just now';

function MetaText({ icon, value, className = '' }) {
  if (!value) return null;
  return (
    <span className={`d-inline-flex align-items-center gap-2 text-break ${className}`}>
      <i className={`bi ${icon} flex-shrink-0`} />
      <span>{value}</span>
    </span>
  );
}

export default function AdminCounselingLeadsSection({ leads = [], onNotify }) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [busyId, setBusyId] = useState(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (Array.isArray(leads) ? leads : [])
      .filter(
        (l) =>
          l.requestType === 'Counseling Booking' ||
          l.source === 'Counseling Page & Section' ||
          !l.collegeName
      )
      .filter((l) => {
        if (statusFilter !== 'ALL' && l.status !== statusFilter) return false;
        if (!q) return true;
        return [l.studentName, l.email, l.phone, l.city, l.stream, l.interestArea, l.notes].some(
          (v) => (v || '').toLowerCase().includes(q)
        );
      });
  }, [leads, query, statusFilter]);

  const sendNotice = (text) => {
    toast.success(text);
    onNotify?.(text);
  };

  async function runAction(id, fn, okMsg, errMsg) {
    setBusyId(id);
    try {
      await fn();
      sendNotice(okMsg);
    } catch (err) {
      toast.error(err?.message || errMsg);
    } finally {
      setBusyId(null);
    }
  }

  const renderFilterSelect = (className = '') => (
    <select
      value={statusFilter}
      onChange={(e) => setStatusFilter(e.target.value)}
      className={`form-select form-select-sm rounded-pill px-3 py-1 border-0 fw-semibold w-auto flex-shrink-0 shadow-2xs ${className}`}
      aria-label="Filter by status"
    >
      <option value="ALL">All Statuses</option>
      {STATUS_OPTIONS.map((st) => (
        <option key={st} value={st}>
          {st}
        </option>
      ))}
    </select>
  );

  const renderSelect = (lead, isBusy, className = '') => (
    <select
      disabled={isBusy}
      value={lead.status || 'New Inquiry'}
      onChange={(e) =>
        runAction(
          lead.id,
          () => updateLeadStatusInDb(lead.id, e.target.value),
          `Status updated to "${e.target.value}".`,
          'Could not update status.'
        )
      }
      className={`form-select form-select-sm bg-white border-0 shadow-2xs fw-medium ${className}`}
      aria-label={`Status for ${lead.studentName || 'student'}`}
    >
      {STATUS_OPTIONS.map((st) => (
        <option key={st} value={st}>
          {st}
        </option>
      ))}
    </select>
  );

  const renderDelete = (lead, isBusy) => (
    <button
      type="button"
      disabled={isBusy}
      onClick={() =>
        runAction(
          lead.id,
          () => deleteLeadFromDb(lead.id),
          `Removed request from ${lead.studentName || 'student'}.`,
          'Could not delete request.'
        )
      }
      className="btn btn-sm btn-danger text-white rounded-circle d-inline-flex align-items-center justify-content-center shadow-2xs flex-shrink-0"
      aria-label={`Delete ${lead.studentName || 'student'}`}
    >
      <i className="bi bi-trash-fill small" />
    </button>
  );

  return (
    <div className="cc-card overflow-hidden p-0">
      <div className="p-3 p-sm-4 text-white cc-lead-header">
        <div className="d-flex flex-column gap-3">
          <div className="d-flex align-items-start justify-content-between gap-2">
            <div className="d-flex flex-column gap-1.5 min-w-0">
              <span className="badge rounded-pill bg-white text-primary fw-bold px-3 py-1.5 shadow-2xs align-self-start">
                <MetaText icon="bi-calendar2-check-fill" value={`Counseling Bookings (${filtered.length})`} />
              </span>
              <h2 className="h6 fw-bold mb-0 text-white">Student Counseling Requests</h2>
            </div>

            {renderFilterSelect('d-md-none')}
          </div>

          <div className="d-flex flex-column flex-md-row align-items-stretch align-items-md-center justify-content-between gap-2">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="form-control form-control-sm rounded-pill px-3 py-1.5 border-0 shadow-2xs"
              placeholder="Search name, phone, city..."
            />
            {renderFilterSelect('d-none d-md-block')}
          </div>
        </div>
      </div>

      <div className="p-3 p-sm-4">
        {filtered.length === 0 ? (
          <div className="text-center py-4 rounded-4 bg-light small text-muted">
            No counseling requests found.
          </div>
        ) : (
          <>
            <div className="d-flex flex-column gap-3 d-md-none">
              {filtered.map((lead) => {
                const isBusy = busyId === lead.id;

                return (
                  <div
                    key={lead.id}
                    className="rounded-4 p-3 shadow-2xs small d-flex flex-column gap-3 cc-mobile-lead-card"
                  >
                    <div className="d-flex align-items-center justify-content-between gap-2">
                      <div className="min-w-0">
                        <div className="fw-bold text-dark text-break">{lead.studentName || 'Student'}</div>
                        <div className="text-muted small">{formatTime(lead.createdAt)}</div>
                      </div>

                      <div className="d-flex align-items-center gap-2 flex-shrink-0">
                        <span className={`badge rounded-pill cc-px-sm py-1 ${getBadge(lead.status)}`}>
                          {lead.status || 'New Inquiry'}
                        </span>
                        {renderDelete(lead, isBusy)}
                      </div>
                    </div>

                    <div className="rounded-3 p-2 bg-white shadow-2xs d-flex flex-column gap-2">
                      <MetaText icon="bi-telephone-fill text-primary" value={lead.phone} className="fw-semibold text-dark" />
                      {(lead.email || lead.city) && (
                        <div className="d-flex align-items-center justify-content-between gap-2 bg-light rounded-3 cc-px-sm py-1.5">
                          <MetaText icon="bi-envelope-fill text-info" value={lead.email} className="text-secondary" />
                          <MetaText icon="bi-geo-alt-fill text-danger" value={lead.city} className="text-secondary" />
                        </div>
                      )}
                    </div>

                    <div className="d-flex flex-column gap-2 align-items-start">
                      <span className="badge rounded-pill bg-primary-subtle text-primary px-3 py-1.5">
                        <MetaText icon="bi-mortarboard-fill" value={lead.stream || lead.interestArea || 'General'} />
                      </span>
                      {lead.notes && <div className="text-secondary text-break">{lead.notes}</div>}
                    </div>

                    {renderSelect(lead, isBusy)}
                  </div>
                );
              })}
            </div>

            <div className="d-none d-md-block table-responsive rounded-4 bg-light p-2">
              <table className="table table-borderless align-middle mb-0 small">
                <thead>
                  <tr className="text-secondary">
                    <th className="py-2 px-3">Student</th>
                    <th className="py-2 px-3">Contact &amp; City</th>
                    <th className="py-2 px-3">Stream &amp; Notes</th>
                    <th className="py-2 px-3">Status</th>
                    <th className="py-2 px-3 text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((lead) => {
                    const isBusy = busyId === lead.id;

                    return (
                      <tr key={lead.id} className="bg-white shadow-2xs rounded-3">
                        <td className="py-3 px-3 rounded-start-3">
                          <div className="fw-bold text-dark">{lead.studentName || 'Student'}</div>
                          <div className="text-muted small">{formatTime(lead.createdAt)}</div>
                        </td>
                        <td className="py-3 px-3">
                          <div className="d-flex flex-column gap-1.5">
                            <MetaText icon="bi-telephone-fill text-primary" value={lead.phone} className="fw-semibold text-dark" />
                            <MetaText icon="bi-envelope-fill text-info" value={lead.email} className="text-secondary" />
                            <MetaText icon="bi-geo-alt-fill text-danger" value={lead.city} className="text-secondary" />
                          </div>
                        </td>
                        <td className="py-3 px-3">
                          <div className="d-flex flex-column gap-1.5 align-items-start">
                            <span className="badge rounded-pill cc-px-sm py-1 bg-primary-subtle text-primary">
                              <MetaText icon="bi-mortarboard-fill" value={lead.stream || lead.interestArea || 'General'} />
                            </span>
                            {lead.notes && <div className="text-secondary text-break">{lead.notes}</div>}
                          </div>
                        </td>
                        <td className="py-3 px-3">
                          <div className="d-flex flex-column gap-2 align-items-start">
                            <span className={`badge rounded-pill cc-px-sm py-1 ${getBadge(lead.status)}`}>
                              {lead.status || 'New Inquiry'}
                            </span>
                            {renderSelect(lead, isBusy)}
                          </div>
                        </td>
                        <td className="py-3 px-3 text-end rounded-end-3">
                          {renderDelete(lead, isBusy)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}