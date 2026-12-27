'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getCachedColleges, subscribeColleges } from '@/services/collegesDb';
import './CutoffMatcher.css';

const STREAM_THEMES = [
  { icon: 'bi-gear-fill', accent: '#2563eb', grad: 'linear-gradient(135deg, #2563eb 0%, #06b6d4 100%)' },
  { icon: 'bi-briefcase-fill', accent: '#0d9488', grad: 'linear-gradient(135deg, #0d9488 0%, #10b981 100%)' },
  { icon: 'bi-heart-pulse-fill', accent: '#e11d48', grad: 'linear-gradient(135deg, #e11d48 0%, #fb923c 100%)' },
  { icon: 'bi-laptop', accent: '#7c3aed', grad: 'linear-gradient(135deg, #7c3aed 0%, #ec4899 100%)' },
  { icon: 'bi-mortarboard-fill', accent: '#d97706', grad: 'linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)' },
  { icon: 'bi-building', accent: '#4f46e5', grad: 'linear-gradient(135deg, #4f46e5 0%, #38bdf8 100%)' },
];

const INITIAL_VISIBLE = 4;

function parseFeeLakhs(raw) {
  const txt = String(raw || '').trim();
  const num = parseFloat(txt.replace(/[^0-9.]/g, ''));
  if (!Number.isFinite(num) || num <= 0) return { amount: 0, text: txt };

  const isCr = /cr|crore/i.test(txt);
  const isL = /l|lakh|lakhs/i.test(txt);
  const amount = isCr ? num * 100 : isL ? num : num > 1000 ? num / 100000 : num;
  return { amount, text: txt };
}

function buildStreamCards(colleges) {
  const groups = new Map();

  for (const col of colleges || []) {
    const title = String(col.stream || col.streamKey || '').trim() || 'General';
    const key = title.toLowerCase();

    if (!groups.has(key)) {
      groups.set(key, {
        title,
        degrees: new Set(),
        count: 0,
        feeSum: 0,
        feeCount: 0,
        fallbackFee: '',
      });
    }

    const g = groups.get(key);
    g.count += 1;
    if (col.degree) g.degrees.add(String(col.degree).trim());
    if (col.stream) g.degrees.add(String(col.stream).trim());

    const parsed = parseFeeLakhs(col.fees || col.firstYearFees || '');
    if (parsed.amount > 0) {
      g.feeSum += parsed.amount;
      g.feeCount += 1;
    } else if (parsed.text) {
      g.fallbackFee = parsed.text;
    }
  }

  return Array.from(groups.values()).map((g, idx) => {
    const avg = g.feeCount > 0 ? g.feeSum / g.feeCount : 0;
    const avgFee =
      avg > 0
        ? `₹${avg.toFixed(2).replace(/\.00$/, '')} L/yr`
        : g.fallbackFee || '₹2.50 L/yr';

    const degrees = Array.from(g.degrees).slice(0, 3);
    const theme = STREAM_THEMES[idx % STREAM_THEMES.length];

    return {
      id: encodeURIComponent(g.title),
      title: g.title,
      degrees: degrees.length ? degrees : [g.title],
      countLabel: `${g.count} ${g.count === 1 ? 'College' : 'Colleges'}`,
      avgFee,
      href: `/colleges?stream=${encodeURIComponent(g.title)}`,
      ...theme,
    };
  });
}

export default function CutoffMatcher({ colleges: initialColleges = [] }) {
  const router = useRouter();
  const [colleges, setColleges] = useState(() =>
    Array.isArray(initialColleges) ? initialColleges : []
  );
  const [hydrated, setHydrated] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const sectionRef = useRef(null);

  // Sync when parent (e.g. HomePage) updates colleges from DB
  useEffect(() => {
    if (Array.isArray(initialColleges) && initialColleges.length > 0) {
      setColleges(initialColleges);
    }
  }, [initialColleges]);

  // Client-only cache & subscription after hydration
  useEffect(() => {
    setHydrated(true);

    const cached = getCachedColleges?.();
    if (Array.isArray(cached) && cached.length > 0) {
      setColleges(cached);
    }

    const unsubscribe = subscribeColleges?.((nextColleges) => {
      if (Array.isArray(nextColleges) && nextColleges.length > 0) {
        setColleges(nextColleges);
      }
    });

    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, []);

  const cards = useMemo(() => buildStreamCards(colleges), [colleges]);
  const visible = showAll ? cards : cards.slice(0, INITIAL_VISIBLE);

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;

    const targets = [root, ...root.querySelectorAll('[data-anim]')];
    if (typeof IntersectionObserver === 'undefined') {
      targets.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -24px 0px' }
    );

    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [visible.length, hydrated]);

  return (
    <section ref={sectionRef} id="matcher" className="cm-section" data-anim="fade-up">
      {/* Colorful header outside photo */}
      <div className="cm-head-wrap py-3 py-md-4">
        <div className="container">
          <div className="cm-head d-flex flex-wrap justify-content-between align-items-end gap-3">
            <div>
              <h2 className="cm-heading mb-1" data-anim="heading-down">
                Explore by Popular Stream
              </h2>
              <p className="cm-subtitle mb-0" data-anim="subtitle-up" data-delay="1">
                Select a stream to check eligible colleges, cutoffs, and fee structures
              </p>
            </div>

            {cards.length > INITIAL_VISIBLE && (
              <button
                type="button"
                onClick={() => setShowAll((prev) => !prev)}
                className="btn cm-toggle-btn rounded-pill px-3 py-1"
                data-anim="fade-left"
                data-delay="2"
              >
                {showAll ? 'Show Less' : `View All (${cards.length})`}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Photo stage with colorful cards */}
      <div className="cm-stage py-4 py-md-5">
        <div className="container">
          {!hydrated && visible.length === 0 ? (
            <div className="text-center py-4 small cm-empty cm-empty-box">
              Loading streams...
            </div>
          ) : visible.length === 0 ? (
            <div className="text-center py-4 small cm-empty cm-empty-box">
              No streams available yet.
            </div>
          ) : (
            <div className="row g-3 cm-grid">
              {visible.map((stream, idx) => (
                <div
                  key={stream.id}
                  className="col-6 col-lg-3"
                  data-anim="zoom-in"
                  data-delay={String(Math.min((idx % 4) + 1, 4))}
                >
                  <button
                    type="button"
                    onClick={() => router.push(stream.href)}
                    className="cm-card"
                    style={{ '--accent': stream.accent, '--grad': stream.grad }}
                  >
                    <div className="d-flex justify-content-between align-items-center gap-2 mb-3">
                      <div className="d-flex align-items-center gap-2 min-w-0">
                        <span className="cm-icon">
                          <i className={`bi ${stream.icon}`} aria-hidden="true" />
                        </span>
                        <h3 className="mb-0 text-truncate cm-title">{stream.title}</h3>
                      </div>
                      <span className="cm-arrow" aria-hidden="true">
                        <i className="bi bi-arrow-up-right" />
                      </span>
                    </div>

                    <div className="d-flex flex-wrap gap-1 mb-3">
                      {stream.degrees.map((deg) => (
                        <span key={deg} className="cm-pill">
                          {deg}
                        </span>
                      ))}
                    </div>

                    <div className="cm-footer d-flex flex-wrap justify-content-between align-items-center gap-1">
                      <span className="cm-count">{stream.countLabel}</span>
                      <span className="cm-fee" title="Click to view fees">
                        <i className="bi bi-lock-fill" aria-hidden="true" />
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
      </div>
    </section>
  );
}