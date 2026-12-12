'use client';

import { useMemo, useState } from 'react';

const STREAM_PALETTE = [
  '#2563eb',
  '#10b981',
  '#ef4444',
  '#f59e0b',
  '#8b5cf6',
  '#06b6d4',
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

  const totalCourses = useMemo(
    () =>
      colleges.reduce((sum, c) => {
        if (Array.isArray(c.courses)) return sum + c.courses.length;
        if (typeof c.courses === 'string' && c.courses.trim()) {
          return sum + c.courses.split(',').filter(Boolean).length;
        }
        return sum + (c.degree ? 1 : 0);
      }, 0),
    [colleges]
  );

  const streamStats = useMemo(() => {
    const counts = new Map();
    for (const col of colleges) {
      const stream = String(col.stream || col.streamKey || 'General').trim() || 'General';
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
    return rawMax <= 4 ? 4 : Math.ceil(rawMax / 4) * 4;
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
      pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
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
      iconGrad: 'linear-gradient(135deg, #2563eb, #06b6d4)',
      cardGrad: 'linear-gradient(140deg, rgba(219, 234, 254, 0.82) 0%, rgba(255, 255, 255, 0.52) 100%)',
    },
    {
      value: colleges.length,
      title: 'Active Colleges',
      sub: `${totalCourses} Courses Listed`,
      subColor: '#047857',
      icon: 'bi-bank2',
      iconGrad: 'linear-gradient(135deg, #10b981, #059669)',
      cardGrad: 'linear-gradient(140deg, rgba(209, 250, 229, 0.82) 0%, rgba(255, 255, 255, 0.52) 100%)',
    },
    {
      value: confirmedLeads.length,
      title: 'Admissions Confirmed',
      sub: `${exams.length} Exams Active`,
      subColor: '#dc2626',
      icon: 'bi-mortarboard-fill',
      iconGrad: 'linear-gradient(135deg, #ef4444, #f97316)',
      cardGrad: 'linear-gradient(140deg, rgba(254, 226, 226, 0.82) 0%, rgba(255, 255, 255, 0.52) 100%)',
    },
    {
      value: studentUsers.length,
      title: 'Registered Students',
      sub: `${counselingLeads.length} In Counseling`,
      subColor: '#6d28d9',
      icon: 'bi-person-check-fill',
      iconGrad: 'linear-gradient(135deg, #8b5cf6, #ec4899)',
      cardGrad: 'linear-gradient(140deg, rgba(237, 233, 254, 0.82) 0%, rgba(255, 255, 255, 0.52) 100%)',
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

  const quickActions = [
    { label: 'Add / Edit College', sub: 'Manage universities & fees', icon: 'bi-building-add', tab: 'colleges' },
    { label: 'Publish Entrance Exam', sub: 'Update dates & syllabus', icon: 'bi-journal-plus', tab: 'exams' },
    { label: 'Follow-ups', sub: 'Track counseling calls', icon: 'bi-telephone-outbound', tab: 'followups' },
    { label: 'Public Colleges', sub: 'View live student page', icon: 'bi-eye', onClick: onGoCollegesPage },
  ];

  const recentLeads = useMemo(() => leads.slice(0, 5), [leads]);
  const upcomingFollowups = useMemo(
    () => leads.filter((l) => l.followupDate || l.nextFollowup || l.notes).slice(0, 4),
    [leads]
  );

  return (
    <div className="d-flex flex-column gap-3">
      {/* KPI Cards */}
      <div className="row g-3">
        {kpiCards.map((card) => (
          <div key={card.title} className="col-6 col-xl-3">
            <div
              className="cc-card p-3 h-100 d-flex justify-content-between align-items-center"
              style={{ background: card.cardGrad }}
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
                className="rounded-3 d-inline-flex align-items-center justify-content-center text-white flex-shrink-0"
                style={{ width: 42, height: 42, background: card.iconGrad }}
              >
                <i className={`bi ${card.icon} fs-5`} />
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Charts & Pipeline */}
      <div className="row g-3">
        <div className="col-lg-5">
          <div className="cc-card p-3 h-100">
            <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
              <div className="fw-bold small text-dark">Enquiries &amp; Admissions Trend</div>
              <div className="d-flex gap-1">
                {[3, 6, 12].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setRangeMonths(m)}
                    className={`cc-pill-btn ${rangeMonths === m ? 'active' : ''}`}
                  >
                    {m}M
                  </button>
                ))}
              </div>
            </div>

            <div className="d-flex gap-3 small mb-2">
              <span className="text-primary fw-semibold">● Enquiries</span>
              <span className="text-success fw-semibold">● Admissions</span>
            </div>

            <svg viewBox={`0 0 ${chartGeom.w} ${chartGeom.h}`} className="w-100" role="img" aria-label="Trend chart">
              {yTicks.map((tick) => {
                const y = chartGeom.padT + chartGeom.plotH - (tick / yMax) * chartGeom.plotH;
                return (
                  <g key={tick}>
                    <line
                      x1={chartGeom.padL}
                      x2={chartGeom.w - 14}
                      y1={y}
                      y2={y}
                      stroke="#e2e8f0"
                      strokeDasharray="3 3"
                    />
                    <text x={4} y={y + 4} fontSize="10" fill="#64748b">
                      {tick}
                    </text>
                  </g>
                );
              })}

              <path d={chartGeom.enqArea} fill="rgba(37, 99, 235, 0.14)" />
              <path d={chartGeom.enqLine} fill="none" stroke="#2563eb" strokeWidth="2.5" />

              <path d={chartGeom.admArea} fill="rgba(16, 185, 129, 0.14)" />
              <path d={chartGeom.admLine} fill="none" stroke="#10b981" strokeWidth="2.5" />

              {chartGeom.enqPts.map((pt) => (
                <g key={pt.label}>
                  <circle cx={pt.x} cy={pt.y} r="3.5" fill="#2563eb" />
                  <text x={pt.x} y={chartGeom.h - 6} textAnchor="middle" fontSize="10" fill="#64748b">
                    {pt.label}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="cc-card p-3 h-100">
            <div className="fw-bold small text-dark mb-3">Colleges by Stream</div>
            {donut.segments.length === 0 ? (
              <div className="text-muted small py-4 text-center">No colleges listed yet.</div>
            ) : (
              <div className="d-flex align-items-center gap-3">
                <svg viewBox="0 0 120 120" style={{ width: 112, height: 112 }} className="flex-shrink-0">
                  <g transform="rotate(-90 60 60)">
                    {donut.segments.map((seg) => (
                      <circle
                        key={seg.name}
                        cx="60"
                        cy="60"
                        r={donut.r}
                        fill="transparent"
                        stroke={seg.color}
                        strokeWidth="14"
                        strokeDasharray={seg.dashArray}
                        strokeDashoffset={seg.dashOffset}
                      />
                    ))}
                  </g>
                  <text x="60" y="58" textAnchor="middle" fontSize="15" fontWeight="700" fill="#0f172a">
                    {donut.total}
                  </text>
                  <text x="60" y="72" textAnchor="middle" fontSize="9" fill="#64748b">
                    Colleges
                  </text>
                </svg>

                <div className="d-flex flex-column gap-1.5 small flex-grow-1 min-w-0">
                  {donut.segments.map((seg) => (
                    <div key={seg.name} className="d-flex align-items-center justify-content-between gap-2">
                      <span className="text-truncate">
                        <span style={{ color: seg.color }}>●</span> {seg.name}
                      </span>
                      <span className="fw-semibold text-dark">{seg.pct}%</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="col-lg-3">
          <div className="cc-card p-3 h-100">
            <div className="fw-bold small text-dark mb-3">Admission Pipeline</div>
            <div className="d-flex flex-column gap-2 small">
              {pipelineRows.map((row) => (
                <div key={row.label} className="d-flex align-items-center justify-content-between gap-2">
                  <span className="text-secondary text-truncate">
                    <span style={{ color: row.color }}>●</span> {row.label}
                  </span>
                  {row.pill ? (
                    <span className="badge rounded-pill text-bg-success">{row.value}</span>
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

      {/* Recent Enquiries & Follow-ups */}
      <div className="row g-3">
        <div className="col-lg-7">
          <div className="cc-card p-3 h-100">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <div className="fw-bold small text-dark">Recent Enquiries &amp; Applications</div>
              <button
                type="button"
                onClick={() => onSelectTab?.('leads')}
                className="btn btn-link btn-sm p-0 text-decoration-none fw-semibold"
              >
                View All →
              </button>
            </div>

            <div className="table-responsive">
              <table className="table table-sm align-middle mb-0 small">
                <thead>
                  <tr className="text-muted">
                    <th>#</th>
                    <th>Student</th>
                    <th>Stream</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recentLeads.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="text-center text-muted py-3">
                        No enquiries yet.
                      </td>
                    </tr>
                  ) : (
                    recentLeads.map((item, idx) => (
                      <tr key={item.id || idx}>
                        <td>{idx + 1}</td>
                        <td className="fw-semibold text-dark">{item.studentName || 'Student'}</td>
                        <td>{item.stream || item.interestArea || '—'}</td>
                        <td>
                          <span className="badge rounded-pill text-bg-primary-subtle text-primary">
                            {item.status || 'New'}
                          </span>
                        </td>
                        <td className="text-muted">{formatShortDate(item)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="col-lg-5">
          <div className="cc-card p-3 h-100">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <div className="fw-bold small text-dark">Upcoming Follow-ups</div>
              <button
                type="button"
                onClick={() => onSelectTab?.('followups')}
                className="btn btn-link btn-sm p-0 text-decoration-none fw-semibold"
              >
                View All →
              </button>
            </div>

            <div className="d-flex flex-column gap-2 small">
              {upcomingFollowups.length === 0 ? (
                <div className="text-muted text-center py-3">No follow-ups scheduled.</div>
              ) : (
                upcomingFollowups.map((item, idx) => (
                  <div key={item.id || idx} className="p-2 rounded-3 bg-white bg-opacity-75 border">
                    <div className="d-flex justify-content-between align-items-center gap-2">
                      <span className="fw-semibold text-dark text-truncate">
                        {item.studentName || 'Student'} — {item.notes || item.nextFollowup || 'Follow-up'}
                      </span>
                      <span className="badge rounded-pill text-bg-info text-dark flex-shrink-0">
                        {item.status || 'Pending'}
                      </span>
                    </div>
                    <div className="text-muted mt-0.5" style={{ fontSize: '0.72rem' }}>
                      {formatShortDate(item)}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="row g-3">
        {quickActions.map((act) => (
          <div key={act.label} className="col-6 col-lg-3">
            <button
              type="button"
              onClick={() => (act.onClick ? act.onClick() : onSelectTab?.(act.tab))}
              className="cc-card p-3 w-100 text-start border-0 d-flex align-items-center justify-content-between gap-2"
            >
              <div className="min-w-0">
                <div className="fw-bold small text-dark text-truncate">
                  <i className={`bi ${act.icon} text-primary me-1.5`} />
                  {act.label}
                </div>
                <div className="text-muted text-truncate mt-0.5" style={{ fontSize: '0.72rem' }}>
                  {act.sub}
                </div>
              </div>
              <i className="bi bi-chevron-right text-muted flex-shrink-0" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}