'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getCachedColleges, subscribeColleges } from '@/services/collegesDb';
import './CutoffMatcher.css';

const STREAM_THEMES = [
  { icon: 'bi-gear-fill', accent: '#2563eb', grad: 'linear-gradient(135deg, #38bdf8, #2563eb)' },
  { icon: 'bi-briefcase-fill', accent: '#0891b2', grad: 'linear-gradient(135deg, #22d3ee, #0891b2)' },
  { icon: 'bi-heart-pulse-fill', accent: '#e11d48', grad: 'linear-gradient(135deg, #fb7185, #e11d48)' },
  { icon: 'bi-laptop', accent: '#7c3aed', grad: 'linear-gradient(135deg, #a78bfa, #7c3aed)' },
  { icon: 'bi-mortarboard-fill', accent: '#ea580c', grad: 'linear-gradient(135deg, #fb923c, #ea580c)' },
  { icon: 'bi-building', accent: '#059669', grad: 'linear-gradient(135deg, #34d399, #059669)' },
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

    const parsed = parseFeeValue(col.fees || col.firstYearFees || '');
    if (parsed.amount > 0) {
      entry.feeTotal += parsed.amount;
      entry.feeCount += 1;
    } else if (parsed.lastText) {
      entry.lastFeeText = parsed.lastText;
    }
  }

  return Array.from(map.values()).map((item, idx) => {
    const avgLakhs = item.feeCount > 0 ? item.feeTotal / item.feeCount : 0;
    const avgFee =
      avgLakhs > 0
        ? `₹${avgLakhs.toFixed(2).replace(/\.00$/, '')} L/yr`
        : item.lastFeeText || '₹2.50 L/yr';

    const degrees = Array.from(item.degrees).slice(0, 3);
    if (degrees.length === 0) degrees.push(item.title);

    const theme = STREAM_THEMES[idx % STREAM_THEMES.length];

    return {
      id: item.id,
      title: item.title,
      degrees,
      collegesCount: `${item.count} ${item.count === 1 ? 'College' : 'Colleges'}`,
      avgFee,
      ...theme,
      href: `/colleges?stream=${encodeURIComponent(item.title)}`,
    };
  });
}

export default function CutoffMatcher() {
  const router = useRouter();
  const [colleges, setColleges] = useState(getCachedColleges);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => subscribeColleges(setColleges), []);

  const streamCards = useMemo(() => buildStreamCards(colleges), [colleges]);
  const visibleStreams = useMemo(
    () => (showAll ? streamCards : streamCards.slice(0, 4)),
    [streamCards, showAll]
  );

  return (
    <section id="matcher" className="cm-section py-4 py-md-5">
      <div className="container">
        <div className="cm-head d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
          <div>
            <h2 className="cm-heading mb-1">Explore by Popular Stream</h2>
            <div className="cm-head-line mb-2" />
            <p className="cm-subtitle mb-0">
              Select a stream to check eligible colleges, cutoffs, and fee structures
            </p>
          </div>

          {streamCards.length > 4 && (
            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              className="btn cm-toggle-btn rounded-pill px-3 py-1"
            >
              {showAll ? 'Show Less' : `View All (${streamCards.length})`}
            </button>
          )}
        </div>

        {visibleStreams.length === 0 ? (
          <div className="text-center py-4 small text-muted">
            No streams available yet.
          </div>
        ) : (
          <div className="row g-3">
            {visibleStreams.map((stream) => (
              <div key={stream.id} className="col-6 col-lg-3">
                <button
                  type="button"
                  onClick={() => router.push(stream.href)}
                  className="cm-card"
                  style={{
                    '--accent': stream.accent,
                    '--grad': stream.grad,
                  }}
                >
                  <div className="d-flex justify-content-between align-items-center w-100 gap-2 mb-3">
                    <div className="d-flex align-items-center gap-2 min-w-0">
                      <span className="cm-icon">
                        <i className={`bi ${stream.icon}`} />
                      </span>
                      <h3 className="mb-0 text-truncate cm-title">
                        {stream.title}
                      </h3>
                    </div>
                    <span className="cm-arrow">
                      <i className="bi bi-arrow-up-right" />
                    </span>
                  </div>

                  <div className="d-flex flex-wrap gap-1 mb-3">
                    {stream.degrees.map((deg) => (
                      <span key={deg} className="cm-degree-pill">
                        {deg}
                      </span>
                    ))}
                  </div>

                  <div className="cm-footer d-flex flex-wrap justify-content-between align-items-center gap-1">
                    <span className="cm-count">{stream.collegesCount}</span>
                    <span className="cm-fee-wrap" title="Click to view fees">
                      <i className="bi bi-lock-fill" />
                      <span>Fees:</span>
                      <span className="cm-fee-blur" aria-hidden="true">
                        {stream.avgFee}
                      </span>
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