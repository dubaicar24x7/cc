'use client';

import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { toast } from 'sonner';
import { syncCounselorResponse, deleteCounselingRequest } from '@/services/counselingSyncDb';

const STATUS_OPTIONS = [
  'New Inquiry',
  'Assigned to Counselor',
  'Contacted',
  'Counseling Scheduled',
  'Enrolled',
  'Admission Done',
  'Closed',
];

const STATUS_BADGE = {
  'new inquiry': 'text-bg-warning',
  'assigned to counselor': 'text-bg-primary',
  contacted: 'text-bg-info',
  'counseling scheduled': 'text-bg-success',
  enrolled: 'text-bg-primary',
  'admission done': 'text-bg-success',
  closed: 'text-bg-secondary',
};

const getBadge = (s = '') => STATUS_BADGE[s.trim().toLowerCase()] || 'text-bg-primary';

const formatTime = (ts) =>
  ts && !Number.isNaN(new Date(ts).getTime())
    ? new Date(ts).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
    : 'Just now';

const getDocs = (lead) => {
  if (Array.isArray(lead?.documents) && lead.documents.length) return lead.documents.filter((d) => d?.url);
  return [
    lead?.marksheet10Url && { title: '10th Marksheet', url: lead.marksheet10Url },
    lead?.marksheet12Url && { title: '12th Marksheet', url: lead.marksheet12Url },
  ].filter(Boolean);
};

const StatusFilter = ({ value, onChange, className = '' }) => (
  <select
    value={value}
    onChange={onChange}
    className={`form-select form-select-sm rounded-pill px-3 border-0 fw-semibold w-auto flex-shrink-0 ${className}`}
    aria-label="Filter by status"
  >
    <option value="ALL">All Statuses</option>
    {STATUS_OPTIONS.map((st) => (
      <option key={st} value={st}>{st}</option>
    ))}
  </select>
);

const StatusSelect = ({ value, disabled, onChange, label }) => (
  <select
    disabled={disabled}
    value={value || 'New Inquiry'}
    onChange={onChange}
    className="form-select form-select-sm bg-light fw-medium"
    aria-label={label}
  >
    {STATUS_OPTIONS.map((st) => (
      <option key={st} value={st}>{st}</option>
    ))}
  </select>
);

