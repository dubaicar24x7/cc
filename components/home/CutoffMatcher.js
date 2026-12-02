'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getCachedColleges, subscribeColleges } from '@/services/collegesDb';
import './CutoffMatcher.css';

const STREAM_THEMES = [
  {
    icon: 'bi-gear-fill',
    cardBg: 'linear-gradient(165deg, #dbeafe 0%, #eff6ff 55%, #ffffff 100%)',
    footerBg: 'rgba(219, 234, 254, 0.55)',
    pillBg: 'rgba(255, 255, 255, 0.88)',
    borderColor: '#93c5fd',
    accentColor: '#1d4ed8',
    accentLight: '#3b82f6',
    iconBg: '#bfdbfe',
    glowColor: 'rgba(37, 99, 235, 0.24)',
    shadowColor: 'rgba(29, 78, 216, 0.14)',
    shadowHover: 'rgba(29, 78, 216, 0.24)',
  },
  {
    icon: 'bi-briefcase-fill',
    cardBg: 'linear-gradient(165deg, #fef3c7 0%, #fffbeb 55%, #ffffff 100%)',
    footerBg: 'rgba(254, 243, 199, 0.55)',
    pillBg: 'rgba(255, 255, 255, 0.88)',
    borderColor: '#fcd34d',
    accentColor: '#b45309',
    accentLight: '#f59e0b',
    iconBg: '#fde68a',
    glowColor: 'rgba(245, 158, 11, 0.26)',
    shadowColor: 'rgba(180, 83, 9, 0.14)',
    shadowHover: 'rgba(180, 83, 9, 0.24)',
  },
  {
    icon: 'bi-heart-pulse-fill',
    cardBg: 'linear-gradient(165deg, #fce7f3 0%, #fdf2f8 55%, #ffffff 100%)',
    footerBg: 'rgba(252, 231, 243, 0.58)',
    pillBg: 'rgba(255, 255, 255, 0.88)',
    borderColor: '#f9a8d4',
    accentColor: '#be185d',
    accentLight: '#ec4899',
    iconBg: '#fbcfe8',
    glowColor: 'rgba(236, 72, 153, 0.24)',
    shadowColor: 'rgba(190, 24, 93, 0.14)',
    shadowHover: 'rgba(190, 24, 93, 0.24)',
  },
  {
    icon: 'bi-bar-chart-line-fill',
    cardBg: 'linear-gradient(165deg, #e0e7ff 0%, #eef2ff 55%, #ffffff 100%)',
    footerBg: 'rgba(224, 231, 255, 0.58)',
    pillBg: 'rgba(255, 255, 255, 0.88)',
    borderColor: '#a5b4fc',
    accentColor: '#4338ca',
    accentLight: '#6366f1',
    iconBg: '#c7d2fe',
    glowColor: 'rgba(99, 102, 241, 0.24)',
    shadowColor: 'rgba(67, 56, 202, 0.14)',
    shadowHover: 'rgba(67, 56, 202, 0.24)',
  },
];

function parseFeeValue(raw) {
  const txt = String(raw || '').trim();
  const num = parseFloat(txt.replace(/[^0-9.]/g, ''));
  if (!Number.isFinite(num) || num <= 0) return { amount: 0, unit: '' };
  const isCr = /cr|crore/i.test(txt);
  const isL = /l|lakh|lakhs/i.test(txt);
  const inLakhs = isCr ? num * 100 : isL ? num : num > 1000 ? num / 100000 : num;
  return { amount: inLakhs, unit: isCr ? 'Cr' : 'L' };
}

function buildStreamCards(colleges) {
  const map = new Map();

  for (const col of colleges || []) {
    const label = String(col.stream || col.streamKey || '').trim() || 'General';
    const key = label.toLowerCase();

    if (!map.has(key)) {
      map.set(key, {
        id: encodeURIComponent(label),
        title: label,
        degrees: new Set(),
        count: 0,
        feeTotal: 0,
        feeCount: 0,
      });
    }

    const entry = map.get(key);
    entry.count += 1;

    if (col.degree) entry.degrees.add(String(col.degree).trim());
    if (col.stream) entry.degrees.add(String(col.stream).trim());

    const feeRaw = col.fees || col.firstYearFees || '';
    const parsed = parseFeeValue(feeRaw);
    if (parsed.amount > 0) {
      entry.feeTotal += parsed.amount;
      entry.feeCount += 1;
    } else if (feeRaw) {
      entry.lastFeeText = feeRaw;
    }
  }

  return Array.from(map.values()).map((item, idx) => {
    const theme = STREAM_THEMES[idx % STREAM_THEMES.length];
    const avgLakhs = item.feeCount > 0 ? item.feeTotal / item.feeCount : 0;
    const avgFee =
      avgLakhs > 0
        ? `₹${avgLakhs.toFixed(2).replace(/\.00$/, '')} L/yr`
        : item.lastFeeText || 'Fee on Request';

    const degreeList = Array.from(item.degrees).slice(0, 3);
    if (degreeList.length === 0) degreeList.push(item.title);

    return {
      id: item.id,
      title: item.title,
      degrees: degreeList,
      collegesCount: `${item.count} ${item.count === 1 ? 'College' : 'Colleges'}`,
      avgFee,
      href: `/colleges?stream=${encodeURIComponent(item.title)}`,
      ...theme,
    };
  });
}

