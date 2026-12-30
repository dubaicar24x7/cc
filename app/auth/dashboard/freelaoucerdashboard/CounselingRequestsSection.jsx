'use client';

import { useState } from 'react';
import { ref, update } from 'firebase/database';
import { db } from '@/services/firebase';

const STATUS_OPTIONS = [
  'Pending',
  'Follow-up',
  'Interested',
  'No Answer',
  'Admission Done',
];

export default function CounselingRequestsSection({
  items = [],
  mode = 'requests',
  onConfirmedTab,
}) {
  const [busyKey, setBusyKey] = useState('');
  const [collegeDraft, setCollegeDraft] = useState({});
  const [remarkDraft, setRemarkDraft] = useState({});

  const updateRow = async (item, patch) => {
    if (!db || !item?.dbPath) return;
    setBusyKey(item.key);
    try {
      await update(ref(db, item.dbPath), {
        ...patch,
        updatedAt: Date.now(),
      });
    } finally {
      setBusyKey('');
    }
  };

  return (
    <div className="bg-white border rounded-4 p-3 p-md-4 shadow-sm">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div>
          <h2 className="h6 fw-bold mb-0" style={{ color: '#0b2545' }}>
            {mode === 'confirmed'
              ? 'Confirmed Admissions'
              : mode === 'followups'
                ? 'Follow-up Queue'
                : 'Assigned Student Requests'}
          </h2>
          <small className="text-muted">Update status, remarks, and confirm admissions</small>
        </div>
        {mode !== 'confirmed' && onConfirmedTab && (
          <button type="button" onClick={onConfirmedTab} className="btn btn-sm btn-outline-success rounded-pill">
            View Confirmed
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="text-center text-muted py-5">No records in this view.</div>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Student</th>
                <th>Contact</th>
                <th>College / Remark</th>
                <th>Status</th>
                <th className="text-end">Action</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const collegeVal = collegeDraft[item.key] ?? item.confirmedCollege ?? '';
                const remarkVal = remarkDraft[item.key] ?? item.counselorRemark ?? '';
                const isBusy = busyKey === item.key;

                return (
                  <tr key={item.key}>
                    <td>
                      <div className="fw-semibold">{item.name || 'Student'}</div>
                      <small className="text-muted">{item.targetCourse || item.stream || '—'}</small>
                    </td>
                    <td className="small">
                      <div>{item.phone || '—'}</div>
                      <div className="text-muted">{item.email || '—'}</div>
                    </td>
                    <td style={{ minWidth: 220 }}>
                      <input
                        className="form-control form-control-sm mb-1"
                        placeholder="Confirmed college"
                        value={collegeVal}
                        onChange={(e) => setCollegeDraft((p) => ({ ...p, [item.key]: e.target.value }))}
                      />
                      <input
                        className="form-control form-control-sm"
                        placeholder="Counselor remark"
                        value={remarkVal}
                        onChange={(e) => setRemarkDraft((p) => ({ ...p, [item.key]: e.target.value }))}
                      />
                    </td>
                    <td style={{ minWidth: 150 }}>
                      <select
                        className="form-select form-select-sm"
                        value={item.status || 'Pending'}
                        disabled={isBusy}
                        onChange={(e) => updateRow(item, { status: e.target.value })}
                      >
                        {STATUS_OPTIONS.map((st) => <option key={st} value={st}>{st}</option>)}
                      </select>
                    </td>
                    <td className="text-end">
                      <button
                        type="button"
                        disabled={isBusy}
                        className="btn btn-sm btn-success rounded-pill px-3"
                        onClick={() =>
                          updateRow(item, {
                            status: 'Admission Done',
                            admissionCompleted: true,
                            confirmedCollege: collegeVal.trim(),
                            counselorRemark: remarkVal.trim(),
                          })
                        }
                      >
                        {isBusy ? 'Saving...' : 'Confirm'}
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
  );
}