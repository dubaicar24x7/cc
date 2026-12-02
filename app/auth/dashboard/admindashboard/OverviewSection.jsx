'use client';

import { useMemo } from 'react';

export default function OverviewSection({
  colleges,
  leads,
  users,
  onSelectTab,
  onGoCollegesPage,
}) {
  const streams = useMemo(() => {
    if (!colleges.length) {
      return [
        { label: 'Engineering', pct: 35, color: '#2563eb' },
        { label: 'Management', pct: 25, color: '#16a34a' },
        { label: 'Medical', pct: 20, color: '#f97316' },
        { label: 'Others', pct: 20, color: '#8b5cf6' },
      ];
    }
    const map = {};
    colleges.forEach((c) => {
      const k = (c.stream || 'Other').trim();
      map[k] = (map[k] || 0) + 1;
    });
    const palette = ['#2563eb', '#16a34a', '#f97316', '#8b5cf6', '#ec4899'];
    return Object.entries(map).map(([label, n], i) => ({
      label,
      pct: Math.round((n / colleges.length) * 100),
      color: palette[i % palette.length],
    }));
  }, [colleges]);

  const confirmedCount = leads.filter((l) => l.status === 'Confirmed').length;

  return (
    <>
      <div className="row g-3 mb-4">
        <div className="col-6 col-xl-3">
          <div className="cc-kpi cc-kpi-b d-flex align-items-center justify-content-between">
            <div>
              <div className="h4 fw-bold mb-0">{leads.length}</div>
              <div className="small fw-semibold">Total Enquiries</div>
              <small className="text-success fw-semibold">Live Snapshot</small>
            </div>
            <span className="cc-kpi-icon text-primary"><i className="bi bi-chat-dots-fill"></i></span>
          </div>
        </div>
        <div className="col-6 col-xl-3">
          <div className="cc-kpi cc-kpi-g d-flex align-items-center justify-content-between">
            <div>
              <div className="h4 fw-bold mb-0">{colleges.length}</div>
              <div className="small fw-semibold">Colleges</div>
              <small className="text-success fw-semibold">Student Synced</small>
            </div>
            <span className="cc-kpi-icon text-success"><i className="bi bi-bank2"></i></span>
          </div>
        </div>
        <div className="col-6 col-xl-3">
          <div className="cc-kpi cc-kpi-o d-flex align-items-center justify-content-between">
            <div>
              <div className="h4 fw-bold mb-0">{confirmedCount}</div>
              <div className="small fw-semibold">Admissions</div>
              <small className="text-success fw-semibold">Confirmed</small>
            </div>
            <span className="cc-kpi-icon" style={{ color: '#ea580c' }}>
              <i className="bi bi-mortarboard-fill"></i>
            </span>
          </div>
        </div>
        <div className="col-6 col-xl-3">
          <div className="cc-kpi cc-kpi-p d-flex align-items-center justify-content-between">
            <div>
              <div className="h4 fw-bold mb-0">{users.length}</div>
              <div className="small fw-semibold">Students</div>
              <small className="text-primary fw-semibold">Registered</small>
            </div>
            <span className="cc-kpi-icon" style={{ color: '#7c3aed' }}>
              <i className="bi bi-people-fill"></i>
            </span>
          </div>
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-lg-6">
          <div className="cc-card p-3 p-md-4 h-100">
            <h2 className="h6 fw-bold mb-3">Colleges by Stream</h2>
            <div className="vstack gap-3">
              {streams.map((s) => (
                <div key={s.label}>
                  <div className="d-flex justify-content-between small mb-1">
                    <span className="fw-medium">{s.label}</span>
                    <span className="fw-bold">{s.pct}%</span>
                  </div>
                  <div className="progress" style={{ height: '7px' }}>
                    <div
                      className="progress-bar"
                      style={{ width: `${s.pct}%`, backgroundColor: s.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="cc-card p-3 p-md-4 h-100">
            <h2 className="h6 fw-bold mb-3">Admission Pipeline</h2>
            <div className="vstack gap-2 small">
              <div className="d-flex justify-content-between py-2 border-bottom">
                <span>Contact &amp; Counseling Leads</span>
                <span className="fw-bold text-primary">{leads.length}</span>
              </div>
              <div className="d-flex justify-content-between py-2 border-bottom">
                <span>Active Universities / Colleges</span>
                <span className="fw-bold text-success">{colleges.length}</span>
              </div>
              <div className="d-flex justify-content-between py-2 border-bottom">
                <span>Registered Students</span>
                <span className="fw-bold">{users.length}</span>
              </div>
              <div className="d-flex justify-content-between py-2">
                <span>Admissions Confirmed</span>
                <span className="badge text-bg-success">{confirmedCount}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-3">
        <div className="col-sm-6 col-xl-3">
          <button type="button" className="cc-quick" onClick={() => onSelectTab('colleges')}>
            <span className="fw-semibold small"><i className="bi bi-building-add text-primary me-2"></i>Add / Edit College</span>
            <i className="bi bi-chevron-right text-muted"></i>
          </button>
        </div>
        <div className="col-sm-6 col-xl-3">
          <button type="button" className="cc-quick" onClick={() => onSelectTab('leads')}>
            <span className="fw-semibold small"><i className="bi bi-telephone-plus text-success me-2"></i>Contact Enquiries</span>
            <i className="bi bi-chevron-right text-muted"></i>
          </button>
        </div>
        <div className="col-sm-6 col-xl-3">
          <button type="button" className="cc-quick" onClick={() => onSelectTab('followups')}>
            <span className="fw-semibold small"><i className="bi bi-clock-history text-warning me-2"></i>Follow-ups</span>
            <i className="bi bi-chevron-right text-muted"></i>
          </button>
        </div>
        <div className="col-sm-6 col-xl-3">
          <button type="button" className="cc-quick" onClick={onGoCollegesPage}>
            <span className="fw-semibold small"><i className="bi bi-eye text-info me-2"></i>Public Colleges</span>
            <i className="bi bi-chevron-right text-muted"></i>
          </button>
        </div>
      </div>
    </>
  );
}