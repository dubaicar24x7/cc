'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { optimizeMediaUrl } from '@/services/cloudinaryUpload';

const QUICK_ACTIONS = [
  { label: 'Eligibility Checker', icon: 'bi-patch-check-fill', color: 'text-success bg-success-subtle', tab: 'status' },
  { label: 'Scholarship Finder', icon: 'bi-trophy-fill', color: 'text-warning bg-warning-subtle', href: '/colleges' },
  { label: 'University Comparison', icon: 'bi-diagram-3-fill', color: 'text-info bg-info-subtle', href: '/colleges' },
  { label: 'Apply Online', icon: 'bi-send-fill', color: 'text-primary bg-primary-subtle', tab: 'applications' },
  { label: 'Fee Payment', icon: 'bi-credit-card-2-front-fill', color: 'text-indigo bg-primary-subtle', tab: 'payments' },
  { label: 'Chat Support', icon: 'bi-headset', color: 'text-teal bg-info-subtle', tab: 'chat' },
];

function formatINR(fee) {
  if (fee === undefined || fee === null || fee === '') return 'Check Details';
  const num = Number(String(fee).replace(/[^\d.]/g, ''));
  if (!Number.isFinite(num) || num <= 0) return String(fee);
  if (num >= 100000) return `₹${(num / 100000).toFixed(2)} Lakhs`;
  return `₹${num.toLocaleString('en-IN')}`;
}

function getStatusBadge(status = '') {
  const s = String(status).toLowerCase();
  if (/confirm|admit|approv|paid|complete|done/i.test(s)) return 'text-bg-success';
  if (/pend|review|process|active/i.test(s)) return 'text-bg-primary';
  if (/reject|cancel|fail/i.test(s)) return 'text-bg-danger';
  return 'bg-secondary-subtle text-dark';
}

