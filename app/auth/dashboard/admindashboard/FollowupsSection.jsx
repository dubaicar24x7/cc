'use client';

import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { updateLeadStatusInDb } from '@/services/collegesDb';

const FOLLOWUP_STATUSES = ['New Inquiry', 'Contacted', 'Counseling Scheduled', 'Enrolled', 'Closed'];

export default function FollowupsSection({ leads = [], onNotify }) {
  const [busyId, setBusyId] = useState(null);

  const items = useMemo(
    () =>
      (Array.isArray(leads) ? leads : []).filter((l) =>
        ['New Inquiry', 'Contacted', 'Counseling Scheduled'].includes(l.status || 'New Inquiry')
      ),
    [leads]
  );

  async function onStatusChange(id, nextStatus) {
    setBusyId(id);
    try {
      await updateLeadStatusInDb(id, nextStatus);
      const msg = `Follow-up updated to "${nextStatus}".`;
      toast.success(msg);
      onNotify?.(msg);
    } catch (err) {
      toast.error(err?.message || 'Could not update follow-up.');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="cc-card overflow-hidden p-0">
      <div className="px-3 px-md-4 py-3 d-flex align-items-center justify-content-between gap-2 cc-sec-hero">
        <div className="d-flex align-items-center gap-2">
          <span className="cc-brand-icon cc-sec-icon">
            <i className="bi bi-telephone-outbound-fill" />
          </span>
          <div>
            <h2 className="h6 fw-bold mb-0 text-dark">Counseling Follow-ups ({items.length})</h2>
            <small className="text-secondary">Pending calls &amp; scheduled sessions</small>
          </div>
        </div>
      </div>

      <div className="p-3 p-md-4">
        <div className="table-responsive bg-white cc-table-wrap">
          <table className="table table-hover align-middle mb-0 small">
            <thead className="cc-table-head">
              <tr>
                <th>Student</th>
                <th>Phone</th>
                <th className="d-none d-md-table-cell">Notes / Interest</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-center py-4 text-muted">
                    No pending follow-ups.
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id}>
                    <td className="fw-semibold text-dark">{item.studentName || 'Student'}</td>
                    <td>{item.phone || '—'}</td>
                    <td className="d-none d-md-table-cell text-secondary">
                      {item.notes || item.stream || item.interestArea || '—'}
                    </td>
                    <td>
                      <select
                        disabled={busyId === item.id}
                        value={item.status || 'New Inquiry'}
                        onChange={(e) => onStatusChange(item.id, e.target.value)}
                        className="form-select form-select-sm rounded-pill w-auto fw-semibold"
                      >
                        {FOLLOWUP_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}