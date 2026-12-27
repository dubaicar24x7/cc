'use client';

import { useEffect, useMemo, useState } from 'react';
import { ref, onValue } from 'firebase/database';
import { db } from '@/services/firebase';

export default function FreelancerProfile({
  userEmail = '',
  userName = '',
  userPhone = '',
  userUid = '',
  assignedCount = 0,
  confirmedCount = 0,
}) {
  const [record, setRecord] = useState(null);

  useEffect(() => {
    const emailKey = String(userEmail || '')
      .trim()
      .toLowerCase()
      .replace(/[.#$[\]]/g, '_');
    if (!emailKey || !db) return;

    return onValue(ref(db, `counselors/${emailKey}`), (snap) => {
      setRecord(snap.exists() ? snap.val() : null);
    });
  }, [userEmail]);

  const profile = useMemo(() => {
    const email = record?.email || userEmail || '—';
    const name = record?.name || userName || email.split('@')[0] || 'Counselor';
    const phone = record?.phone || userPhone || '—';
    const active = record?.active !== undefined ? Boolean(record.active) : true;
    const joined = record?.joined !== undefined ? Boolean(record.joined) : true;
    const uid = record?.uid || userUid || '—';
    const createdAt = record?.createdAt || null;

    return { email, name, phone, active, joined, uid, createdAt };
  }, [record, userEmail, userName, userPhone, userUid]);

  const initials = useMemo(() => {
    const parts = String(profile.name || 'H').trim().split(/\s+/);
    return ((parts[0]?.[0] || '') + (parts[1]?.[0] || '')).toUpperCase() || 'H';
  }, [profile.name]);

  const formattedCreatedAt = useMemo(() => {
    if (!profile.createdAt) return '—';
    const d = new Date(Number(profile.createdAt));
    return Number.isNaN(d.getTime()) ? String(profile.createdAt) : d.toLocaleString();
  }, [profile.createdAt]);

  return (
    <div className="bg-white border rounded-4 p-4 shadow-sm">
      <div className="d-flex flex-wrap align-items-center gap-3 pb-3 mb-3 border-bottom">
        <div
          className="rounded-circle d-flex align-items-center justify-content-center fw-bold text-white flex-shrink-0"
          style={{ width: 56, height: 56, background: '#1d4ed8', fontSize: '1.15rem' }}
        >
          {initials}
        </div>
        <div className="min-w-0">
          <h3 className="h5 fw-bold mb-0 text-dark">{profile.name}</h3>
          <div className="small text-muted text-break">{profile.email}</div>
          <div className="d-flex flex-wrap gap-2 mt-1">
            <span className="badge rounded-pill bg-primary-subtle text-primary">
              Verified Freelancer / Counselor
            </span>
            <span className={`badge rounded-pill ${profile.active ? 'bg-success' : 'bg-secondary'}`}>
              {profile.active ? 'Active' : 'Inactive'}
            </span>
            <span className={`badge rounded-pill ${profile.joined ? 'bg-info text-dark' : 'bg-light text-dark border'}`}>
              {profile.joined ? 'Joined' : 'Pending'}
            </span>
          </div>
        </div>
      </div>

      <div className="row g-3 small mb-3">
        <div className="col-sm-6 col-lg-4">
          <div className="border rounded-3 p-3 bg-light h-100">
            <div className="text-muted">Email</div>
            <div className="fw-semibold text-dark text-break">{profile.email}</div>
          </div>
        </div>
        <div className="col-sm-6 col-lg-4">
          <div className="border rounded-3 p-3 bg-light h-100">
            <div className="text-muted">Phone</div>
            <div className="fw-semibold text-dark">{profile.phone}</div>
          </div>
        </div>
        <div className="col-sm-6 col-lg-4">
          <div className="border rounded-3 p-3 bg-light h-100">
            <div className="text-muted">Active</div>
            <div className="fw-semibold text-dark">{String(profile.active)}</div>
          </div>
        </div>
        <div className="col-sm-6 col-lg-4">
          <div className="border rounded-3 p-3 bg-light h-100">
            <div className="text-muted">Joined</div>
            <div className="fw-semibold text-dark">{String(profile.joined)}</div>
          </div>
        </div>
        <div className="col-sm-6 col-lg-4">
          <div className="border rounded-3 p-3 bg-light h-100">
            <div className="text-muted">Created At</div>
            <div className="fw-semibold text-dark">{formattedCreatedAt}</div>
          </div>
        </div>
        <div className="col-sm-6 col-lg-4">
          <div className="border rounded-3 p-3 bg-light h-100">
            <div className="text-muted">UID</div>
            <div className="fw-semibold text-dark text-break">{profile.uid}</div>
          </div>
        </div>
      </div>

      <div className="row g-3">
        <div className="col-sm-6">
          <div className="border rounded-3 p-3">
            <div className="small text-muted">Total Assigned</div>
            <div className="h4 fw-bold mb-0 text-dark">{assignedCount}</div>
          </div>
        </div>
        <div className="col-sm-6">
          <div className="border rounded-3 p-3">
            <div className="small text-muted">Confirmed Admissions</div>
            <div className="h4 fw-bold mb-0 text-success">{confirmedCount}</div>
          </div>
        </div>
      </div>
    </div>
  );
}