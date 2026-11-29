'use client';

import { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import BrochureModal from './BrochureModal';
import './TopRankingCourse.css';

export const TOP_RANKED_COLLEGES = [
  {
    id: 'iit-bombay',
    name: 'Indian Institute of Technology Bombay (IIT Bombay)',
    city: 'Mumbai',
    state: 'Maharashtra',
    type: 'Government',
    streamKey: 'Engineering',
    streamLabel: 'B.Tech / Engineering',
    nirfBadge: 'NIRF #3',
    rating: '4.8',
    reviews: '428 reviews',
    accreditation: 'INSTITUTE OF NATIONAL IMPORTANCE',
    firstYearFees: '₹2.28 Lakhs',
    avgPackage: '₹23.5 LPA',
    highestPackage: '₹2.05 Crore/yr',
    placementRate: '96%',
    exams: 'JEE Advanced, GATE, CEED',
    grad: 'linear-gradient(135deg, #1d4ed8 0%, #0ea5e9 100%)',
    image:
      'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'iit-delhi',
    name: 'Indian Institute of Technology Delhi (IIT Delhi)',
    city: 'Delhi NCR',
    state: 'Delhi',
    type: 'Government',
    streamKey: 'Engineering',
    streamLabel: 'B.Tech / Engineering',
    nirfBadge: 'NIRF #2',
    rating: '4.8',
    reviews: '395 reviews',
    accreditation: 'INSTITUTE OF NATIONAL IMPORTANCE',
    firstYearFees: '₹2.25 Lakhs',
    avgPackage: '₹22.8 LPA',
    highestPackage: '₹2.00 Crore/yr',
    placementRate: '95%',
    exams: 'JEE Advanced, GATE, CAT',
    grad: 'linear-gradient(135deg, #0d9488 0%, #2563eb 100%)',
    image:
      'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'iim-ahmedabad',
    name: 'Indian Institute of Management Ahmedabad (IIM A)',
    city: 'Ahmedabad',
    state: 'Gujarat',
    type: 'Government',
    streamKey: 'Management',
    streamLabel: 'MBA / PGDM',
    nirfBadge: 'NIRF #1',
    rating: '4.9',
    reviews: '310 reviews',
    accreditation: 'EQUIS & AACSB ACCREDITED',
    firstYearFees: '₹12.50 Lakhs',
    avgPackage: '₹34.36 LPA',
    highestPackage: '₹1.15 Crore/yr',
    placementRate: '100%',
    exams: 'CAT, GMAT',
    grad: 'linear-gradient(135deg, #7c3aed 0%, #f97316 100%)',
    image:
      'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'aiims-delhi',
    name: 'All India Institute of Medical Sciences (AIIMS New Delhi)',
    city: 'Delhi NCR',
    state: 'Delhi',
    type: 'Government',
    streamKey: 'Medical',
    streamLabel: 'MBBS / Pharmacy',
    nirfBadge: 'NIRF #1',
    rating: '4.9',
    reviews: '512 reviews',
    accreditation: 'INI & NMC APPROVED',
    firstYearFees: '₹1,628',
    avgPackage: '₹18.0 LPA',
    highestPackage: '₹40.0 LPA',
    placementRate: '99%',
    exams: 'NEET UG, INI-CET',
    grad: 'linear-gradient(135deg, #e11d48 0%, #f97316 100%)',
    image:
      'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'nlsiu-bengaluru',
    name: 'National Law School of India University (NLSIU)',
    city: 'Bengaluru',
    state: 'Karnataka',
    type: 'Government',
    streamKey: 'Law',
    streamLabel: 'BA LLB / Law',
    nirfBadge: 'NIRF #1 LAW',
    rating: '4.7',
    reviews: '218 reviews',
    accreditation: 'BCI & NAAC A+ APPROVED',
    firstYearFees: '₹3.45 Lakhs',
    avgPackage: '₹16.5 LPA',
    highestPackage: '₹42.0 LPA',
    placementRate: '97%',
    exams: 'CLAT UG, CLAT PG',
    grad: 'linear-gradient(135deg, #0f766e 0%, #0284c7 100%)',
    image:
      'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=900&q=80',
  },
];

const STREAM_FILTERS = [
  { key: 'All', label: 'All Top Institutions', icon: 'bi-fire' },
  { key: 'Engineering', label: 'Engineering (B.Tech)', icon: 'bi-cpu' },
  { key: 'Management', label: 'Management (MBA)', icon: 'bi-briefcase' },
  { key: 'Medical', label: 'Medical (MBBS)', icon: 'bi-heart-pulse' },
  { key: 'Law', label: 'Law (LLB)', icon: 'bi-journal-check' },
];

function normalizeColleges(sourceColleges) {
  if (!Array.isArray(sourceColleges) || sourceColleges.length === 0) {
    return TOP_RANKED_COLLEGES;
  }

  return sourceColleges.map((item, idx) => {
    const fallback = TOP_RANKED_COLLEGES[idx % TOP_RANKED_COLLEGES.length];
    const streamText = item.stream || fallback.streamLabel;
    let streamKey = fallback.streamKey;
    if (streamText.toLowerCase().includes('b.tech') || streamText.toLowerCase().includes('eng')) {
      streamKey = 'Engineering';
    } else if (streamText.toLowerCase().includes('mba') || streamText.toLowerCase().includes('mgmt')) {
      streamKey = 'Management';
    } else if (streamText.toLowerCase().includes('mbbs') || streamText.toLowerCase().includes('med')) {
      streamKey = 'Medical';
    } else if (streamText.toLowerCase().includes('law') || streamText.toLowerCase().includes('llb')) {
      streamKey = 'Law';
    }

    return {
      id: item.id || `col-${idx}`,
      name: item.name || fallback.name,
      city: item.city || fallback.city,
      state: item.state || fallback.state,
      type: item.type || 'UGC Approved',
      streamKey,
      streamLabel: streamText,
      nirfBadge: item.badge || fallback.nirfBadge,
      rating: item.rating || fallback.rating,
      reviews: item.reviews || fallback.reviews,
      accreditation: item.accreditation || fallback.accreditation,
      firstYearFees: item.annualFee || fallback.firstYearFees,
      avgPackage: item.avgPackage || fallback.avgPackage,
      highestPackage: item.highestPackage || fallback.highestPackage,
      placementRate: item.placementRate || fallback.placementRate,
      exams: item.exams || fallback.exams,
      grad: item.grad || fallback.grad,
      image: item.image || fallback.image,
    };
  });
}

export default function TopRankingCourse({ colleges = [] }) {
  const [activeStream, setActiveStream] = useState('All');
  const [compareIds, setCompareIds] = useState([]);
  const [selectedBrochureCollege, setSelectedBrochureCollege] = useState(null);
  const trackRef = useRef(null);

  const items = useMemo(() => normalizeColleges(colleges), [colleges]);

  const filteredColleges = useMemo(() => {
    if (activeStream === 'All') return items;
    return items.filter((c) => c.streamKey === activeStream);
  }, [items, activeStream]);

  function slideTrack(direction) {
    if (!trackRef.current) return;
    const distance = direction === 'next' ? 340 : -340;
    trackRef.current.scrollBy({ left: distance, behavior: 'smooth' });
  }

  function toggleCompare(id) {
    setCompareIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  return (
    <section className="ranked-colleges-section" data-anim="fade-up">
      <div className="container-fluid">
        <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-3">
          <div className="ranked-section-bar">
            <h2 className="fw-bold mb-1" style={{ color: '#0b2545' }} data-anim="heading-down">
              Top Ranked Colleges in India
            </h2>
            <p className="text-muted small mb-0" data-anim="subtitle-up">
              Slide to explore top institutions, placements, fees &amp; entrance exams
            </p>
          </div>

          <div className="d-flex align-items-center gap-2">
            {compareIds.length > 0 && (
              <Link
                href="/compare"
                className="btn btn-sm rounded-pill px-3 fw-bold"
                style={{ backgroundColor: '#eab308', color: '#0b2545' }}
              >
                Compare ({compareIds.length})
              </Link>
            )}
            <button
              type="button"
              onClick={() => slideTrack('prev')}
              className="ranked-nav-btn"
              aria-label="Previous colleges"
            >
              <i className="bi bi-chevron-left"></i>
            </button>
            <button
              type="button"
              onClick={() => slideTrack('next')}
              className="ranked-nav-btn"
              aria-label="Next colleges"
            >
              <i className="bi bi-chevron-right"></i>
            </button>
            <Link
              href="/colleges"
              className="text-decoration-none fw-bold small ms-2"
              style={{ color: '#1d4ed8', whiteSpace: 'nowrap' }}
            >
              View All Colleges &gt;
            </Link>
          </div>
        </div>

        <div className="ranked-filter-strip mb-4">
          {STREAM_FILTERS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveStream(tab.key)}
              className={`ranked-stream-pill ${activeStream === tab.key ? 'active' : ''}`}
            >
              <i className={`bi ${tab.icon} me-1`}></i>
              {tab.label}
            </button>
          ))}
        </div>

        <div ref={trackRef} className="ranked-carousel-viewport">
          {filteredColleges.map((col, idx) => {
            const isChecked = compareIds.includes(col.id);
            return (
              <article
                key={`${activeStream}-${col.id}`}
                className="ranked-college-card"
                style={{ animationDelay: `${Math.min(idx * 0.06, 0.25)}s` }}
              >
                <div
                  className="ranked-media-box"
                  style={{ '--card-grad': col.grad }}
                >
                  <img src={col.image} alt={col.name} loading="lazy" />
                  <span className="ranked-nirf-badge">{col.nirfBadge}</span>
                  <span className="ranked-pkg-chip">
                    <i className="bi bi-lightning-charge-fill me-1"></i>
                    {col.highestPackage}
                  </span>
                </div>

                <div className="p-3 d-flex flex-column flex-grow-1">
                  <div className="small text-muted mb-1" style={{ fontSize: '0.73rem' }}>
                    <i className="bi bi-geo-alt-fill text-danger me-1"></i>
                    {col.city}, {col.state} •{' '}
                    <span className="fw-semibold" style={{ color: '#1d4ed8' }}>
                      {col.type}
                    </span>
                  </div>

                  <h6
                    className="fw-bold mb-2"
                    style={{
                      color: '#0b2545',
                      minHeight: '40px',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                    }}
                  >
                    {col.name}
                  </h6>

                  <div className="ranked-rating-strip mb-3">
                    <div className="d-flex align-items-center gap-2">
                      <span className="ranked-score-box">
                        <i className="bi bi-star-fill me-1"></i>
                        {col.rating}
                      </span>
                      <span className="small text-muted" style={{ fontSize: '0.72rem' }}>
                        ({col.reviews})
                      </span>
                    </div>
                    <span
                      className="fw-bold text-uppercase text-end"
                      style={{ fontSize: '0.64rem', color: '#1e40af', maxWidth: '120px' }}
                    >
                      {col.accreditation}
                    </span>
                  </div>

                  <div className="ranked-metrics-grid mb-2">
                    <div>
                      <div className="ranked-metric-label">1st Year Fees</div>
                      <div className="ranked-metric-val">{col.firstYearFees}</div>
                    </div>
                    <div>
                      <div className="ranked-metric-label">Avg Package</div>
                      <div className="ranked-metric-val text-success">{col.avgPackage}</div>
                    </div>
                    <div>
                      <div className="ranked-metric-label">Highest Package</div>
                      <div className="ranked-metric-val" style={{ color: '#ea580c' }}>
                        {col.highestPackage}
                      </div>
                    </div>
                    <div>
                      <div className="ranked-metric-label">Placement %</div>
                      <div className="ranked-metric-val">{col.placementRate}</div>
                    </div>
                  </div>

                  <div className="small text-muted mb-2 text-truncate" style={{ fontSize: '0.72rem' }}>
                    <i className="bi bi-journal-text me-1 text-primary"></i>
                    <strong>Exams:</strong> {col.exams}
                  </div>

                  <div className="form-check mb-3">
                    <input
                      id={`cmp-${col.id}`}
                      type="checkbox"
                      className="form-check-input"
                      checked={isChecked}
                      onChange={() => toggleCompare(col.id)}
                    />
                    <label
                      htmlFor={`cmp-${col.id}`}
                      className="form-check-label small text-secondary"
                      style={{ fontSize: '0.76rem' }}
                    >
                      Add to Compare
                    </label>
                  </div>

                  <div className="mt-auto d-flex gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedBrochureCollege(col)}
                      className="ranked-btn-brochure flex-fill"
                    >
                      <i className="bi bi-download me-1"></i>Brochure
                    </button>
                    <Link
                      href={`/colleges/${col.id}`}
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
      </div>

      <BrochureModal
        college={selectedBrochureCollege}
        onClose={() => setSelectedBrochureCollege(null)}
      />
    </section>
  );
}