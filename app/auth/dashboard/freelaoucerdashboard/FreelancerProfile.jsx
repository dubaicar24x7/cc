'use client';

import { useEffect, useMemo, useState } from 'react';
import { ref, onValue } from 'firebase/database';
import { db } from '@/services/firebase';

const sanitizeEmailKey = (email) =>
  String(email || '')
    .trim()
    .toLowerCase()
    .replace(/[.#$[\]]/g, '_');

export default function FreelancerProfile({
  userEmail = '',
  userName = '',
  userPhone = '',
  assignedCount = 0,
  confirmedCount = 0,
}) {
  const [record, setRecord] = useState(null);

  useEffect(() => {
    const emailKey = sanitizeEmailKey(userEmail);
    if (!emailKey || !db) return;
    return onValue(ref(db, `counselors/${emailKey}`), (snap) => {
      setRecord(snap.exists() ? snap.val() : null);
    });
  }, [userEmail]);

  const email = record?.email || userEmail || '—';
  const name = record?.name || userName || email.split('@')[0] || 'Counselor';
  const phone = record?.phone || userPhone || '—';
  const active = record?.active !== undefined ? Boolean(record.active) : true;

  const initials = useMemo(() => {
    const parts = String(name).trim().split(/\s+/);
    return ((parts[0]?.[0] || '') + (parts[1]?.[0] || '')).toUpperCase() || 'FC';
  }, [name]);

  return (
    <div className="bg-white border rounded-4 p-3 p-md-4 shadow-sm" style={{ maxWidth: 640 }}>
      <div className="d-flex align-items-center gap-3 pb-3 mb-3 border-bottom">
        <span
          className="fc-avatar flex-shrink-0"
          style={{ width: 56, height: 56, fontSize: '1.15rem' }}
        >
          {initials}
        </span>
        <div className="min-w-0">
          <h3 className="h5 fw-bold mb-0 text-truncate" style={{ color: '#0b2545' }}>
            {name}
          </h3>
          <div className="small text-muted text-truncate">{email}</div>
          <span className={`badge rounded-pill mt-1 ${active ? 'text-bg-success' : 'text-bg-secondary'}`}>
            {active ? 'Active' : 'Inactive'}
          </span>
        </div>
      </div>

      <div className="row g-3 small mb-3">
        <div className="col-sm-6">
          <div className="border rounded-3 p-3 bg-light">
            <div className="text-muted">Phone</div>
            <div className="fw-semibold text-dark">{phone}</div>
          </div>
        </div>
        <div className="col-sm-6">
          <div className="border rounded-3 p-3 bg-light">
            <div className="text-muted">Email</div>
            <div className="fw-semibold text-dark text-break">{email}</div>
          </div>
        </div>
      </div>

      <div className="row g-3">
        <div className="col-6">
          <div className="border rounded-4 p-3 bg-primary-subtle bg-opacity-50">
            <div className="small text-muted">Total Assigned</div>
            <div className="h4 fw-bold mb-0 text-primary">{assignedCount}</div>
          </div>
        </div>
        <div className="col-6">
          <div className="border rounded-4 p-3 bg-success-subtle bg-opacity-50">
            <div className="small text-muted">Confirmed</div>
            <div className="h4 fw-bold mb-0 text-success">{confirmedCount}</div>
          </div>
        </div>
      </div>
    </div>
  );
}