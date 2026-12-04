'use client';

import { useMemo, useState } from 'react';

const STREAM_PALETTE = [
  '#2563eb', // Blue
  '#10b981', // Green
  '#ef4444', // Red
  '#f59e0b', // Amber
  '#8b5cf6', // Violet
  '#06b6d4', // Cyan
];

function parseItemDate(item) {
  const raw =
    item?.createdAt ||
    item?.updatedAt ||
    item?.followupDate ||
    item?.date ||
    null;
  if (!raw) return null;
  const d = new Date(raw);
  return Number.isNaN(d.getTime()) ? null : d;
}

function formatShortDate(item) {
  const d = parseItemDate(item);
  if (!d) return item?.followupDate || 'Recent';
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function buildMonthlySeries(leads = [], confirmedLeads = [], monthsCount = 6) {
  const now = new Date();
  const buckets = [];

  for (let i = monthsCount - 1; i >= 0; i -= 1) {
    const dt = new Date(now.getFullYear(), now.getMonth() - i, 1);
    buckets.push({
      key: `${dt.getFullYear()}-${dt.getMonth()}`,
      label: dt.toLocaleDateString('en-IN', { month: 'short' }),
      enquiries: 0,
      admissions: 0,
    });
  }

  const map = new Map(buckets.map((b) => [b.key, b]));

  for (const lead of leads) {
    const d = parseItemDate(lead);
    if (!d) continue;
    const b = map.get(`${d.getFullYear()}-${d.getMonth()}`);
    if (b) b.enquiries += 1;
  }

  for (const lead of confirmedLeads) {
    const d = parseItemDate(lead);
    if (!d) continue;
    const b = map.get(`${d.getFullYear()}-${d.getMonth()}`);
    if (b) b.admissions += 1;
  }

  return buckets;
}

export default function OverviewSection({
  colleges = [],
  exams = [],
  leads = [],
  users = [],
  onSelectTab,
  onGoCollegesPage,
}) {
  const [rangeMonths, setRangeMonths] = useState(6);

  const confirmedLeads = useMemo(
    () =>
      leads.filter((l) =>
        /confirm|admit|enrolled|done/i.test(String(l.status || ''))
      ),
    [leads]
  );

  const counselingLeads = useMemo(
    () =>
      leads.filter((l) =>
        /counsel|call|process|pending|follow/i.test(String(l.status || ''))
      ),
    [leads]
  );

  const studentUsers = useMemo(
    () => users.filter((u) => (u.role || 'user') !== 'admin'),
    [users]
  );

  const totalCourses = useMemo(() => {
    return colleges.reduce((sum, c) => {
      if (Array.isArray(c.courses)) return sum + c.courses.length;
      if (typeof c.courses === 'string' && c.courses.trim()) {
        return sum + c.courses.split(',').filter(Boolean).length;
      }
      return sum + (c.degree ? 1 : 0);
    }, 0);
  }, [colleges]);

  const streamStats = useMemo(() => {
    const counts = new Map();
    for (const col of colleges) {
      const stream =
        String(col.stream || col.streamKey || 'General').trim() || 'General';
      counts.set(stream, (counts.get(stream) || 0) + 1);
    }
    const total = colleges.length || 1;
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([name, count], idx) => ({
        name,
        count,
        pct: Math.round((count / total) * 100),
        color: STREAM_PALETTE[idx % STREAM_PALETTE.length],
      }));
  }, [colleges]);

  const trendSeries = useMemo(
    () => buildMonthlySeries(leads, confirmedLeads, rangeMonths),
    [leads, confirmedLeads, rangeMonths]
  );

  const yMax = useMemo(() => {
    const rawMax = Math.max(
      0,
      ...trendSeries.map((d) => Math.max(d.enquiries, d.admissions))
    );
    if (rawMax <= 4) return 4;
    return Math.ceil(rawMax / 4) * 4;
  }, [trendSeries]);

  const yTicks = useMemo(() => [yMax, Math.round(yMax * 0.5), 0], [yMax]);

  const chartGeom = useMemo(() => {
    const w = 440;
    const h = 165;
    const padL = 30;
    const padR = 14;
    const padT = 14;
    const padB = 26;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    const n = trendSeries.length || 1;

    const toPts = (key) =>
      trendSeries.map((item, idx) => {
        const x = n === 1 ? padL + plotW / 2 : padL + (idx / (n - 1)) * plotW;
        const y = padT + plotH - (item[key] / yMax) * plotH;
        return { x, y, val: item[key], label: item.label };
      });

    const enqPts = toPts('enquiries');
    const admPts = toPts('admissions');

    const linePath = (pts) =>
      pts
        .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
        .join(' ');

    const areaPath = (pts) => {
      if (!pts.length) return '';
      const baseY = padT + plotH;
      return `${linePath(pts)} L ${pts[pts.length - 1].x.toFixed(1)} ${baseY} L ${pts[0].x.toFixed(1)} ${baseY} Z`;
    };

    return {
      w,
      h,
      padL,
      padT,
      plotW,
      plotH,
      enqPts,
      admPts,
      enqLine: linePath(enqPts),
      enqArea: areaPath(enqPts),
      admLine: linePath(admPts),
      admArea: areaPath(admPts),
    };
  }, [trendSeries, yMax]);

  const donut = useMemo(() => {
    const r = 46;
    const circ = 2 * Math.PI * r;
    const total = streamStats.reduce((s, item) => s + item.count, 0);
    let offset = 0;

    const segments = streamStats.map((item) => {
      const frac = total > 0 ? item.count / total : 0;
      const dash = frac * circ;
      const seg = {
        ...item,
        dashArray: `${dash.toFixed(1)} ${circ.toFixed(1)}`,
        dashOffset: (-offset).toFixed(1),
      };
      offset += dash;
      return seg;
    });

    return { r, circ, total, segments };
  }, [streamStats]);

  const kpiCards = [
    {
      value: leads.length,
      title: 'Total Enquiries',
      sub: 'Live DB Snapshot',
      subColor: '#1d4ed8',
      icon: 'bi-people-fill',
      iconColor: '#ffffff',
      iconGrad: 'linear-gradient(135deg, #2563eb, #06b6d4)',
      cardGrad:
        'linear-gradient(140deg, rgba(219, 234, 254, 0.82) 0%, rgba(255, 255, 255, 0.52) 100%)',
    },
    {
      value: colleges.length,
      title: 'Active Colleges',
      sub: `${totalCourses} Courses Listed`,
      subColor: '#047857',
      icon: 'bi-bank2',
      iconColor: '#ffffff',
      iconGrad: 'linear-gradient(135deg, #10b981, #059669)',
      cardGrad:
        'linear-gradient(140deg, rgba(209, 250, 229, 0.82) 0%, rgba(255, 255, 255, 0.52) 100%)',
    },
    {
      value: confirmedLeads.length,
      title: 'Admissions Confirmed',
      sub: `${exams.length} Exams Active`,
      subColor: '#dc2626',
      icon: 'bi-mortarboard-fill',
      iconColor: '#ffffff',
      iconGrad: 'linear-gradient(135deg, #ef4444, #f97316)',
      cardGrad:
        'linear-gradient(140deg, rgba(254, 226, 226, 0.82) 0%, rgba(255, 255, 255, 0.52) 100%)',
    },
    {
      value: studentUsers.length,
      title: 'Registered Students',
      sub: `${counselingLeads.length} In Counseling`,
      subColor: '#6d28d9',
      icon: 'bi-person-check-fill',
      iconColor: '#ffffff',
      iconGrad: 'linear-gradient(135deg, #8b5cf6, #ec4899)',
      cardGrad:
        'linear-gradient(140deg, rgba(237, 233, 254, 0.82) 0%, rgba(255, 255, 255, 0.52) 100%)',
    },
  ];

  const pipelineRows = [
    { label: 'Total Enquiries', value: leads.length, color: '#2563eb', pill: false },
    { label: 'In Counseling / Follow-up', value: counselingLeads.length, color: '#06b6d4', pill: false },
    { label: 'Active Universities / Colleges', value: colleges.length, color: '#10b981', pill: false },
    { label: 'Published Entrance Exams', value: exams.length, color: '#ef4444', pill: false },
    { label: 'Registered Students', value: studentUsers.length, color: '#8b5cf6', pill: false },
    { label: 'Admissions Confirmed', value: confirmedLeads.length, color: '#16a34a', pill: true },
  ];

  const recentLeads = useMemo(() => leads.slice(0, 5), [leads]);
  const upcomingFollowups = useMemo(
    () => leads.filter((l) => l.followupDate || l.nextFollowup || l.notes).slice(0, 4),
    [leads]
  );

  return (
    <div
      className="d-flex flex-column gap-3 position-relative"
      style={{
        background:
          'linear-gradient(135deg, rgba(219, 234, 254, 0.58) 0%, rgba(252, 231, 243, 0.48) 52%, rgba(209, 250, 229, 0.58) 100%)',
        backdropFilter: 'blur(18px) saturate(160%)',
        WebkitBackdropFilter: 'blur(18px) saturate(160%)',
        border: '1px solid rgba(255, 255, 255, 0.94)',
        borderRadius: '24px',
        padding: '16px',
        overflow: 'hidden',
        boxShadow:
          '0 16px 40px rgba(15, 23, 42, 0.07), inset 0 1px 0 rgba(255, 255, 255, 0.98)',
      }}
    >
      {/* Water Caustic / Ripple Glows */}
      <div
        style={{
          position: 'absolute',
          top: '-65px',
          right: '-45px',
          width: '270px',
          height: '270px',
          background: 'radial-gradient(circle, rgba(56, 189, 248, 0.34) 0%, transparent 72%)',
          borderRadius: '50%',
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: '-75px',
          left: '12%',
          width: '320px',
          height: '320px',
          background: 'radial-gradient(circle, rgba(52, 211, 153, 0.28) 0%, transparent 72%)',
          borderRadius: '50%',
          pointerEvents: 'none',
        }}
      />

      {/* Top 4 Ultra-Glass KPI Cards */}
      <div className="row g-3 position-relative" style={{ zIndex: 1 }}>
        {kpiCards.map((card) => (
          <div key={card.title} className="col-6 col-xl-3">
            <div
              className="p-3 h-100 d-flex justify-content-between align-items-center"
              style={{
                background: card.cardGrad,
                backdropFilter: 'blur(14px) saturate(155%)',
                WebkitBackdropFilter: 'blur(14px) saturate(155%)',
                border: '1px solid rgba(255, 255, 255, 0.95)',
                borderRadius: '18px',
                boxShadow:
                  '0 10px 24px rgba(15, 23, 42, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.98)',
              }}
            >
              <div className="min-w-0">
                <div className="h4 fw-bold mb-0 text-dark">{card.value}</div>
                <div className="small fw-semibold text-dark text-truncate">{card.title}</div>
                <div
                  className="fw-semibold mt-1 text-truncate"
                  style={{ fontSize: '0.73rem', color: card.subColor }}
                >
                  {card.sub}
                </div>
              </div>
              <span
                className="d-inline-flex align-items-center justify-content-center rounded-3 flex-shrink-0 ms-2"
                style={{
                  width: 42,
                  height: 42,
                  color: card.iconColor,
                  background: card.iconGrad,
                  boxShadow: '0 8px 16px rgba(15, 23, 42, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.45)',
                }}
              >
                <i className={`bi ${card.icon} fs-6`}></i>
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Middle Row: Trend Chart + Donut Chart + Admission Pipeline */}
      <div className="row g-3 position-relative" style={{ zIndex: 1 }}>
        <div className="col-lg-5">
          <div className="cc-card p-3 p-md-4 h-100 d-flex flex-column">
            <div className="d-flex justify-content-between align-items-center gap-2 mb-2">
              <h2 className="h6 fw-bold mb-0">Enquiries &amp; Admissions Trend</h2>
              <select
                className="form-select form-select-sm w-auto"
                style={{
                  background: 'rgba(255, 255, 255, 0.82)',
                  borderColor: 'rgba(255, 255, 255, 0.95)',
                }}
                value={rangeMonths}
                onChange={(e) => setRangeMonths(Number(e.target.value))}
                aria-label="Trend period"
              >
                <option value={3}>Last 3 Months</option>
                <option value={6}>Last 6 Months</option>
                <option value={12}>Last 12 Months</option>
              </select>
            </div>

            <div className="d-flex gap-3 small mb-2">
              <span className="d-inline-flex align-items-center gap-1 fw-semibold text-primary">
                <span className="rounded-circle d-inline-block" style={{ width: 8, height: 8, background: '#2563eb' }} />
                Enquiries
              </span>
              <span className="d-inline-flex align-items-center gap-1 fw-semibold text-success">
                <span className="rounded-circle d-inline-block" style={{ width: 8, height: 8, background: '#10b981' }} />
                Admissions
              </span>
            </div>

            <div className="mt-auto">
              <svg viewBox={`0 0 ${chartGeom.w} ${chartGeom.h}`} className="w-100" style={{ height: 180, overflow: 'visible' }}>
                <defs>
                  <linearGradient id="ccEnqFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2563eb" stopOpacity="0.34" />
                    <stop offset="100%" stopColor="#2563eb" stopOpacity="0.02" />
                  </linearGradient>
                  <linearGradient id="ccAdmFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity="0.34" />
                    <stop offset="100%" stopColor="#10b981" stopOpacity="0.02" />
                  </linearGradient>
                </defs>

                {yTicks.map((val, idx) => {
                  const frac = idx / (yTicks.length - 1);
                  const y = chartGeom.padT + chartGeom.plotH * frac;
                  return (
                    <g key={val}>
                      <line x1={chartGeom.padL} y1={y} x2={chartGeom.w - 14} y2={y} stroke="rgba(148, 163, 184, 0.45)" strokeDasharray="3 3" />
                      <text x={chartGeom.padL - 6} y={y + 4} textAnchor="end" fontSize="10" fill="#475569">
                        {val}
                      </text>
                    </g>
                  );
                })}

                {trendSeries.length > 0 && (
                  <>
                    <path d={chartGeom.enqArea} fill="url(#ccEnqFill)" />
                    <path d={chartGeom.enqLine} fill="none" stroke="#2563eb" strokeWidth="2.5" strokeLinecap="round" />
                    <path d={chartGeom.admArea} fill="url(#ccAdmFill)" />
                    <path d={chartGeom.admLine} fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" />
                  </>
                )}

                {chartGeom.enqPts.map((pt, i) => (
                  <g key={pt.label}>
                    <circle cx={pt.x} cy={pt.y} r="3.5" fill="#2563eb" />
                    <circle cx={chartGeom.admPts[i].x} cy={chartGeom.admPts[i].y} r="3.5" fill="#10b981" />
                    <text x={pt.x} y={chartGeom.h - 6} textAnchor="middle" fontSize="10" fill="#475569">
                      {pt.label}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="cc-card p-3 p-md-4 h-100 d-flex flex-column">
            <h2 className="h6 fw-bold mb-3">Colleges by Stream</h2>

            {donut.total === 0 ? (
              <div className="my-auto text-center text-muted small py-4">No colleges in database yet.</div>
            ) : (
              <div className="d-flex align-items-center justify-content-between gap-3 my-auto">
                <div className="position-relative flex-shrink-0" style={{ width: 122, height: 122 }}>
                  <svg viewBox="0 0 120 120" className="w-100 h-100">
                    <circle cx="60" cy="60" r={donut.r} fill="none" stroke="rgba(255, 255, 255, 0.72)" strokeWidth="14" />
                    <g transform="rotate(-90 60 60)">
                      {donut.segments.map((seg) => (
                        <circle
                          key={seg.name}
                          cx="60"
                          cy="60"
                          r={donut.r}
                          fill="none"
                          stroke={seg.color}
                          strokeWidth="14"
                          strokeDasharray={seg.dashArray}
                          strokeDashoffset={seg.dashOffset}
                        />
                      ))}
                    </g>
                  </svg>
                  <div className="position-absolute top-50 start-50 translate-middle text-center lh-1">
                    <div className="fw-bold small text-dark">{donut.total}</div>
                    <div style={{ fontSize: '0.65rem', color: '#475569' }}>Colleges</div>
                  </div>
                </div>

                <div className="flex-grow-1 d-flex flex-column gap-1.5 small">
                  {streamStats.map((st) => (
                    <div key={st.name} className="d-flex justify-content-between align-items-center gap-2">
                      <span className="d-inline-flex align-items-center gap-1.5 text-truncate">
                        <span className="rounded-circle flex-shrink-0" style={{ width: 8, height: 8, background: st.color }} />
                        <span className="text-truncate fw-medium">{st.name}</span>
                      </span>
                      <span className="fw-semibold text-dark">{st.pct}%</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="col-lg-3">
          <div className="cc-card p-3 p-md-4 h-100 d-flex flex-column">
            <h2 className="h6 fw-bold mb-3">Admission Pipeline</h2>

            <div className="d-flex flex-column justify-content-between flex-grow-1 gap-2 small">
              {pipelineRows.map((row) => (
                <div
                  key={row.label}
                  className="d-flex justify-content-between align-items-center gap-2 py-1"
                  style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.75)' }}
                >
                  <span className="d-inline-flex align-items-center gap-2 text-secondary">
                    <span className="rounded-1 flex-shrink-0" style={{ width: 8, height: 8, background: row.color }} />
                    <span className="text-truncate fw-medium">{row.label}</span>
                  </span>
                  {row.pill ? (
                    <span className="badge rounded-pill text-bg-success px-2">{row.value}</span>
                  ) : (
                    <span className="fw-bold" style={{ color: row.color }}>
                      {row.value}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Lower Row: Recent Enquiries + Upcoming Follow-ups */}
      <div className="row g-3 position-relative" style={{ zIndex: 1 }}>
        <div className="col-lg-7">
          <div className="cc-card p-3 p-md-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h2 className="h6 fw-bold mb-0">Recent Enquiries &amp; Applications</h2>
              <button
                type="button"
                className="btn btn-link btn-sm text-decoration-none p-0 fw-semibold text-primary"
                onClick={() => onSelectTab?.('leads')}
              >
                View All <i className="bi bi-arrow-right ms-1"></i>
              </button>
            </div>

            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0 small">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Student</th>
                    <th>Course / Stream</th>
                    <th>College</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recentLeads.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center py-4 text-muted">
                        No enquiries in database yet.
                      </td>
                    </tr>
                  ) : (
                    recentLeads.map((lead, idx) => (
                      <tr key={lead.id || idx}>
                        <td className="text-muted">{idx + 1}</td>
                        <td className="fw-semibold">{lead.studentName || lead.name || 'Student'}</td>
                        <td>{lead.course || lead.stream || '—'}</td>
                        <td>{lead.collegeName || lead.college || '—'}</td>
                        <td>
                          <span className="badge rounded-pill bg-primary-subtle text-primary">
                            {lead.status || 'New'}
                          </span>
                        </td>
                        <td className="text-muted">{formatShortDate(lead)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="col-lg-5">
          <div className="cc-card p-3 p-md-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h2 className="h6 fw-bold mb-0">Upcoming Follow-ups</h2>
              <button
                type="button"
                className="btn btn-link btn-sm text-decoration-none p-0 fw-semibold text-primary"
                onClick={() => onSelectTab?.('followups')}
              >
                View All <i className="bi bi-arrow-right ms-1"></i>
              </button>
            </div>

            {upcomingFollowups.length === 0 ? (
              <div className="text-center py-4 text-muted small">
                No follow-ups scheduled in database yet.
              </div>
            ) : (
              <div className="d-flex flex-column gap-2 small">
                {upcomingFollowups.map((item, idx) => (
                  <div
                    key={item.id || idx}
                    className="p-2.5 rounded-3 d-flex justify-content-between align-items-start gap-2"
                    style={{
                      background: 'rgba(255, 255, 255, 0.72)',
                      border: '1px solid rgba(255, 255, 255, 0.95)',
                    }}
                  >
                    <div>
                      <div className="fw-semibold text-dark">
                        {item.studentName || item.name || 'Student'}
                        {item.notes ? ` — ${item.notes}` : ''}
                      </div>
                      <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                        {formatShortDate(item)}
                      </div>
                    </div>
                    <span className="badge rounded-pill bg-danger-subtle text-danger">
                      {item.status || 'Follow-up'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Quick Action Bar */}
      <div className="row g-3 position-relative" style={{ zIndex: 1 }}>
        {[
          { icon: 'bi-building-add', color: '#2563eb', bg: '#dbeafe', title: 'Add / Edit College', sub: 'Manage universities & fees', tab: 'colleges' },
          { icon: 'bi-journal-check', color: '#10b981', bg: '#d1fae5', title: 'Publish Entrance Exam', sub: 'Update dates & syllabus', tab: 'exams' },
          { icon: 'bi-telephone-outbound', color: '#ef4444', bg: '#fee2e2', title: 'Follow-ups', sub: 'Track counseling calls', tab: 'followups' },
          { icon: 'bi-eye', color: '#8b5cf6', bg: '#ede9fe', title: 'Public Colleges', sub: 'View live student page', action: onGoCollegesPage },
        ].map((item, idx) => (
          <div className="col-6 col-lg-3" key={idx}>
            <button
              type="button"
              onClick={() => (item.action ? item.action() : onSelectTab?.(item.tab))}
              className="cc-card w-100 text-start d-flex justify-content-between align-items-center p-3"
              style={{ cursor: 'pointer' }}
            >
              <div className="d-flex align-items-center gap-2.5 min-w-0">
                <span
                  className="d-inline-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                  style={{ width: 38, height: 38, background: item.bg, color: item.color }}
                >
                  <i className={`bi ${item.icon}`}></i>
                </span>
                <div className="lh-sm min-w-0">
                  <div className="fw-bold small text-dark text-truncate">{item.title}</div>
                  <small className="text-muted d-none d-sm-block" style={{ fontSize: '0.72rem' }}>
                    {item.sub}
                  </small>
                </div>
              </div>
              <i className="bi bi-chevron-right text-muted ms-1"></i>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}