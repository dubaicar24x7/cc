'use client';

import { useMemo } from 'react';

export default function FreelancerProfile({
  userEmail = '',
  userName = '',
  userPhone = '',
  active = true,
  assignedCount = 0,
  confirmedCount = 0,
}) {
  const email = userEmail || '—';
  const name = userName || (email !== '—' ? email.split('@')[0] : 'Freelancer');
  const phone = userPhone || '—';

  const initials = useMemo(() => {
    const parts = String(name).trim().split(/\s+/);
    return ((parts[0]?.[0] || '') + (parts[1]?.[0] || '')).toUpperCase() || 'FL';
  }, [name]);

  return (
    <div className="bg-white border rounded-4 overflow-hidden shadow-sm" style={{ maxWidth: 680 }}>
      <div
        className="p-4 text-white d-flex align-items-center gap-3"
        style={{ background: 'linear-gradient(120deg, #1d4ed8 0%, #0c2340 65%, #0284c7 100%)' }}
      >
        <span
          className="fc-avatar flex-shrink-0 border border-white border-opacity-50"
          style={{ width: 62, height: 62, fontSize: '1.25rem' }}
        >
          {initials}
        </span>
        <div className="min-w-0">
          <div className="d-flex align-items-center gap-2 flex-wrap">
            <h3 className="h5 fw-bold mb-0 text-truncate">{name}</h3>
            <span className={`badge rounded-pill ${active ? 'bg-success text-white' : 'bg-secondary text-white'}`}>
              <i className={`bi ${active ? 'bi-check-circle-fill' : 'bi-dash-circle'} me-1`} />
              {active ? 'Active' : 'Inactive'}
            </span>
          </div>
          <div className="small text-white-50 text-truncate mt-0.5">{email}</div>
        </div>
      </div>

      <div className="p-3 p-md-4 d-flex flex-column gap-3">
        <div className="row g-3 small">
          <div className="col-sm-6">
            <div className="border rounded-3 p-3 bg-light h-100">
              <div className="text-muted d-flex align-items-center gap-1.5 mb-1">
                <i className="bi bi-telephone-fill text-primary" />
                <span>Phone</span>
              </div>
              <div className="fw-semibold text-dark">{phone}</div>
            </div>
          </div>
          <div className="col-sm-6">
            <div className="border rounded-3 p-3 bg-light h-100">
              <div className="text-muted d-flex align-items-center gap-1.5 mb-1">
                <i className="bi bi-envelope-fill text-primary" />
                <span>Email</span>
              </div>
              <div className="fw-semibold text-dark text-break">{email}</div>
            </div>
          </div>
        </div>

        <div className="row g-3">
          <div className="col-6">
            <div className="border border-primary-subtle rounded-4 p-3 bg-primary-subtle bg-opacity-40">
              <div className="d-flex justify-content-between align-items-center small text-primary fw-semibold mb-1">
                <span>Total Assigned</span>
                <i className="bi bi-people-fill" />
              </div>
              <div className="h3 fw-bold mb-0 text-primary">{assignedCount}</div>
            </div>
          </div>
          <div className="col-6">
            <div className="border border-success-subtle rounded-4 p-3 bg-success-subtle bg-opacity-40">
              <div className="d-flex justify-content-between align-items-center small text-success fw-semibold mb-1">
                <span>Confirmed</span>
                <i className="bi bi-patch-check-fill" />
              </div>
              <div className="h3 fw-bold mb-0 text-success">{confirmedCount}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}