function ProgressAreaChart({ docsPercent = 0, applicationsCount = 0, completedSteps = 1 }) {
  const points = useMemo(() => {
    const base = Math.max(12, Math.min(95, docsPercent || 20));
    const appBoost = Math.min(35, applicationsCount * 12);
    const stepBoost = completedSteps * 10;
    return [
      { label: 'Aug', val: Math.min(96, Math.round(base * 0.45 + 10)) },
      { label: 'Sep', val: Math.min(96, Math.round(base * 0.65 + appBoost * 0.4)) },
      { label: 'Oct', val: Math.min(96, Math.round(base * 0.8 + stepBoost * 0.5)) },
      { label: 'Nov', val: Math.min(98, Math.round(base * 0.92 + appBoost * 0.7)) },
      { label: 'Dec', val: Math.min(100, Math.round(base + appBoost * 0.8 + stepBoost * 0.4)) },
    ];
  }, [docsPercent, applicationsCount, completedSteps]);

  const width = 420;
  const height = 140;
  const padX = 28;
  const padY = 18;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const coords = points.map((p, i) => {
    const x = padX + (i / Math.max(1, points.length - 1)) * innerW;
    const y = padY + innerH - (p.val / 100) * innerH;
    return { ...p, x, y };
  });

  const linePath = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x} ${c.y}`).join(' ');
  const areaPath = `${linePath} L ${coords[coords.length - 1].x} ${padY + innerH} L ${coords[0].x} ${padY + innerH} Z`;

  return (
    <div>
      <svg viewBox={`0 0 ${width} ${height}`} className="w-100" style={{ height: 145 }} role="img" aria-label="Admission Readiness Trend Chart">
        <defs>
          <linearGradient id="ccAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {[0, 25, 50, 75, 100].map((tick) => {
          const y = padY + innerH - (tick / 100) * innerH;
          return (
            <g key={tick}>
              <line
                x1={padX}
                y1={y}
                x2={width - padX}
                y2={y}
                stroke="#e2e8f0"
                strokeDasharray="3 3"
                strokeWidth="1"
              />
              <text x={4} y={y + 3} fontSize="9" fill="#64748b">
                {tick}%
              </text>
            </g>
          );
        })}

        <path d={areaPath} fill="url(#ccAreaGrad)" />
        <path
          d={linePath}
          fill="none"
          stroke="#4f46e5"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {coords.map((c) => (
          <g key={c.label}>
            <circle cx={c.x} cy={c.y} r="4.5" fill="#ffffff" stroke="#4f46e5" strokeWidth="2.5" />
            <text x={c.x} y={height - 2} textAnchor="middle" fontSize="10" fill="#475569" fontWeight="600">
              {c.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

function BreakdownDonutChart({ docsPercent = 0, applicationsCount = 0, collegesCount = 0 }) {
  const metrics = useMemo(() => {
    const appScore = Math.min(100, applicationsCount * 25 + 15);
    const docScore = Math.max(5, Math.min(100, docsPercent));
    const expScore = Math.min(100, Math.max(20, collegesCount * 5));
    const total = appScore + docScore + expScore || 1;
    return [
      { label: 'Applications', value: appScore, display: applicationsCount, color: '#6366f1', pct: Math.round((appScore / total) * 100) },
      { label: 'Documents', value: docScore, display: `${docScore}%`, color: '#14b8a6', pct: Math.round((docScore / total) * 100) },
      { label: 'Colleges Pool', value: expScore, display: collegesCount, color: '#f97316', pct: Math.round((expScore / total) * 100) },
    ];
  }, [docsPercent, applicationsCount, collegesCount]);

  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  let offsetAcc = 0;

  return (
    <div className="d-flex align-items-center gap-3 flex-wrap">
      <svg width="116" height="116" viewBox="0 0 116 116" className="flex-shrink-0" role="img" aria-label="Profile Completion Breakdown">
        <circle cx="58" cy="58" r={radius} fill="none" stroke="#e2e8f0" strokeWidth="12" />
        {metrics.map((m) => {
          const dashLen = (m.pct / 100) * circumference;
          const dashOffset = -offsetAcc;
          offsetAcc += dashLen;
          return (
            <circle
              key={m.label}
              cx="58"
              cy="58"
              r={radius}
              fill="none"
              stroke={m.color}
              strokeWidth="12"
              strokeDasharray={`${dashLen} ${circumference}`}
              strokeDashoffset={dashOffset}
              transform="rotate(-90 58 58)"
            />
          );
        })}
        <text x="58" y="55" textAnchor="middle" fontSize="14" fontWeight="700" fill="#0f172a">
          {docsPercent}%
        </text>
        <text x="58" y="69" textAnchor="middle" fontSize="9" fill="#64748b">
          Docs Ready
        </text>
      </svg>

      <div className="d-flex flex-column gap-2 flex-grow-1 small">
        {metrics.map((m) => (
          <div key={m.label} className="d-flex align-items-center justify-content-between gap-2">
            <span className="d-flex align-items-center gap-2 text-dark fw-medium">
              <span
                className="rounded-circle d-inline-block flex-shrink-0"
                style={{ width: 9, height: 9, backgroundColor: m.color }}
              />
              {m.label}
            </span>
            <span className="fw-bold text-secondary">{m.display}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function StudentOverviewSection({
  profile,
  collegesCount = 0,
  applications = [],
  applicationsCount = 0,
  docsPercent = 0,
  latestStatus = 'Active',
  recommendedColleges = [],
  progressSteps = [],
  upcomingActivities = [],
  alertsEnabled = false,
  savingAlerts = false,
  onToggleAlerts,
  onSelectTab,
}) {
  const [tableFilter, setTableFilter] = useState('ALL');

  const completedStepsCount = useMemo(
    () => progressSteps.filter((s) => s.status === 'done').length,
    [progressSteps]
  );

  const visibleApplications = useMemo(() => {
    if (!Array.isArray(applications) || applications.length === 0) return [];
    if (tableFilter === 'ALL') return applications.slice(0, 5);
    return applications
      .filter((a) => String(a.status || '').toLowerCase().includes(tableFilter.toLowerCase()))
      .slice(0, 5);
  }, [applications, tableFilter]);

  const firstName = profile?.name?.trim()?.split(/\s+/)[0] || 'Student';

  return (
    <div className="d-flex flex-column gap-3 gap-lg-4">
      {/* Hero Banner */}
      <div
        className="ud-hero rounded-4 p-3 p-sm-4 text-white d-flex align-items-center justify-content-between gap-3"
        style={{ boxShadow: '0 16px 34px rgba(37, 99, 235, 0.22)' }}
      >
        <div className="d-flex flex-column gap-2 min-w-0">
          <h1 className="h4 fw-bold mb-0 text-truncate">Welcome, {firstName}!</h1>
          <div className="small text-white-75 text-truncate">{profile?.email}</div>
          <div className="d-flex flex-wrap gap-2 mt-1">
            <Link
              href="/colleges"
              className="btn btn-warning btn-sm fw-semibold rounded-3 px-3 py-2 shadow-sm text-dark"
            >
              Explore Your Options →
            </Link>
            <Link
              href="/counseling"
              className="btn btn-light btn-sm fw-semibold rounded-3 px-3 py-2 shadow-sm"
            >
              Book Counselling
            </Link>
          </div>
        </div>

        {profile?.photoURL && (
          <img
            src={optimizeMediaUrl(profile.photoURL, 160)}
            alt={profile?.name || 'Student'}
            width={84}
            height={84}
            className="rounded-4 object-fit-cover border border-2 border-white border-opacity-75 shadow flex-shrink-0 d-none d-sm-block"
          />
        )}
      </div>

      {/* 4 Glass/Gradient KPI Cards with Soft Shadows */}
      <div className="row g-2 g-sm-3">
        <div className="col-6 col-xl-3">
          <div
            className="ud-kpi ud-kpi-indigo rounded-4 p-3 h-100 d-flex flex-column justify-content-between gap-2"
            style={{ boxShadow: '0 12px 24px rgba(79, 70, 229, 0.24)' }}
          >
            <div className="d-flex align-items-center gap-2">
              <span className="rounded-3 bg-white bg-opacity-20 d-inline-flex align-items-center justify-content-center" style={{ width: 34, height: 34 }}>
                <i className="bi bi-file-earmark-text-fill fs-6"></i>
              </span>
              <span className="small fw-semibold">Applications</span>
            </div>
            <div className="fs-3 fw-bold lh-1">
              {String(applicationsCount).padStart(2, '0')}
            </div>
            <button
              type="button"
              onClick={() => onSelectTab?.('applications')}
              className="btn btn-link p-0 text-white text-decoration-none small text-start fw-medium"
            >
              View Details →
            </button>
          </div>
        </div>

        <div className="col-6 col-xl-3">
          <div
            className="ud-kpi ud-kpi-teal rounded-4 p-3 h-100 d-flex flex-column justify-content-between gap-2"
            style={{ boxShadow: '0 12px 24px rgba(13, 148, 136, 0.24)' }}
          >
            <div className="d-flex align-items-center gap-2">
              <span className="rounded-3 bg-white bg-opacity-20 d-inline-flex align-items-center justify-content-center" style={{ width: 34, height: 34 }}>
                <i className="bi bi-folder-check fs-6"></i>
              </span>
              <span className="small fw-semibold">Documents</span>
            </div>
            <div className="fs-3 fw-bold lh-1">{docsPercent}%</div>
            <div className="progress bg-white bg-opacity-25" style={{ height: 5 }}>
              <div
                className="progress-bar bg-white"
                role="progressbar"
                style={{ width: `${Math.max(0, Math.min(100, docsPercent))}%` }}
                aria-valuenow={docsPercent}
                aria-valuemin="0"
                aria-valuemax="100"
              />
            </div>
          </div>
        </div>

        <div className="col-6 col-xl-3">
          <div
            className="ud-kpi ud-kpi-amber rounded-4 p-3 h-100 d-flex flex-column justify-content-between gap-2"
            style={{ boxShadow: '0 12px 24px rgba(234, 88, 12, 0.24)' }}
          >
            <div className="d-flex align-items-center gap-2">
              <span className="rounded-3 bg-white bg-opacity-20 d-inline-flex align-items-center justify-content-center" style={{ width: 34, height: 34 }}>
                <i className="bi bi-calendar2-check-fill fs-6"></i>
              </span>
              <span className="small fw-semibold">Counselling</span>
            </div>
            <div className="fs-5 fw-bold lh-sm">
              {profile?.counsellingBooked ? 'Booked' : 'Not Booked'}
            </div>
            <Link
              href="/counseling"
              className="text-white text-decoration-none small fw-medium"
            >
              {profile?.counsellingLabel || 'View Schedule →'}
            </Link>
          </div>
        </div>

        <div className="col-6 col-xl-3">
          <div
            className="ud-kpi ud-kpi-rose rounded-4 p-3 h-100 d-flex flex-column justify-content-between gap-2"
            style={{ boxShadow: '0 12px 24px rgba(225, 29, 72, 0.24)' }}
          >
            <div className="d-flex align-items-center gap-2">
              <span className="rounded-3 bg-white bg-opacity-20 d-inline-flex align-items-center justify-content-center" style={{ width: 34, height: 34 }}>
                <i className="bi bi-shield-check fs-6"></i>
              </span>
              <span className="small fw-semibold">Admission Status</span>
            </div>
            <div className="fs-5 fw-bold lh-sm text-truncate">{latestStatus}</div>
            <button
              type="button"
              onClick={() => onSelectTab?.('status')}
              className="btn btn-link p-0 text-white text-decoration-none small text-start fw-medium"
            >
              Track Now →
            </button>
          </div>
        </div>
      </div>

      {/* Main Content + Right Sidebar */}
      <div className="row g-3">
        <div className="col-12 col-xl-8 d-flex flex-column gap-3">
          {/* Live Analytics Charts (Glassmorphism + Shadow) */}
          <div className="row g-3">
            <div className="col-12 col-lg-7">
              <div
                className="ud-glass rounded-4 p-3 p-sm-4 h-100"
                style={{ boxShadow: '0 14px 32px rgba(15, 23, 42, 0.08)' }}
              >
                <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
                  <div>
                    <span className="badge ud-section-pill rounded-pill px-3 py-1 mb-1">
                      <i className="bi bi-graph-up-arrow me-1"></i>Admission Readiness
                    </span>
                    <h2 className="h6 fw-bold mb-0 text-dark">Monthly Progress Trend</h2>
                  </div>
                  <span className="badge bg-primary-subtle text-primary rounded-pill px-2.5 py-1">
                    Live Sync
                  </span>
                </div>
                <ProgressAreaChart
                  docsPercent={docsPercent}
                  applicationsCount={applicationsCount}
                  completedSteps={completedStepsCount}
                />
              </div>
            </div>

            <div className="col-12 col-lg-5">
              <div
                className="ud-glass rounded-4 p-3 p-sm-4 h-100 d-flex flex-column justify-content-between"
                style={{ boxShadow: '0 14px 32px rgba(15, 23, 42, 0.08)' }}
              >
                <div className="mb-2">
                  <span className="badge ud-section-pill rounded-pill px-3 py-1 mb-1">
                    <i className="bi bi-pie-chart-fill me-1"></i>Overview Mix
                  </span>
                  <h2 className="h6 fw-bold mb-0 text-dark">Profile &amp; Quota</h2>
                </div>
                <BreakdownDonutChart
                  docsPercent={docsPercent}
                  applicationsCount={applicationsCount}
                  collegesCount={collegesCount}
                />
              </div>
            </div>
          </div>

          {/* Recommended Universities */}
          <div
            className="ud-glass rounded-4 p-3 p-sm-4"
            style={{ boxShadow: '0 14px 32px rgba(15, 23, 42, 0.08)' }}
          >
            <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
              <span className="badge ud-section-pill rounded-pill px-3 py-2 fs-6 fw-semibold shadow-sm">
                <i className="bi bi-star-fill me-1 text-warning"></i>Recommended for You ({collegesCount})
              </span>
              <Link href="/colleges" className="text-decoration-none small fw-semibold text-primary">
                View All →
              </Link>
            </div>

            {recommendedColleges.length === 0 ? (
              <div className="text-center py-4 text-muted small">
                No matching universities found right now.
              </div>
            ) : (
              <div className="row g-3">
                {recommendedColleges.map((c, idx) => {
                  const tagLabel = idx === 0 ? 'Top Rated' : idx === 1 ? 'Popular' : 'Featured';
                  const tagClass =
                    idx === 0 ? 'text-bg-success' : idx === 1 ? 'text-bg-primary' : 'text-bg-warning text-dark';

                  return (
                    <div key={c.id || idx} className="col-12 col-md-4">
                      <div
                        className="card h-100 border-0 rounded-4 overflow-hidden bg-white"
                        style={{ boxShadow: '0 8px 22px rgba(15, 23, 42, 0.08)' }}
                      >
                        <div className="position-relative" style={{ height: 132 }}>
                          <img
                            src={
                              c.image
                                ? optimizeMediaUrl(c.image, 420)
                                : 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=600&q=75'
                            }
                            alt={c.name || 'University'}
                            className="w-100 h-100 object-fit-cover"
                          />
                          <span className={`badge position-absolute top-0 start-0 m-2 rounded-pill shadow-sm ${tagClass}`}>
                            {tagLabel}
                          </span>
                        </div>

                        <div className="card-body p-3 d-flex flex-column justify-content-between gap-2">
                          <div>
                            <h3 className="h6 fw-bold text-dark mb-1 text-truncate">{c.name}</h3>
                            <div className="small text-muted text-truncate">
                              <i className="bi bi-geo-alt-fill text-danger me-1"></i>
                              {c.location || 'India'}
                            </div>
                            <div className="small fw-semibold text-warning mt-1">
                              <i className="bi bi-star-fill me-1"></i>
                              {c.rating || '4.7'}
                            </div>
                            <div className="small text-secondary mt-1 text-truncate">
                              {c.stream || 'Degree'} • {formatINR(c.fees)}
                            </div>
                          </div>

                          <Link
                            href={c.id ? `/colleges/${c.id}` : '/colleges'}
                            className="btn btn-primary btn-sm rounded-3 w-100 fw-semibold shadow-sm"
                          >
                            View Details →
                          </Link>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Live Applications Table (Glassmorphism + Shadow) */}
          <div
            className="ud-glass rounded-4 p-3 p-sm-4"
            style={{ boxShadow: '0 14px 32px rgba(15, 23, 42, 0.08)' }}
          >
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
              <div>
                <span className="badge ud-section-pill rounded-pill px-3 py-1 mb-1">
                  <i className="bi bi-table me-1"></i>Application Tracker
                </span>
                <h2 className="h6 fw-bold mb-0 text-dark">Recent Applications</h2>
              </div>

              <div className="d-flex align-items-center gap-1.5 flex-wrap">
                {['ALL', 'Pending', 'Confirmed'].map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setTableFilter(f)}
                    className={`btn btn-sm rounded-pill px-2.5 py-1 fw-semibold ${
                      tableFilter === f ? 'btn-primary' : 'btn-light border text-secondary'
                    }`}
                  >
                    {f === 'ALL' ? 'All' : f}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => onSelectTab?.('applications')}
                  className="btn btn-sm btn-link text-decoration-none fw-semibold"
                >
                  Full Table →
                </button>
              </div>
            </div>

            {visibleApplications.length === 0 ? (
              <div className="text-center py-4 bg-white bg-opacity-75 rounded-3 border">
                <div className="small text-muted mb-2">No applications found for this filter.</div>
                <Link href="/colleges" className="btn btn-sm btn-primary rounded-pill px-3 fw-semibold">
                  Browse Universities
                </Link>
              </div>
            ) : (
              <div className="table-responsive rounded-3 bg-white shadow-sm">
                <table className="table table-hover align-middle mb-0 small">
                  <thead className="table-light">
                    <tr>
                      <th className="py-2.5 px-3">University / College</th>
                      <th className="py-2.5 px-3">Course / Stream</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-3 text-end">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleApplications.map((app, i) => (
                      <tr key={app.id || i}>
                        <td className="py-2.5 px-3 fw-semibold text-dark">
                          {app.collegeName || 'University'}
                        </td>
                        <td className="py-2.5 px-3 text-secondary">
                          {app.course || app.stream || 'General'}
                        </td>
                        <td className="py-2.5 px-3">
                          <span className={`badge rounded-pill px-2.5 py-1 ${getStatusBadge(app.status)}`}>
                            {app.status || 'Submitted'}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-end">
                          <button
                            type="button"
                            onClick={() => onSelectTab?.('applications')}
                            className="btn btn-sm btn-outline-primary rounded-pill px-2.5 py-0.5"
                          >
                            Manage
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Quick Action Tiles */}
          <div className="row g-2 g-sm-3">
            {QUICK_ACTIONS.map((qa) => {
              const inner = (
                <div
                  className="ud-glass rounded-4 p-3 h-100 d-flex flex-column align-items-center justify-content-center text-center gap-2"
                  style={{ boxShadow: '0 10px 24px rgba(15, 23, 42, 0.07)' }}
                >
                  <span
                    className={`rounded-3 d-inline-flex align-items-center justify-content-center ${qa.color}`}
                    style={{ width: 42, height: 42 }}
                  >
                    <i className={`bi ${qa.icon} fs-5`}></i>
                  </span>
                  <span className="small fw-semibold text-dark lh-sm">{qa.label}</span>
                </div>
              );

              return (
                <div key={qa.label} className="col-6 col-sm-4 col-md-2">
                  {qa.href ? (
                    <Link href={qa.href} className="text-decoration-none d-block h-100">
                      {inner}
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onSelectTab?.(qa.tab)}
                      className="btn p-0 border-0 w-100 h-100 text-start"
                    >
                      {inner}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Admission Progress & Upcoming Activities */}
        <div className="col-12 col-xl-4 d-flex flex-column gap-3">
          <div
            className="ud-glass rounded-4 p-3 p-sm-4"
            style={{ boxShadow: '0 14px 32px rgba(15, 23, 42, 0.08)' }}
          >
            <div className="mb-3">
              <span className="badge ud-section-pill rounded-pill px-3 py-2 fs-6 fw-semibold shadow-sm">
                Your Admission Progress
              </span>
            </div>

            <div className="d-flex flex-column gap-3">
              {progressSteps.map((step, idx) => {
                const isLast = idx === progressSteps.length - 1;
                const isDone = step.status === 'done';
                const isActive = step.status === 'active';

                return (
                  <div key={step.title} className="position-relative d-flex align-items-start gap-3">
                    {!isLast && <span className="ud-step-line" aria-hidden="true"></span>}
                    <span
                      className={`rounded-circle d-inline-flex align-items-center justify-content-center flex-shrink-0 position-relative z-1 ${
                        isDone
                          ? 'bg-success text-white shadow-sm'
                          : isActive
                            ? 'bg-primary text-white shadow-sm'
                            : 'bg-white border border-2 border-secondary-subtle text-muted'
                      }`}
                      style={{ width: 26, height: 26 }}
                    >
                      {isDone ? (
                        <i className="bi bi-check-lg small"></i>
                      ) : (
                        <span className="rounded-circle bg-current" style={{ width: 7, height: 7 }}></span>
                      )}
                    </span>
                    <div className="lh-sm">
                      <div className="fw-bold small text-dark">{step.title}</div>
                      {step.date && <div className="small text-muted mt-0.5">{step.date}</div>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div
            className="ud-glass rounded-4 p-3 p-sm-4"
            style={{ boxShadow: '0 14px 32px rgba(15, 23, 42, 0.08)' }}
          >
            <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
              <span className="badge ud-section-pill rounded-pill px-3 py-2 fs-6 fw-semibold shadow-sm">
                Upcoming Activities
              </span>
              <button
                type="button"
                onClick={() => onSelectTab?.('applications')}
                className="btn btn-link p-0 text-decoration-none small fw-semibold"
              >
                View All →
              </button>
            </div>

            {upcomingActivities.length === 0 ? (
              <div className="text-muted small py-2">No activities available yet.</div>
            ) : (
              <div className="d-flex flex-column gap-2.5">
                {upcomingActivities.map((act) => (
                  <div
                    key={act.id}
                    className="p-2.5 rounded-3 bg-white shadow-sm d-flex align-items-center justify-content-between gap-2"
                  >
                    <div className="d-flex align-items-center gap-2 min-w-0">
                      <i className={`bi ${act.icon} text-primary fs-5 flex-shrink-0`}></i>
                      <div className="lh-sm min-w-0">
                        <div className="fw-semibold small text-dark text-truncate">{act.title}</div>
                        {act.subtitle && (
                          <div className="text-muted text-truncate" style={{ fontSize: '0.75rem' }}>
                            {act.subtitle}
                          </div>
                        )}
                      </div>
                    </div>
                    <span className={`badge rounded-pill flex-shrink-0 ${act.dueClass}`}>
                      {act.dueLabel}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Notification Banner */}
      <div
        className="ud-glass rounded-4 p-3 p-sm-4 d-flex flex-wrap align-items-center justify-content-between gap-3"
        style={{ boxShadow: '0 14px 32px rgba(15, 23, 42, 0.08)' }}
      >
        <div className="d-flex align-items-center gap-3">
          <span
            className="rounded-circle bg-primary-subtle text-primary d-inline-flex align-items-center justify-content-center flex-shrink-0"
            style={{ width: 44, height: 44 }}
          >
            <i className="bi bi-bell-fill fs-5"></i>
          </span>
          <div>
            <div className="fw-bold text-dark">Stay Updated!</div>
            <div className="small text-muted">
              Get the latest admission updates, deadlines, and notifications.
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleAlerts}
          disabled={savingAlerts}
          className={`btn btn-sm rounded-3 px-3 py-2 fw-semibold shadow-sm ${
            alertsEnabled ? 'btn-success' : 'btn-primary'
          }`}
        >
          {savingAlerts
            ? 'Saving...'
            : alertsEnabled
              ? 'Notifications Enabled ✓'
              : 'Enable Notifications →'}
        </button>
      </div>
    </div>
  );
}