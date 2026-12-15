'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { getAdmissionSummary } from '@/services/admissionSteps';
import { optimizeMediaUrl } from '@/services/cloudinaryUpload';

const RIGHT_TOOLS = [
  {
    title: 'Scholarship Finder',
    desc: 'Browse colleges & merit options',
    icon: 'bi-trophy-fill',
    gradient: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
    href: '/colleges',
  },
  {
    title: 'University Comparison',
    desc: 'Compare listed institutions & fees',
    icon: 'bi-diagram-3-fill',
    gradient: 'linear-gradient(135deg, #06b6d4 0%, #0284c7 100%)',
    href: '/colleges',
  },
];

const QUICK_ACTIONS = [
  { label: 'Eligibility Checker', icon: 'bi-patch-check-fill', badge: 'bg-success text-white', tab: 'status' },
  { label: 'Scholarship Finder', icon: 'bi-trophy-fill', badge: 'bg-warning text-dark', href: '/colleges' },
  { label: 'University Comparison', icon: 'bi-diagram-3-fill', badge: 'bg-info text-white', href: '/colleges' },
  { label: 'Apply Online', icon: 'bi-send-fill', badge: 'bg-primary text-white', tab: 'applications' },
  { label: 'Fee Payment', icon: 'bi-credit-card-2-front-fill', badge: 'bg-dark text-white', tab: 'payments' },
  { label: 'Chat Support', icon: 'bi-headset', badge: 'bg-success text-white', tab: 'chat' },
];

const formatINR = (fee) => {
  if (fee === undefined || fee === null || fee === '') return 'N/A';
  const num = Number(String(fee).replace(/[^\d.]/g, ''));
  if (!Number.isFinite(num) || num <= 0) return String(fee);
  return num >= 100000 ? `₹${(num / 100000).toFixed(2)} Lakhs` : `₹${num.toLocaleString('en-IN')}`;
};

const statusBadge = (status = '') => {
  const s = String(status).toLowerCase();
  if (/confirm|admit|approv|paid|complete|done/i.test(s)) return 'text-bg-success';
  if (/pend|review|process|active|submit/i.test(s)) return 'text-bg-primary';
  if (/reject|cancel|fail/i.test(s)) return 'text-bg-danger';
  return 'bg-secondary text-white';
};

function SectionPill({ icon, label, className = '' }) {
  return (
    <span className={`badge ud-section-pill rounded-pill px-3 py-1.5 fw-semibold shadow-sm text-white ${className}`}>
      {icon && <i className={`bi ${icon} me-1`}></i>}
      {label}
    </span>
  );
}

