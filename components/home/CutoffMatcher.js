'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getCachedColleges, subscribeColleges } from '@/services/collegesDb';
import './CutoffMatcher.css';

const STREAM_THEMES = [
  { icon: 'bi-gear-fill', cardBg: '#eff6ff', borderColor: '#bfdbfe', accentColor: '#1d4ed8', iconBg: '#dbeafe' },
  { icon: 'bi-briefcase-fill', cardBg: '#fffbeb', borderColor: '#fde68a', accentColor: '#b45309', iconBg: '#fef3c7' },
  { icon: 'bi-heart-pulse-fill', cardBg: '#fdf2f8', borderColor: '#fbcfe8', accentColor: '#be185d', iconBg: '#fce7f3' },
  { icon: 'bi-bar-chart-line-fill', cardBg: '#eef2ff', borderColor: '#c7d2fe', accentColor: '#4338ca', iconBg: '#e0e7ff' },
];

function parseFeeValue(raw) {
  const txt = String(raw || '').trim();
  const num = parseFloat(txt.replace(/[^0-9.]/g, ''));
  if (!Number.isFinite(num) || num <= 0) return { amount: 0, lastText: txt };
  const isCr = /cr|crore/i.test(txt);
  const isL = /l|lakh|lakhs/i.test(txt);
  const amount = isCr ? num * 100 : isL ? num : num > 1000 ? num / 100000 : num;
  return { amount, lastText: txt };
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
        lastFeeText: '',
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
    } else if (parsed.lastText) {
      entry.lastFeeText = parsed.lastText;
    }
  }

  return Array.from(map.values()).map((item, idx) => {
    const theme = STREAM_THEMES[idx % STREAM_THEMES.length];
    const avgLakhs = item.feeCount > 0 ? item.feeTotal / item.feeCount : 0;
    const avgFee =
      avgLakhs > 0
        ? `₹${avgLakhs.toFixed(2).replace(/\.00$/, '')} L/yr`
        : item.lastFeeText || 'Fee on Request';

    const degrees = Array.from(item.degrees).slice(0, 3);
    if (degrees.length === 0) degrees.push(item.title);

    return {
      id: item.id,
      title: item.title,
      degrees,
      collegesCount: `${item.count} ${item.count === 1 ? 'College' : 'Colleges'}`,
      avgFee,
      href: `/colleges?stream=${encodeURIComponent(item.title)}`,
      ...theme,
    };
  });
}

export default function CutoffMatcher() {
  const router = useRouter();
  const [colleges, setColleges] = useState(getCachedColleges);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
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
            <h2 className="h5 fw-bold text-dark mb-0 d-flex align-items-center gap-2">
              <span className="rounded-pill bg-warning d-inline-block" style={{ width: 4, height: 18 }}></span>
              Explore by Popular Stream
            </h2>
            <p className="text-secondary small mb-0 mt-1">
              Live streams, college counts, and average fees from database
            </p>
          </div>

          {streamCards.length > 4 && (
            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              className="btn btn-outline-primary btn-sm rounded-pill px-3 py-1 fw-semibold"
            >
              {showAll ? 'Show Less' : 'View All Streams'}
            </button>
          )}
        </div>

        {visibleStreams.length === 0 ? (
          <div className="text-center py-4 text-secondary small">
            No streams available yet. Add colleges from Admin Dashboard.
          </div>
        ) : (
          <div className="row g-3">
            {visibleStreams.map((stream) => (
              <div key={stream.id} className="col-sm-6 col-lg-3">
                <button
                  type="button"
                  onClick={() => router.push(stream.href)}
                  className="cm-card card h-100 w-100 text-start p-3"
                  style={{
                    '--cm-bg': stream.cardBg,
                    '--cm-border': stream.borderColor,
                    '--cm-accent': stream.accentColor,
                    '--cm-icon-bg': stream.iconBg,
                  }}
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
                    <i className="bi bi-arrow-up-right small text-secondary"></i>
                  </div>

                  <div className="d-flex flex-wrap gap-1 mb-2">
                    {stream.degrees.map((deg) => (
                      <span key={deg} className="cm-degree-pill">
                        {deg}
                      </span>
                    ))}
                  </div>

                  <div className="cm-footer mt-auto w-100 d-flex justify-content-between align-items-center small">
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