export default function AdminCounselingLeadsSection({ leads = [], onNotify }) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [busyId, setBusyId] = useState(null);
  const [activeId, setActiveId] = useState(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Body scroll lock & Escape key close jab modal open ho
  useEffect(() => {
    if (!activeId) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') setActiveId(null);
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeId]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (Array.isArray(leads) ? leads : [])
      .filter(
        (l) =>
          l.requestType === 'Counseling Booking' ||
          l.source === 'Counseling Page & Section' ||
          l.source === 'Counseling Form Section' ||
          !l.collegeName
      )
      .filter((l) => {
        if (statusFilter !== 'ALL' && (l.status || 'New Inquiry') !== statusFilter) return false;
        if (!q) return true;
        return [
          l.studentName, l.name, l.email, l.phone, l.city, l.stream, l.interestArea,
          l.qualification, l.examScore, l.enrollmentRef, l.assignedTo, l.assignedToName,
          l.confirmedCollege, l.counselorRemark, l.notes,
        ].some((v) => String(v || '').toLowerCase().includes(q));
      });
  }, [leads, query, statusFilter]);

  const activeLead = useMemo(
    () => filtered.find((l) => l.id === activeId) || null,
    [filtered, activeId]
  );

  const runAction = async (id, fn, okMsg, errMsg) => {
    setBusyId(id);
    try {
      await fn();
      toast.success(okMsg);
      onNotify?.(okMsg);
    } catch (err) {
      toast.error(err?.message || errMsg);
    } finally {
      setBusyId(null);
    }
  };

  const handleStatusChange = (lead, nextStatus) =>
    runAction(
      lead.id,
      () =>
        syncCounselorResponse(lead, {
          status: nextStatus,
          remark: lead.counselorRemark || '',
          collegeName: lead.confirmedCollege || '',
          confirm: nextStatus === 'Admission Done',
        }),
      `Status updated to "${nextStatus}".`,
      'Could not update status.'
    );

  const handleDelete = (lead) =>
    runAction(
      lead.id,
      async () => {
        await deleteCounselingRequest(lead.id);
        if (activeId === lead.id) setActiveId(null);
      },
      `Removed request from ${lead.studentName || lead.name || 'student'}.`,
      'Could not delete request.'
    );

  const detailRows = activeLead
    ? [
        ['Phone', activeLead.phone],
        ['Email', activeLead.email],
        ['City', activeLead.city],
        ['Stream / Course', activeLead.stream || activeLead.interestArea || 'General'],
        ['Qualification', activeLead.qualification],
        ['Exam Score', activeLead.examScore],
        ['Mode', activeLead.mode],
        ['Preferred Date', activeLead.preferredDate],
        ['Ref', activeLead.enrollmentRef],
        ['Counselor', activeLead.assignedToName || activeLead.assignedTo || 'Unassigned'],
        ['Confirmed College', activeLead.confirmedCollege],
        ['Remark', activeLead.counselorRemark || 'Waiting for counselor call...'],
        ['Notes', activeLead.notes],
      ]
    : [];

  return (
    <>
      <div className="cc-card overflow-hidden p-0">
        <div className="p-3 p-sm-4 text-white cc-lead-header">
          <div className="d-flex flex-column gap-3">
            <div className="d-flex align-items-start justify-content-between gap-2">
              <div>
                <span className="badge rounded-pill bg-white text-primary fw-bold px-3 py-1 mb-1">
                  <i className="bi bi-calendar2-check-fill me-1" />
                  Counseling Bookings ({filtered.length})
                </span>
                <h2 className="h6 fw-bold mb-0 text-white">Student Counseling Requests</h2>
              </div>
              <StatusFilter value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="d-md-none" />
            </div>

            <div className="d-flex flex-column flex-md-row gap-2">
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="form-control form-control-sm rounded-pill px-3 border-0"
                placeholder="Search name, phone, city, score, counselor..."
              />
              <StatusFilter value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="d-none d-md-block" />
            </div>
          </div>
        </div>

        <div className="p-3 p-sm-4">
          {!filtered.length ? (
            <div className="text-center py-4 rounded-4 bg-light small text-muted">
              No counseling requests found.
            </div>
          ) : (
            <>
              <div className="d-grid gap-2 d-md-none">
                {filtered.map((lead) => {
                  const isBusy = busyId === lead.id;
                  return (
                    <div key={lead.id} className="border rounded-3 bg-light p-3 small">
                      <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                        <div className="min-w-0">
                          <div className="fw-bold text-dark text-truncate">{lead.studentName || lead.name || 'Student'}</div>
                          <div className="text-muted">
                            {lead.stream || lead.interestArea || 'General'} • {formatTime(lead.createdAt)}
                          </div>
                        </div>
                        <span className={`badge rounded-pill ${getBadge(lead.status)}`}>
                          {lead.status || 'New Inquiry'}
                        </span>
                      </div>

                      <StatusSelect
                        value={lead.status}
                        disabled={isBusy}
                        onChange={(e) => handleStatusChange(lead, e.target.value)}
                        label={`Status for ${lead.studentName || lead.name || 'student'}`}
                      />

                      <div className="d-flex justify-content-end gap-2 mt-2 pt-2 border-top">
                        <button type="button" onClick={() => setActiveId(lead.id)} className="btn btn-sm btn-outline-primary">
                          <i className="bi bi-info-circle me-1" />Info
                        </button>
                        <button type="button" disabled={isBusy} onClick={() => handleDelete(lead)} className="btn btn-sm btn-outline-danger">
                          <i className="bi bi-trash-fill" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="d-none d-md-block table-responsive border rounded-3">
                <table className="table table-hover align-middle mb-0 small">
                  <thead className="table-light">
                    <tr>
                      <th>Student</th>
                      <th>Course</th>
                      <th>Status</th>
                      <th className="text-end">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((lead) => {
                      const isBusy = busyId === lead.id;
                      return (
                        <tr key={lead.id}>
                          <td>
                            <div className="fw-semibold text-dark">{lead.studentName || lead.name || 'Student'}</div>
                            <small className="text-muted">{formatTime(lead.createdAt)}</small>
                          </td>
                          <td className="text-muted">{lead.stream || lead.interestArea || 'General'}</td>
                          <td style={{ minWidth: 190 }}>
                            <StatusSelect
                              value={lead.status}
                              disabled={isBusy}
                              onChange={(e) => handleStatusChange(lead, e.target.value)}
                              label={`Status for ${lead.studentName || lead.name || 'student'}`}
                            />
                          </td>
                          <td className="text-end text-nowrap">
                            <button type="button" onClick={() => setActiveId(lead.id)} className="btn btn-sm btn-outline-primary py-0 px-2 me-1">
                              <i className="bi bi-info-circle me-1" />Info
                            </button>
                            <button type="button" disabled={isBusy} onClick={() => handleDelete(lead)} className="btn btn-sm btn-outline-danger py-0 px-2">
                              <i className="bi bi-trash-fill" />
                            </button>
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

      {mounted &&
        activeLead &&
        createPortal(
          <>
            <div
              className="modal fade show d-block"
              style={{ zIndex: 1065 }}
              tabIndex={-1}
              role="dialog"
              aria-modal="true"
              onClick={() => setActiveId(null)}
            >
              <div
                className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable mx-2 mx-sm-auto"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="modal-content rounded-4 border-0 shadow" style={{ maxHeight: '88vh' }}>
                  <div className="modal-header bg-light py-3 px-4">
                    <div>
                      <h5 className="modal-title fw-bold mb-1">
                        {activeLead.studentName || activeLead.name || 'Student'}
                      </h5>
                      <span className={`badge rounded-pill ${getBadge(activeLead.status)}`}>
                        {activeLead.status || 'New Inquiry'}
                      </span>
                    </div>
                    <button type="button" className="btn-close" aria-label="Close" onClick={() => setActiveId(null)} />
                  </div>

                  <div className="modal-body p-4 d-flex flex-column gap-3">
                    <div>
                      <label className="form-label small fw-semibold text-secondary mb-1">Update Status</label>
                      <StatusSelect
                        value={activeLead.status}
                        disabled={busyId === activeLead.id}
                        onChange={(e) => handleStatusChange(activeLead, e.target.value)}
                        label="Update status"
                      />
                    </div>

                    <ul className="list-group list-group-flush border rounded-3 small">
                      {detailRows.map(([k, v]) => (
                        <li key={k} className="list-group-item d-flex justify-content-between gap-3 py-2 px-3">
                          <span className="text-muted fw-medium">{k}</span>
                          <span className="fw-semibold text-end text-break">{v || '—'}</span>
                        </li>
                      ))}
                    </ul>

                    <div>
                      <div className="small fw-semibold text-secondary mb-2">Documents</div>
                      {getDocs(activeLead).length ? (
                        <div className="d-flex flex-wrap gap-2">
                          {getDocs(activeLead).map((d, i) => (
                            <a
                              key={`${d.url}-${i}`}
                              href={d.url}
                              target="_blank"
                              rel="noreferrer"
                              className="btn btn-sm btn-outline-primary rounded-pill"
                            >
                              <i className="bi bi-file-earmark-arrow-down me-1" />
                              {d.title || d.fileName || `Doc ${i + 1}`}
                            </a>
                          ))}
                        </div>
                      ) : (
                        <small className="text-muted">No docs uploaded.</small>
                      )}
                    </div>
                  </div>

                  <div className="modal-footer py-2 px-4">
                    <button type="button" onClick={() => setActiveId(null)} className="btn btn-sm btn-secondary">
                      Close
                    </button>
                    <button
                      type="button"
                      disabled={busyId === activeLead.id}
                      onClick={() => handleDelete(activeLead)}
                      className="btn btn-sm btn-danger"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            </div>
            <div className="modal-backdrop fade show" style={{ zIndex: 1060 }} />
          </>,
          document.body
        )}
    </>
  );
}