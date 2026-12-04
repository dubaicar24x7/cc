'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getCachedColleges, subscribeColleges } from '@/services/collegesDb';
import './CutoffMatcher.css';

const BLUE_STREAM_THEMES = [
  {
    icon: 'bi-gear-fill',
    cardBg: '#eff6ff',
    borderColor: '#93c5fd',
    accentColor: '#1d4ed8',
    topGrad: 'linear-gradient(90deg, #1d4ed8 0%, #06b6d4 100%)',
    iconGrad: 'linear-gradient(135deg, #1d4ed8 0%, #0284c7 100%)',
    titleGrad: 'linear-gradient(90deg, #1e3a8a 0%, #0284c7 100%)',
    countGrad: 'linear-gradient(90deg, #1d4ed8 0%, #06b6d4 100%)',
    feeGrad: 'linear-gradient(90deg, #4f46e5 0%, #0284c7 100%)',
    pillColor: '#1d4ed8',
  },
  {
    icon: 'bi-briefcase-fill',
    cardBg: '#e0f2fe',
    borderColor: '#7dd3fc',
    accentColor: '#0369a1',
    topGrad: 'linear-gradient(90deg, #0284c7 0%, #6366f1 100%)',
    iconGrad: 'linear-gradient(135deg, #0284c7 0%, #4f46e5 100%)',
    titleGrad: 'linear-gradient(90deg, #0c4a6e 0%, #4338ca 100%)',
    countGrad: 'linear-gradient(90deg, #0284c7 0%, #6366f1 100%)',
    feeGrad: 'linear-gradient(90deg, #0d9488 0%, #2563eb 100%)',
    pillColor: '#0369a1',
  },
  {
    icon: 'bi-heart-pulse-fill',
    cardBg: '#eef2ff',
    borderColor: '#a5b4fc',
    accentColor: '#4338ca',
    topGrad: 'linear-gradient(90deg, #4338ca 0%, #0ea5e9 100%)',
    iconGrad: 'linear-gradient(135deg, #4338ca 0%, #0ea5e9 100%)',
    titleGrad: 'linear-gradient(90deg, #312e81 0%, #0369a1 100%)',
    countGrad: 'linear-gradient(90deg, #4338ca 0%, #0ea5e9 100%)',
    feeGrad: 'linear-gradient(90deg, #2563eb 0%, #0d9488 100%)',
    pillColor: '#4338ca',
  },
  {
    icon: 'bi-bar-chart-line-fill',
    cardBg: '#f0f9ff',
    borderColor: '#bae6fd',
    accentColor: '#2563eb',
    topGrad: 'linear-gradient(90deg, #2563eb 0%, #0d9488 100%)',
    iconGrad: 'linear-gradient(135deg, #2563eb 0%, #0d9488 100%)',
    titleGrad: 'linear-gradient(90deg, #1e40af 0%, #0f766e 100%)',
    countGrad: 'linear-gradient(90deg, #2563eb 0%, #0d9488 100%)',
    feeGrad: 'linear-gradient(90deg, #1d4ed8 0%, #06b6d4 100%)',
    pillColor: '#2563eb',
  },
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
    const theme = BLUE_STREAM_THEMES[idx % BLUE_STREAM_THEMES.length];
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
    <section id="matcher" className="cm-blue-section py-4">
      <div className="container">
        <div
          className="d-flex flex-wrap justify-content-between align-items-end gap-2 pb-2 mb-3"
          style={{ borderBottom: '1px solid rgba(59, 130, 246, 0.22)' }}
        >
          <div>
            <h2 className="h5 fw-bold mb-0 d-flex align-items-center gap-2" style={{ color: '#0f172a' }}>
              <span className="cm-blue-bar" />
              <span>Explore by Popular Stream</span>
            </h2>
            <p className="small mb-0 mt-1" style={{ color: '#3b82f6' }}>
              Live streams, college counts, and average fees from database
            </p>
          </div>

          {streamCards.length > 4 && (
            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              className="btn cm-blue-btn btn-sm rounded-pill px-3 py-1"
            >
              {showAll ? 'Show Less' : 'View All Streams'}
            </button>
          )}
        </div>

        {visibleStreams.length === 0 ? (
          <div className="text-center py-4 small text-primary">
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
                    '--cm-top-grad': stream.topGrad,
                    '--cm-icon-grad': stream.iconGrad,
                    '--cm-title-grad': stream.titleGrad,
                    '--cm-count-grad': stream.countGrad,
                    '--cm-fee-grad': stream.feeGrad,
                    '--cm-pill-color': stream.pillColor,
                  }}
                >
                  <div className="d-flex justify-content-between align-items-center w-100 gap-2 mb-2">
                    <div className="d-flex align-items-center gap-2 min-w-0">
                      <span className="cm-icon">
                        <i className={`bi ${stream.icon}`} />
                      </span>
                      <h3 className="h6 mb-0 text-truncate cm-title-gradient">
                        {stream.title}
                      </h3>
                    </div>
                    <i className="bi bi-arrow-up-right small" style={{ color: stream.accentColor }} />
                  </div>

                  <div className="d-flex flex-wrap gap-1 mb-2">
                    {stream.degrees.map((deg) => (
                      <span key={deg} className="cm-degree-pill">
                        {deg}
                      </span>
                    ))}
                  </div>

                  <div className="cm-footer mt-auto w-100 d-flex justify-content-between align-items-center small">
                    <span className="cm-count-gradient">
                      {stream.collegesCount}
                    </span>
                    <span className="cm-fee-gradient">
                      {stream.avgFee}
                    </span>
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