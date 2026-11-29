'use client';

import { useMemo, useState, useEffect } from 'react';
import Link from 'next/link';
import { REGIONS, STREAMS } from '@/data/colleges';
import './CutoffMatcher.css';

const SCORE_PRESETS = [60, 70, 80, 90];

function getScholarshipSlab(score) {
  if (score >= 90) return { label: '40% – 100%', tag: 'Platinum Merit', color: '#c084fc', glow: 'rgba(192, 132, 252, 0.4)' };
  if (score >= 80) return { label: '25% – 50%', tag: 'Gold Merit', color: '#fbbf24', glow: 'rgba(251, 191, 36, 0.4)' };
  if (score >= 70) return { label: '15% – 30%', tag: 'Silver Merit', color: '#34d399', glow: 'rgba(52, 211, 153, 0.4)' };
  return { label: '5% – 15%', tag: 'Counseling Slab', color: '#60a5fa', glow: 'rgba(96, 165, 250, 0.4)' };
}

export default function CutoffMatcher({ colleges = [] }) {
  const [score, setScore] = useState(78);
  const [stream, setStream] = useState(STREAMS[0] || '');
  const [region, setRegion] = useState('All India Open');
  const [query, setQuery] = useState('');

  const slab = useMemo(() => getScholarshipSlab(score), [score]);

  useEffect(() => {
    const els = document.querySelectorAll('#matcher [data-anim]');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const matchedColleges = useMemo(() => {
    const q = query.trim().toLowerCase();
    return colleges.filter((item) => {
      const scoreOk = score >= (Number(item.minScore) || 50);
      const streamOk = !stream || stream === 'All' || item.stream === stream;
      const regionOk = !region || region === 'All India Open' || item.region === region;
      const searchOk = !q || item.name?.toLowerCase().includes(q) || item.city?.toLowerCase().includes(q) || item.state?.toLowerCase().includes(q);
      return scoreOk && streamOk && regionOk && searchOk;
    });
  }, [colleges, score, stream, region, query]);

  const handleScoreInput = (e) => {
    const raw = e.target.value;
    if (raw === '') { setScore(0); return; }
    const parsed = Number(raw);
    if (!Number.isNaN(parsed)) setScore(Math.max(0, Math.min(100, parsed)));
  };

  const handleReset = () => {
    setScore(78);
    setStream(STREAMS[0] || '');
    setRegion('All India Open');
    setQuery('');
  };

  const hasCustomFilter = score !== 78 || stream !== (STREAMS[0] || '') || region !== 'All India Open' || query.trim() !== '';

  return (
    <section id="matcher" className="section-spacing position-relative cm-section">
      {/* Dynamic Ambient Glows Background */}
      <div className="cm-bg-glow" style={{ top: '0%', left: '-10%', background: 'radial-gradient(circle, rgba(99,102,241,0.25), transparent 60%)' }} />
      <div className="cm-bg-glow" style={{ bottom: '0%', right: '-10%', background: 'radial-gradient(circle, rgba(236,72,153,0.2), transparent 60%)' }} />
      <div className="cm-bg-glow" style={{ top: '40%', left: '30%', background: 'radial-gradient(circle, rgba(6,182,212,0.15), transparent 60%)' }} />

      <div className="container position-relative" style={{ zIndex: 1 }}>
        <div className="cm-shell" data-anim="fade-up">
          
          {/* Colorful Header Banner */}
          <div className="cm-header d-flex flex-column flex-lg-row justify-content-between align-items-lg-center gap-4">
            <div>
              <span className="cm-kicker" data-anim="heading-down">
                🎓 2026 ADMISSIONS PREDICTOR
              </span>
              <h2 className="cm-title mt-2 mb-2" data-anim="heading-down" data-delay="1">
                College &amp; Cutoff Matcher
              </h2>
              <p className="cm-subtitle mb-0" data-anim="subtitle-up" data-delay="2">
                Enter your score, pick a stream &amp; region, and filter campuses instantly.
              </p>
            </div>

            <div className="cm-slab-pill" data-anim="fade-left" data-delay="2" style={{ borderColor: slab.color, boxShadow: `0 0 20px ${slab.glow}` }}>
              <span className="cm-slab-tag" style={{ color: slab.color }}>{slab.tag}</span>
              <strong className="cm-slab-value">{slab.label} Waiver</strong>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="cm-filters">
            <div className="row g-3 align-items-end">
              
              {/* Score Input */}
              <div className="col-md-6 col-xl-3">
                <label htmlFor="cm-score-input" className="cm-label d-block mb-2">Your Score (%)</label>
                <div className="cm-input-wrap">
                  <input
                    id="cm-score-input"
                    type="number"
                    min="0"
                    max="100"
                    value={score}
                    onChange={handleScoreInput}
                    className="cm-input font-monospace fw-bold"
                  />
                  <span className="cm-input-suffix">%</span>
                </div>
                <div className="d-flex gap-2 mt-2">
                  {SCORE_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setScore(preset)}
                      className={`cm-preset-btn ${score === preset ? 'is-active' : ''}`}
                    >
                      {preset}%+
                    </button>
                  ))}
                </div>
              </div>

              {/* Region Select */}
              <div className="col-md-6 col-xl-3">
                <label htmlFor="cm-region-select" className="cm-label d-block mb-2">Region</label>
                <select
                  id="cm-region-select"
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  className="form-select cm-select"
                >
                  {REGIONS.map((rg) => (
                    <option key={rg} value={rg}>{rg}</option>
                  ))}
                </select>
              </div>

              {/* Search Input */}
              <div className="col-md-6 col-xl-3">
                <label htmlFor="cm-search-input" className="cm-label d-block mb-2">Search College or City</label>
                <div className="cm-input-wrap">
                  <i className="bi bi-search cm-input-icon"></i>
                  <input
                    id="cm-search-input"
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="e.g. VIT, Noida..."
                    className="cm-input ps-5"
                  />
                  {query && (
                    <button type="button" onClick={() => setQuery('')} className="cm-clear-btn" aria-label="Clear search">
                      <i className="bi bi-x-lg"></i>
                    </button>
                  )}
                </div>
              </div>

              {/* Stream Select */}
              <div className="col-md-6 col-xl-3">
                <label htmlFor="cm-stream-select" className="cm-label d-block mb-2">Stream</label>
                <select
                  id="cm-stream-select"
                  value={stream}
                  onChange={(e) => setStream(e.target.value)}
                  className="form-select cm-select"
                >
                  <option value="All">All Streams</option>
                  {STREAMS.map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Quick Stream Pills */}
            <div className="cm-stream-strip mt-4 pt-3">
              <span className="cm-strip-label">Quick Stream:</span>
              <div className="d-flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setStream('All')}
                  className={`cm-stream-btn ${stream === 'All' ? 'is-selected' : ''}`}
                >
                  All
                </button>
                {STREAMS.map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStream(st)}
                    className={`cm-stream-btn ${stream === st ? 'is-selected' : ''}`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Results Body */}
          <div className="cm-body">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
              <div className="cm-count">
                Showing <strong>{matchedColleges.length}</strong> {matchedColleges.length === 1 ? 'college' : 'colleges'} for <strong>{score}%</strong>
                {stream && stream !== 'All' ? ` in ${stream}` : ''}
              </div>

              {hasCustomFilter && (
                <button type="button" onClick={handleReset} className="cm-reset-btn">
                  <i className="bi bi-arrow-counterclockwise"></i> Reset Filters
                </button>
              )}
            </div>

            {matchedColleges.length > 0 ? (
              <div className="row g-4">
                {matchedColleges.map((college, index) => {
                  const safe = score - (Number(college.minScore) || 50) >= 10;
                  const delayStep = Math.min((index % 3) + 1, 4);

                  return (
                    <div key={college.id} className="col-md-6 col-xl-4">
                      <article className="cm-card h-100 d-flex flex-column" data-anim="fade-up" data-delay={String(delayStep)}>
                        
                        <div className="d-flex justify-content-between align-items-center gap-2 mb-3">
                          <span className={`cm-badge ${safe ? 'bg-safe' : 'bg-fair'}`}>
                            {safe ? '✨ Strong Chance' : '✓ Eligible'}
                          </span>
                          <span className="cm-cutoff">Cutoff {college.minScore}%</span>
                        </div>

                        <h3 className="cm-college-name">{college.name}</h3>
                        <p className="cm-location">
                          <i className="bi bi-geo-alt-fill text-info me-1"></i>
                          {college.city}, {college.state}
                        </p>

                        <div className="cm-meta-box mt-auto">
                          <div className="d-flex justify-content-between mb-2">
                            <span>Avg Package</span>
                            <strong className="text-white">{college.avgPackage}</strong>
                          </div>
                          <div className="d-flex justify-content-between">
                            <span>Scholarship</span>
                            <strong style={{ color: '#34d399' }}>{college.scholarship}</strong>
                          </div>
                        </div>

                        <div className="pt-3">
                          <Link href="/#helpdesk" className="cm-cta">
                            <span>Check Eligibility &amp; Fee</span>
                            <i className="bi bi-arrow-right"></i>
                          </Link>
                        </div>
                      </article>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="cm-empty text-center py-5" data-anim="zoom-in">
                <div className="cm-empty-icon mb-3">
                  <i className="bi bi-search"></i>
                </div>
                <h5 className="fw-bold text-white mb-2">No colleges found</h5>
                <p className="text-light opacity-75 small mb-4">
                  We couldn't find colleges matching <strong>{score}%</strong> in <strong>{region}</strong>.
                  <br />Try lowering the score or clearing filters.
                </p>
                <button
                  type="button"
                  onClick={() => { setRegion('All India Open'); setStream('All'); setQuery(''); setScore(55); }}
                  className="btn btn-primary rounded-pill px-4 fw-semibold border-0"
                  style={{ background: 'linear-gradient(135deg, #6366f1, #d946ef)' }}
                >
                  Show More Campuses
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}