function RealMetricsBarChart({ docsPercent = 0, applicationsCount = 0, completedSteps = 0, totalSteps = 4, collegesCount = 0 }) {
  const stepPct = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;
  const rows = [
    { label: 'Documents', val: Math.max(0, Math.min(100, docsPercent)), text: `${docsPercent}%`, color: '#14b8a6' },
    { label: 'Milestones', val: stepPct, text: `${completedSteps}/${totalSteps}`, color: '#6366f1' },
    { label: 'Applications', val: Math.min(100, applicationsCount * 20), text: `${applicationsCount}`, color: '#f97316' },
    { label: 'Universities', val: Math.min(100, collegesCount * 10), text: `${collegesCount}`, color: '#0284c7' },
  ];

  return (
    <div className="d-flex flex-column gap-2.5">
      {rows.map((r) => (
        <div key={r.label}>
          <div className="d-flex justify-content-between small mb-1">
            <span className="fw-semibold text-dark">{r.label}</span>
            <span className="fw-bold text-secondary">{r.text}</span>
          </div>
          <div className="progress bg-light border" style={{ height: 8 }}>
            <div
              className="progress-bar"
              role="progressbar"
              style={{ width: `${r.val}%`, backgroundColor: r.color }}
              aria-valuenow={r.val}
              aria-valuemin="0"
              aria-valuemax="100"
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function BreakdownDonutChart({ docsPercent = 0, applicationsCount = 0, collegesCount = 0 }) {
  const radius = 42;
  const circumference = 2 * Math.PI * radius;

  const segments = useMemo(() => {
    const app = Math.max(0, applicationsCount);
    const doc = Math.max(0, Math.min(100, docsPercent));
    const col = Math.max(0, collegesCount);
    const sum = app + doc + col;
    if (sum === 0) return [];
    const items = [
      { label: 'Applications', count: app, color: '#6366f1' },
      { label: 'Documents (%)', count: doc, color: '#14b8a6' },
      { label: 'Universities', count: col, color: '#f97316' },
    ];
    let offset = 0;
    return items.map((it) => {
      const len = (it.count / sum) * circumference;
      const dashOffset = -offset;
      offset += len;
      return { ...it, len, dashOffset };
    });
  }, [docsPercent, applicationsCount, collegesCount, circumference]);

  return (
    <div className="d-flex align-items-center gap-3 flex-wrap">
      <svg width="112" height="112" viewBox="0 0 112 112" className="flex-shrink-0" role="img" aria-label="Live Data Breakdown">
        <circle cx="56" cy="56" r={radius} fill="none" stroke="#e2e8f0" strokeWidth="12" />
        {segments.map((s) => (
          <circle
            key={s.label}
            cx="56"
            cy="56"
            r={radius}
            fill="none"
            stroke={s.color}
            strokeWidth="12"
            strokeDasharray={`${s.len} ${circumference}`}
            strokeDashoffset={s.dashOffset}
            transform="rotate(-90 56 56)"
          />
        ))}
        <text x="56" y="54" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0f172a">
          {docsPercent}%
        </text>
        <text x="56" y="67" textAnchor="middle" fontSize="8.5" fill="#475569">
          Docs
        </text>
      </svg>

      <div className="d-flex flex-column gap-2 flex-grow-1 small">
        <div className="d-flex justify-content-between align-items-center gap-2">
          <span className="d-flex align-items-center gap-2 text-dark fw-medium">
            <span className="rounded-circle d-inline-block" style={{ width: 9, height: 9, backgroundColor: '#6366f1' }} />
            Applications
          </span>
          <span className="badge rounded-pill bg-dark text-white">{applicationsCount}</span>
        </div>
        <div className="d-flex justify-content-between align-items-center gap-2">
          <span className="d-flex align-items-center gap-2 text-dark fw-medium">
            <span className="rounded-circle d-inline-block" style={{ width: 9, height: 9, backgroundColor: '#14b8a6' }} />
            Documents
          </span>
          <span className="badge rounded-pill bg-dark text-white">{docsPercent}%</span>
        </div>
        <div className="d-flex justify-content-between align-items-center gap-2">
          <span className="d-flex align-items-center gap-2 text-dark fw-medium">
            <span className="rounded-circle d-inline-block" style={{ width: 9, height: 9, backgroundColor: '#f97316' }} />
            Universities
          </span>
          <span className="badge rounded-pill bg-dark text-white">{collegesCount}</span>
        </div>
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

  const { steps, doneCount, total, isFinalized } = useMemo(
    () => getAdmissionSummary(progressSteps),
    [progressSteps]
  );

  const visibleApplications = useMemo(() => {
    if (!Array.isArray(applications) || applications.length === 0) return [];
    const list =
      tableFilter === 'ALL'
        ? applications
        : applications.filter((a) => String(a.status || '').toLowerCase().includes(tableFilter.toLowerCase()));
    return list.slice(0, 5);
  }, [applications, tableFilter]);

  const firstName = profile?.name?.trim()?.split(/\s+/)[0] || 'Student';
  const statusLabel = isFinalized ? 'Admission Finalized' : latestStatus;

  const kpis = [
    {
      cls: 'ud-kpi-indigo',
      icon: 'bi-file-earmark-text-fill',
      iconColor: 'text-primary',
      badge: 'Live',
      badgeColor: 'text-primary',
      title: 'Applications',
      value: String(applicationsCount).padStart(2, '0'),
      footer: (
        <button
          type="button"
          onClick={() => onSelectTab?.('applications')}
          className="btn btn-sm btn-light text-primary fw-semibold rounded-pill px-2.5 py-0.5 align-self-start"
          style={{ fontSize: '0.75rem' }}
        >
          View Details →
        </button>
      ),
    },
    {
      cls: 'ud-kpi-teal',
      icon: 'bi-folder-check',
      iconColor: 'text-success',
      badge: `${docsPercent}%`,
      badgeColor: 'text-dark',
      title: 'Documents',
      value: `${docsPercent}%`,
      footer: (
        <div className="progress bg-white bg-opacity-30" style={{ height: 6 }}>
          <div
            className="progress-bar bg-warning"
            role="progressbar"
            style={{ width: `${Math.max(0, Math.min(100, docsPercent))}%` }}
            aria-valuenow={docsPercent}
            aria-valuemin="0"
            aria-valuemax="100"
          />
        </div>
      ),
    },
    {
      cls: 'ud-kpi-amber',
      icon: 'bi-calendar2-check-fill',
      iconColor: 'text-warning',
      badge: profile?.counsellingBooked ? 'Booked' : 'Open',
      badgeColor: 'text-dark',
      title: 'Counselling',
      value: profile?.counsellingBooked ? 'Booked' : 'Not Booked',
      footer: (
        <Link
          href="/counseling"
          className="btn btn-sm btn-light text-dark fw-semibold rounded-pill px-2.5 py-0.5 align-self-start text-decoration-none"
          style={{ fontSize: '0.75rem' }}
        >
          {profile?.counsellingLabel || 'View Schedule →'}
        </Link>
      ),
    },
    {
      cls: 'ud-kpi-rose',
      icon: 'bi-shield-check',
      iconColor: 'text-danger',
      badge: isFinalized ? 'Finalized' : 'Status',
      badgeColor: isFinalized ? 'text-success' : 'text-danger',
      title: 'Admission Status',
      value: statusLabel,
      footer: (
        <button
          type="button"
          onClick={() => onSelectTab?.('status')}
          className="btn btn-sm btn-light text-danger fw-semibold rounded-pill px-2.5 py-0.5 align-self-start"
          style={{ fontSize: '0.75rem' }}
        >
          Track Now →
        </button>
      ),
    },
  ];

  return (
    <div className="d-flex flex-column gap-3 gap-lg-4">
      <div className="ud-hero rounded-4 p-3 p-sm-4 text-white d-flex align-items-center justify-content-between gap-3">
        <div className="d-flex flex-column gap-2 min-w-0">
          <h1 className="h4 fw-bold mb-0 text-truncate">Welcome, {firstName}!</h1>
          <div className="small text-white fw-medium text-truncate">{profile?.email}</div>
          <div className="d-flex flex-wrap gap-2 mt-1">
            <Link href="/colleges" className="btn btn-warning btn-sm fw-semibold rounded-3 px-3 py-2 shadow-sm text-dark">
              Explore Your Options →
            </Link>
            <Link href="/counseling" className="btn btn-light btn-sm fw-semibold rounded-3 px-3 py-2 shadow-sm text-dark">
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
            className="rounded-4 object-fit-cover border border-2 border-white shadow flex-shrink-0 d-none d-sm-block"
          />
        )}
      </div>

      <div className="row g-2 g-sm-3">
        {kpis.map((k) => (
          <div key={k.title} className="col-6 col-xl-3">
            <div className={`ud-kpi ${k.cls} rounded-4 p-3 h-100 d-flex flex-column justify-content-between gap-2`}>
              <div className="d-flex align-items-center justify-content-between gap-2">
                <span className="d-flex align-items-center gap-2 min-w-0">
                  <span
                    className={`rounded-3 bg-white ${k.iconColor} d-inline-flex align-items-center justify-content-center shadow-sm flex-shrink-0`}
                    style={{ width: 32, height: 32 }}
                  >
                    <i className={`bi ${k.icon} fs-6`}></i>
                  </span>
                  <span className="small fw-bold text-white text-truncate">{k.title}</span>
                </span>
                <span className={`badge rounded-pill bg-white ${k.badgeColor} fw-bold flex-shrink-0`}>{k.badge}</span>
              </div>
              <div className="fs-4 fw-bold lh-sm text-white text-truncate">{k.value}</div>
              {k.footer}
            </div>
          </div>
        ))}
      </div>

      <div className="row g-3">
        <div className="col-12 col-xl-8 d-flex flex-column gap-3">
          <div className="row g-3">
            <div className="col-12 col-lg-7">
              <div className="ud-glass rounded-4 p-3 p-sm-4 h-100">
                <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
                  <div>
                    <SectionPill icon="bi-bar-chart-fill" label="Live Progress" />
                    <h2 className="h6 fw-bold mb-0 mt-1 text-dark">Account &amp; Application Metrics</h2>
                  </div>
                  <span className="badge bg-primary text-white rounded-pill px-2.5 py-1">DB Live</span>
                </div>
                <RealMetricsBarChart
                  docsPercent={docsPercent}
                  applicationsCount={applicationsCount}
                  completedSteps={doneCount}
                  totalSteps={total}
                  collegesCount={collegesCount}
                />
              </div>
            </div>

            <div className="col-12 col-lg-5">
              <div className="ud-glass rounded-4 p-3 p-sm-4 h-100 d-flex flex-column justify-content-between">
                <div className="mb-2">
                  <SectionPill icon="bi-pie-chart-fill" label="Summary" />
                  <h2 className="h6 fw-bold mb-0 mt-1 text-dark">Live Counts</h2>
                </div>
                <BreakdownDonutChart
                  docsPercent={docsPercent}
                  applicationsCount={applicationsCount}
                  collegesCount={collegesCount}
                />
              </div>
            </div>
          </div>

          <div className="ud-glass rounded-4 p-3 p-sm-4">
            <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
              <SectionPill icon="bi-star-fill" label={`Universities (${collegesCount})`} className="fs-6" />
              <Link href="/colleges" className="text-decoration-none small fw-semibold text-primary">
                View All →
              </Link>
            </div>

            {recommendedColleges.length === 0 ? (
              <div className="text-center py-4 text-muted small">No universities available.</div>
            ) : (
              <div className="row g-3">
                {recommendedColleges.map((c, idx) => (
                  <div key={c.id || idx} className="col-12 col-md-4">
                    <div className="card h-100 border-0 rounded-4 overflow-hidden bg-white shadow-sm">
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
                        {c.stream && (
                          <span className="badge text-bg-primary position-absolute top-0 start-0 m-2 rounded-pill shadow-sm">
                            {c.stream}
                          </span>
                        )}
                      </div>

                      <div className="card-body p-3 d-flex flex-column justify-content-between gap-2">
                        <div>
                          <h3 className="h6 fw-bold text-dark mb-1 text-truncate">{c.name}</h3>
                          {c.location && (
                            <div className="small text-muted text-truncate">
                              <i className="bi bi-geo-alt-fill text-danger me-1"></i>
                              {c.location}
                            </div>
                          )}
                          {c.rating && (
                            <div className="small fw-semibold text-warning mt-1">
                              <i className="bi bi-star-fill me-1"></i>
                              {c.rating}
                            </div>
                          )}
                          {c.fees !== undefined && c.fees !== null && c.fees !== '' && (
                            <div className="small text-secondary mt-1 text-truncate">{formatINR(c.fees)}</div>
                          )}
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
                ))}
              </div>
            )}
          </div>

          <div className="ud-glass rounded-4 p-3 p-sm-4">
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
              <div>
                <SectionPill icon="bi-table" label="Applications" />
                <h2 className="h6 fw-bold mb-0 mt-1 text-dark">Your Applications</h2>
              </div>

              <div className="d-flex align-items-center gap-1 flex-wrap">
                {['ALL', 'Pending', 'Confirmed'].map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setTableFilter(f)}
                    className={`btn btn-sm rounded-pill px-2.5 py-1 fw-semibold ${
                      tableFilter === f ? 'btn-primary text-white' : 'btn-light border text-dark'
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
              <div className="text-center py-4 bg-white rounded-4 border shadow-2xs">
                <div className="small text-muted mb-2">No applications found.</div>
                <Link href="/colleges" className="btn btn-sm btn-primary rounded-pill px-3 fw-semibold">
                  Browse Universities
                </Link>
              </div>
            ) : (
              <div className="table-responsive rounded-3 bg-white shadow-sm">
                <table className="table table-hover align-middle mb-0 small">
                  <thead className="table-light">
                    <tr>
                      <th className="py-2 px-3">University / College</th>
                      <th className="py-2 px-3">Course / Stream</th>
                      <th className="py-2 px-3">Status</th>
                      <th className="py-2 px-3 text-end">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleApplications.map((app, i) => (
                      <tr key={app.id || i}>
                        <td className="py-2 px-3 fw-semibold text-dark">{app.collegeName || 'University'}</td>
                        <td className="py-2 px-3 text-secondary">{app.course || app.stream || '-'}</td>
                        <td className="py-2 px-3">
                          <span className={`badge rounded-pill px-2.5 py-1 ${statusBadge(app.status)}`}>
                            {app.status || 'Submitted'}
                          </span>
                        </td>
                        <td className="py-2 px-3 text-end">
                          <button
                            type="button"
                            onClick={() => onSelectTab?.('applications')}
                            className="btn btn-sm btn-outline-primary rounded-pill px-2.5 py-1"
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

          <div className="row g-2 g-sm-3">
            {QUICK_ACTIONS.map((qa) => {
              const card = (
                <div className="ud-glass rounded-4 p-3 h-100 d-flex flex-column align-items-center justify-content-center text-center gap-2">
                  <span
                    className={`rounded-3 d-inline-flex align-items-center justify-content-center shadow-sm ${qa.badge}`}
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
                      {card}
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onSelectTab?.(qa.tab)}
                      className="btn p-0 border-0 w-100 h-100 text-start"
                    >
                      {card}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="col-12 col-xl-4 d-flex flex-column gap-3">
          {RIGHT_TOOLS.map((tool) => (
            <Link
              key={tool.title}
              href={tool.href}
              className="text-decoration-none rounded-4 p-3 p-sm-4 text-white shadow"
              style={{ background: tool.gradient }}
            >
              <div className="d-flex align-items-center justify-content-between gap-3">
                <div className="min-w-0">
                  <div className="fw-bold fs-6 lh-sm text-white">{tool.title}</div>
                  <div className="small text-white mt-1" style={{ opacity: 0.92 }}>
                    {tool.desc}
                  </div>
                </div>
                <span
                  className="rounded-3 bg-white text-dark d-inline-flex align-items-center justify-content-center shadow-sm flex-shrink-0"
                  style={{ width: 42, height: 42 }}
                >
                  <i className={`bi ${tool.icon} fs-5`}></i>
                </span>
              </div>
            </Link>
          ))}

          <div
            className="rounded-4 p-3 p-sm-4 text-white shadow"
            style={{ background: 'linear-gradient(160deg, #1e293b 0%, #0f172a 100%)' }}
          >
            <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
              <span className="badge rounded-pill bg-primary text-white px-3 py-1.5 fs-6 fw-semibold shadow-sm">
                Your Admission Progress
              </span>
              <span className={`badge rounded-pill ${isFinalized ? 'bg-success text-white' : 'bg-light text-dark'} fw-bold`}>
                {doneCount}/{total}
              </span>
            </div>

            <div className="d-flex flex-column gap-3">
              {steps.map((step, idx) => {
                const isLast = idx === steps.length - 1;
                const isDone = step.status === 'done';
                const isActive = step.status === 'active';

                return (
                  <div key={step.key || step.title} className="position-relative d-flex align-items-start gap-3">
                    {!isLast && (
                      <span
                        className="position-absolute bg-secondary"
                        style={{ left: 12, top: 26, bottom: -14, width: 2, opacity: 0.5 }}
                        aria-hidden="true"
                      />
                    )}
                    <span
                      className={`rounded-circle d-inline-flex align-items-center justify-content-center flex-shrink-0 position-relative z-1 ${
                        isDone
                          ? 'bg-success text-white shadow-sm'
                          : isActive
                            ? 'bg-warning text-dark shadow-sm'
                            : 'bg-white text-dark'
                      }`}
                      style={{ width: 26, height: 26 }}
                    >
                      {isDone ? (
                        <i className="bi bi-check-lg small"></i>
                      ) : (
                        <span className="rounded-circle bg-dark" style={{ width: 7, height: 7 }} />
                      )}
                    </span>
                    <div className="lh-sm">
                      <div className="fw-bold small text-white">{step.title}</div>
                      {step.date && (
                        <span className="badge rounded-pill bg-white text-dark mt-1" style={{ fontSize: '0.72rem' }}>
                          {step.date}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div
            className="rounded-4 p-3 p-sm-4 text-white shadow"
            style={{ background: 'linear-gradient(155deg, #312e81 0%, #1d4ed8 100%)' }}
          >
            <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
              <span className="badge rounded-pill bg-warning text-dark px-3 py-1.5 fs-6 fw-semibold shadow-sm">
                Upcoming Activities
              </span>
              <button
                type="button"
                onClick={() => onSelectTab?.('applications')}
                className="btn btn-sm btn-light text-dark rounded-pill px-2.5 py-0.5 fw-semibold"
                style={{ fontSize: '0.75rem' }}
              >
                View All →
              </button>
            </div>

            {upcomingActivities.length === 0 ? (
              <div className="p-3 rounded-3 bg-white text-dark small fw-medium">No activities available.</div>
            ) : (
              <div className="d-flex flex-column gap-2">
                {upcomingActivities.map((act) => (
                  <div
                    key={act.id}
                    className="p-2.5 rounded-3 bg-white text-dark shadow-sm d-flex align-items-center justify-content-between gap-2"
                  >
                    <div className="d-flex align-items-center gap-2 min-w-0">
                      <i className={`bi ${act.icon} text-primary fs-5 flex-shrink-0`} />
                      <div className="lh-sm min-w-0">
                        <div className="fw-semibold small text-dark text-truncate">{act.title}</div>
                        {act.subtitle && (
                          <div className="text-muted text-truncate" style={{ fontSize: '0.75rem' }}>
                            {act.subtitle}
                          </div>
                        )}
                      </div>
                    </div>
                    <span className={`badge rounded-pill flex-shrink-0 ${act.dueClass}`}>{act.dueLabel}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="ud-glass rounded-4 p-3 p-sm-4 d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div className="d-flex align-items-center gap-3">
          <span
            className="rounded-circle bg-primary text-white d-inline-flex align-items-center justify-content-center flex-shrink-0 shadow-sm"
            style={{ width: 44, height: 44 }}
          >
            <i className="bi bi-bell-fill fs-5" />
          </span>
          <div>
            <div className="fw-bold text-dark">Stay Updated!</div>
            <div className="small text-secondary">Admission updates &amp; notifications.</div>
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleAlerts}
          disabled={savingAlerts}
          className={`btn btn-sm rounded-3 px-3 py-2 fw-semibold shadow-sm ${
            alertsEnabled ? 'btn-success text-white' : 'btn-primary text-white'
          }`}
        >
          {savingAlerts ? 'Saving...' : alertsEnabled ? 'Notifications Enabled ✓' : 'Enable Notifications →'}
        </button>
      </div>
    </div>
  );
}