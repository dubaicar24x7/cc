'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import BrochureModal from './BrochureModal';
import { getCachedColleges, subscribeColleges } from '@/services/collegesDb';
import { optimizeMediaUrl } from '@/services/cloudinaryUpload';
import './TopRankingCourse.css';

const DEFAULT_IMG =
  'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=900&q=80';

const CARD_GRADS = [
  'linear-gradient(135deg, #1d4ed8 0%, #0ea5e9 100%)',
  'linear-gradient(135deg, #7c3aed 0%, #f97316 100%)',
  'linear-gradient(135deg, #0d9488 0%, #2563eb 100%)',
  'linear-gradient(135deg, #e11d48 0%, #f97316 100%)',
];

export default function TopRankingCourse() {
  const [colleges, setColleges] = useState([]);
  const [activeStream, setActiveStream] = useState('All');
  const [selectedBrochureCollege, setSelectedBrochureCollege] = useState(null);
  const trackRef = useRef(null);

  useEffect(() => {
    const cached = getCachedColleges();
    if (cached.length > 0) {
      setColleges(cached);
    }
    return subscribeColleges(setColleges);
  }, []);

  const streams = useMemo(() => {
    const unique = [
      ...new Set(colleges.map((c) => (c.stream || '').trim()).filter(Boolean)),
    ];
    return ['All', ...unique];
  }, [colleges]);

  const filtered = useMemo(() => {
    if (activeStream === 'All') return colleges;
    return colleges.filter((c) => (c.stream || '').trim() === activeStream);
  }, [colleges, activeStream]);

  function slideTrack(dir) {
    trackRef.current?.scrollBy({
      left: dir === 'next' ? 344 : -344,
      behavior: 'smooth',
    });
  }

  return (
    <section className="ranked-colleges-section" data-anim="fade-up">
      <div className="container-fluid position-relative" style={{ zIndex: 1 }}>
        <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-3">
          <div className="ranked-section-bar">
            <h2 className="fw-bold mb-1 text-white">Colleges Published by Admin</h2>
            <p className="small mb-0" style={{ color: '#94a3b8' }}>
              Live realtime database feed
            </p>
          </div>

          <div className="d-flex align-items-center gap-2">
            <button
              type="button"
              onClick={() => slideTrack('prev')}
              className="ranked-nav-btn"
              aria-label="Prev"
            >
              <i className="bi bi-chevron-left"></i>
            </button>
            <button
              type="button"
              onClick={() => slideTrack('next')}
              className="ranked-nav-btn"
              aria-label="Next"
            >
              <i className="bi bi-chevron-right"></i>
            </button>
            <Link
              href="/colleges"
              className="text-decoration-none fw-bold small ms-2"
              style={{ color: '#fb923c' }}
            >
              View All &gt;
            </Link>
          </div>
        </div>

        <div className="ranked-filter-strip mb-4">
          {streams.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setActiveStream(st)}
              className={`ranked-stream-pill ${activeStream === st ? 'active' : ''}`}
            >
              {st === 'All' ? 'All Colleges' : st}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div
            className="p-4 rounded-3 text-center small"
            style={{
              color: '#94a3b8',
              border: '1px solid rgba(255,255,255,0.1)',
            }}
          >
            No colleges in database yet. Add colleges from Admin Dashboard.
          </div>
        ) : (
          <div ref={trackRef} className="ranked-carousel-viewport">
            {filtered.map((col, idx) => {
              const slug = col.slug || col.id;
              const imgSrc = optimizeMediaUrl(col.image || DEFAULT_IMG, 800);
              const badgeText = col.nirfBadge || col.stream || 'General';
              const pkgText = col.highestPackage || `Min ${col.minScore ?? 50}%`;
              const feesText = col.fees || col.firstYearFees || '—';

              return (
                <article key={col.id} className="ranked-college-card">
                  <div
                    className="ranked-media-box"
                    style={{
                      '--card-grad': CARD_GRADS[idx % CARD_GRADS.length],
                    }}
                  >
                    <img
                      src={imgSrc}
                      alt={col.name}
                      loading="lazy"
                      decoding="async"
                    />
                    <span className="ranked-nirf-badge">{badgeText}</span>
                    <span className="ranked-pkg-chip">{pkgText}</span>
                  </div>

                  <div className="p-3 d-flex flex-column flex-grow-1">
                    <div
                      className="small mb-1"
                      style={{ fontSize: '0.73rem', color: '#94a3b8' }}
                    >
                      <i
                        className="bi bi-geo-alt-fill me-1"
                        style={{ color: '#fb7185' }}
                      ></i>
                      {col.location || 'India'}
                    </div>

                    <h6 className="fw-bold mb-2 text-white">{col.name}</h6>

                    <div className="ranked-metrics-grid mb-3">
                      <div>
                        <div className="ranked-metric-label">Annual Fees</div>
                        <div className="ranked-metric-val">{feesText}</div>
                      </div>
                      <div>
                        <div className="ranked-metric-label">Avg Package</div>
                        <div
                          className="ranked-metric-val"
                          style={{ color: '#34d399' }}
                        >
                          {col.avgPackage || `${col.minScore ?? 50}% Min`}
                        </div>
                      </div>
                    </div>

                    <div className="mt-auto d-flex gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedBrochureCollege(col)}
                        className="ranked-btn-brochure flex-fill"
                      >
                        Brochure
                      </button>
                      <Link
                        href={`/colleges/${slug}`}
                        className="ranked-btn-details flex-fill"
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <BrochureModal
        college={selectedBrochureCollege}
        onClose={() => setSelectedBrochureCollege(null)}
      />
    </section>
  );
}