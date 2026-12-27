'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import BrochureModal from './BrochureModal';
import { getCachedColleges, subscribeColleges } from '@/services/collegesDb';
import { optimizeMediaUrl } from '@/services/cloudinaryUpload';
import './TopRankingCourse.css';

const DEFAULT_IMG =
  'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=900&q=80';

const NAV = [
  { dir: 'prev', icon: 'bi-chevron-left', label: 'Previous colleges', cls: 'top-collge-nav-btn--ghost' },
  { dir: 'next', icon: 'bi-chevron-right', label: 'Next colleges', cls: 'top-collge-nav-btn--solid' },
];

export default function TopRankingCourse() {
  const [colleges, setColleges] = useState([]);
  const [brochureCollege, setBrochureCollege] = useState(null);
  const trackRef = useRef(null);

  useEffect(() => {
    const cached = getCachedColleges();
    if (cached.length) setColleges(cached);
    return subscribeColleges(setColleges);
  }, []);

  const slideTrack = (dir) => {
    trackRef.current?.scrollBy({
      left: dir === 'next' ? 344 : -344,
      behavior: 'smooth',
    });
  };

  return (
    <section className="top-collge-section py-4 py-md-5" data-anim="fade-up">
      <div className="container px-0 px-lg-3">
        <div className="top-collge-header px-3 px-lg-0 mb-3 mb-md-4">
          <div>
            <h2 className="h3 fw-bold top-collge-heading mb-1">All Colleges</h2>
            <p className="top-collge-subtitle mb-0">
              Compare annual fees, placements, and brochures at a glance
            </p>
          </div>

          <div className="top-collge-header-right">
            <div className="d-flex align-items-center gap-2">
              {NAV.map(({ dir, icon, label, cls }) => (
                <button
                  key={dir}
                  type="button"
                  onClick={() => slideTrack(dir)}
                  className={`btn rounded-circle top-collge-nav-btn ${cls}`}
                  aria-label={label}
                >
                  <i className={`bi ${icon}`} aria-hidden="true" />
                </button>
              ))}
            </div>
            <Link href="/colleges" className="top-collge-view-all">
              View All <i className="bi bi-arrow-right" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {colleges.length === 0 ? (
          <div className="top-collge-card p-5 text-center text-secondary small mx-3 mx-lg-auto">
            No colleges found.
          </div>
        ) : (
          <div ref={trackRef} className="top-collge-track">
            {colleges.map((col) => {
              const slug = col.slug || col.id;
              const badge = col.nirfBadge || col.stream || 'General';
              const pkg = col.highestPackage || `Min ${col.minScore ?? 50}%`;
              const fees = col.fees || col.firstYearFees || '—';
              const avgPkg = col.avgPackage || `${col.minScore ?? 50}% Min`;

              return (
                <article key={col.id} className="card top-collge-card overflow-hidden">
                  <div className="position-relative top-collge-media">
                    <Link href={`/colleges/${slug}`} className="d-block h-100">
                      <img
                        src={optimizeMediaUrl(col.image || DEFAULT_IMG, 800)}
                        alt={col.name}
                        className="w-100 h-100 object-fit-cover"
                        loading="lazy"
                        decoding="async"
                      />
                    </Link>
                    <span className="badge top-collge-badge top-collge-badge--rank position-absolute top-0 start-0 m-3">
                      {badge}
                    </span>
                    <span className="badge top-collge-badge top-collge-badge--pkg position-absolute bottom-0 end-0 m-3">
                      {pkg}
                    </span>
                  </div>

                  <div className="card-body d-flex flex-column p-3 p-sm-4">
                    <div className="d-flex align-items-center gap-1 text-secondary small mb-1">
                      <i className="bi bi-geo-alt-fill top-collge-pin" aria-hidden="true" />
                      <span className="text-truncate">{col.location || 'India'}</span>
                    </div>

                    <h3 className="card-title fs-6 fw-bold mb-3 top-collge-title">
                      <Link href={`/colleges/${slug}`} className="text-decoration-none">
                        {col.name}
                      </Link>
                    </h3>

                    <div className="row g-2 mb-3">
                      <div className="col-6">
                        <div className="p-2 rounded-2 h-100 top-collge-metric top-collge-metric--neutral">
                          <div className="text-uppercase fw-bold top-collge-label">Annual Fees</div>
                          <div className="fw-bold small mt-1">{fees}</div>
                        </div>
                      </div>
                      <div className="col-6">
                        <div className="p-2 rounded-2 h-100 top-collge-metric top-collge-metric--yellow">
                          <div className="text-uppercase fw-bold top-collge-label">Avg Package</div>
                          <div className="fw-bold small mt-1">{avgPkg}</div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-auto d-flex gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setBrochureCollege(col)}
                        className="btn top-collge-btn top-collge-btn--yellow flex-fill"
                      >
                        Brochure
                      </button>
                      <Link
                        href={`/colleges/${slug}`}
                        className="btn top-collge-btn top-collge-btn--blue flex-fill"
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

      <BrochureModal college={brochureCollege} onClose={() => setBrochureCollege(null)} />
    </section>
  );
}