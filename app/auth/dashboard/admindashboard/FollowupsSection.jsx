'use client';

import { updateLeadStatusInDb } from '@/services/collegesDb';

export default function FollowupsSection({ leads, onNotify }) {
  const pending = leads.filter((l) => l.status !== 'Confirmed');

  return (
    <div className="cc-card overflow-hidden">
      <div className="p-3 border-bottom fw-bold small">
        Pending Counseling Follow-ups ({pending.length})
      </div>
      <div className="table-responsive">
        <table className="table table-hover align-middle mb-0 small">
          <thead className="table-light">
            <tr>
              <th>Student</th>
              <th>Phone</th>
              <th>Notes</th>
              <th>Status</th>
              <th className="text-end">Action</th>
            </tr>
          </thead>
          <tbody>
            {pending.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center py-4 text-muted">
                  All follow-ups completed.
                </td>
              </tr>
            ) : (
              pending.map((item) => (
                <tr key={item.id}>
                  <td className="fw-semibold">{item.studentName || 'Student'}</td>
                  <td>{item.phone || '—'}</td>
                  <td className="text-muted">{item.notes || '—'}</td>
                  <td><span className="badge text-bg-warning text-dark">{item.status || 'New Inquiry'}</span></td>
                  <td className="text-end">
                    <button
                      type="button"
                      onClick={async () => {
                        await updateLeadStatusInDb(item.id, 'Confirmed');
                        onNotify('Marked as confirmed.');
                      }}
                      className="btn btn-sm btn-success"
                    >
                      Confirm
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}