export default function CutoffMatcher() {
  const router = useRouter();
  const [colleges, setColleges] = useState([]);
  const [showAll, setShowAll] = useState(true);

  useEffect(() => {
    const cached = getCachedColleges();
    if (cached.length > 0) setColleges(cached);
    return subscribeColleges(setColleges);
  }, []);

  const streamCards = useMemo(() => buildStreamCards(colleges), [colleges]);

  const visibleStreams = useMemo(
    () => (showAll ? streamCards : streamCards.slice(0, 4)),
    [streamCards, showAll]
  );

  return (
    <section id="matcher" className="py-4 bg-white border-top border-bottom">
      <div className="container">
        <div className="d-flex flex-wrap justify-content-between align-items-end gap-2 pb-2 mb-3 border-bottom">
          <div>
            <h2
              className="h5 fw-bold text-dark mb-0 d-flex align-items-center gap-2"
              data-anim="heading-down"
            >
              <span
                className="rounded-pill bg-warning d-inline-block"
                style={{ width: 4, height: 18 }}
              ></span>
              Explore by Popular Stream
            </h2>
            <p className="text-secondary small mb-0 mt-1" data-anim="subtitle-up">
              Live streams, college counts, and average fees from database
            </p>
          </div>

          {streamCards.length > 4 && (
            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              className="btn btn-outline-primary btn-sm rounded-pill px-3 py-1 fw-semibold"
            >
              {showAll ? (
                <>
                  Show Less <i className="bi bi-chevron-up ms-1"></i>
                </>
              ) : (
                <>
                  View All Streams <i className="bi bi-arrow-right ms-1"></i>
                </>
              )}
            </button>
          )}
        </div>

        {visibleStreams.length === 0 ? (
          <div className="text-center py-4 text-secondary small">
            No streams available yet. Add colleges from Admin Dashboard.
          </div>
        ) : (
          <div className="row g-3">
            {visibleStreams.map((stream, index) => (
              <div key={stream.id} className="col-sm-6 col-lg-3">
                <button
                  type="button"
                  onClick={() => router.push(stream.href)}
                  className="cm-card card h-100 w-100 text-start p-3"
                  style={{
                    '--cm-bg': stream.cardBg,
                    '--cm-footer-bg': stream.footerBg,
                    '--cm-pill-bg': stream.pillBg,
                    '--cm-border': stream.borderColor,
                    '--cm-accent': stream.accentColor,
                    '--cm-accent-light': stream.accentLight,
                    '--cm-icon-bg': stream.iconBg,
                    '--cm-glow': stream.glowColor,
                    '--cm-shadow': stream.shadowColor,
                    '--cm-shadow-hover': stream.shadowHover,
                  }}
                  data-anim="fade-up"
                  data-delay={String(Math.min((index % 4) + 1, 4))}
                >
                  <div className="d-flex justify-content-between align-items-center w-100 gap-2 mb-2">
                    <div className="d-flex align-items-center gap-2 min-w-0">
                      <span className="cm-icon">
                        <i className={`bi ${stream.icon}`}></i>
                      </span>
                      <h3 className="h6 fw-bold text-dark mb-0 text-truncate">
                        {stream.title}
                      </h3>
                    </div>
                    <span className="cm-arrow" aria-hidden="true">
                      <i className="bi bi-arrow-up-right"></i>
                    </span>
                  </div>

                  <div className="d-flex flex-wrap gap-1 mb-2">
                    {stream.degrees.map((deg) => (
                      <span key={deg} className="cm-degree-pill">
                        {deg}
                      </span>
                    ))}
                  </div>

                  <div
                    className="cm-footer mt-auto w-100 d-flex justify-content-between align-items-center"
                    style={{ fontSize: '0.76rem' }}
                  >
                    <span className="fw-bold" style={{ color: stream.accentColor }}>
                      {stream.collegesCount}
                    </span>
                    <span className="text-secondary fw-medium">{stream.avgFee}</span>
                  </div>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}