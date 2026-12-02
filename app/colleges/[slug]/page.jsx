'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import BrochureModal from '@/components/colleges/BrochureModal';
import { getCachedColleges, subscribeColleges } from '@/services/collegesDb';
import { optimizeMediaUrl } from '@/services/cloudinaryUpload';
import './CollegeDetail.css';

const FALLBACK_IMG =
  'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1400&q=80';

function extractHighlights(item, collegeName, city, streamLabel, exams, minScore, placementRate) {
  if (Array.isArray(item.highlights) && item.highlights.length > 0) {
    return item.highlights.map((h) => String(h).trim()).filter(Boolean);
  }
  if (typeof item.highlights === 'string' && item.highlights.trim()) {
    const split = item.highlights
      .split(/\r?\n|,/)
      .map((h) => h.trim())
      .filter(Boolean);
    if (split.length > 0) return split;
  }

  return [
    `${collegeName} in ${city} offers ${streamLabel} admissions with minimum ${minScore}% eligibility criteria.`,
    `Accepted entrance & admission pathways: ${exams}.`,
    `Reported placement rate is ${placementRate} with structured career & counseling support.`,
  ];
}

function hydrateCollege(item, idx) {
  const parts = String(item.location || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const city = item.city || parts[0] || 'India';
  const state = item.state || parts[1] || '';
  const streamLabel = (item.stream || item.streamKey || 'General').trim();
  const rank = Number(item.rank) || idx + 1;
  const minScore = Number(item.minScore) || 60;
  const placementRate = item.placementRate || '94%';
  const exams = item.exams || `${streamLabel} Entrance / Merit`;
  const name = item.name || 'Unnamed Institute';

  return {
    id: item.id,
    slug: item.slug || item.id,
    name,
    city,
    state,
    type: item.type || 'Government',
    streamLabel,
    rank,
    nirfBadge: item.nirfBadge || `MIN ${minScore}%`,
    rating: item.rating || '4.8',
    reviews: item.reviews || '280 reviews',
    accreditation: item.accreditation || `MIN SCORE ${minScore}%`,
    firstYearFees: item.firstYearFees || item.fees || '₹2.50 Lakhs',
    avgPackage: item.avgPackage || '₹14.5 LPA',
    highestPackage: item.highestPackage || '₹42.0 LPA',
    placementRate,
    exams,
    description:
      item.description ||
      `${name} (${city}${state ? `, ${state}` : ''}) — ${streamLabel} programs with ${exams} admission route.`,
    highlights: extractHighlights(item, name, city, streamLabel, exams, minScore, placementRate),
    image: optimizeMediaUrl(item.image || FALLBACK_IMG, 1200),
    thumbImage: optimizeMediaUrl(item.image || FALLBACK_IMG, 320),
  };
}

function CollegeDetailContent() {
  const params = useParams();
  const slug = String(params?.slug || '');

  const [rawColleges, setRawColleges] = useState(getCachedColleges);
  const [brochureOpen, setBrochureOpen] = useState(false);

  useEffect(() => subscribeColleges(setRawColleges), []);

  const allColleges = useMemo(
    () => (rawColleges || []).map((c, idx) => hydrateCollege(c, idx)),
    [rawColleges]
  );

  const college = useMemo(() => {
    const key = slug.toLowerCase();
    return (
      allColleges.find(
        (c) => String(c.slug || '').toLowerCase() === key || String(c.id || '').toLowerCase() === key
      ) || null
    );
  }, [allColleges, slug]);

  const relatedColleges = useMemo(() => {
    if (!college) return [];
    const sameStream = allColleges.filter(
      (item) =>
        item.id !== college.id &&
        item.streamLabel.toLowerCase() === college.streamLabel.toLowerCase()
    );
    const others = allColleges.filter((item) => item.id !== college.id);
    return (sameStream.length > 0 ? sameStream : others).slice(0, 3);
  }, [allColleges, college]);

  if (!college) {
    return (
      <section className="college-detail-page py-5" style={{ minHeight: '60vh' }}>
        <div className="container text-center py-5">
          <h1 className="h4 fw-bold mb-2" style={{ color: '#0b2545' }}>
            Institute Details Unavailable
          </h1>
          <p className="text-muted mb-4">
            This college is not published in the live database yet.
          </p>
          <Link href="/colleges" className="college-btn-apply d-inline-block text-decoration-none">
            Back to Colleges Directory
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="college-detail-page" style={{ minHeight: '80vh' }}>
      <div
        className="college-banner-hero"
        style={{ backgroundImage: `url('${college.image}')` }}
      >
        <div className="college-banner-overlay"></div>
      </div>

      <div className="container">
        <div className="college-header-card mb-4">
          <nav aria-label="breadcrumb" className="mb-2">
            <ol className="breadcrumb small mb-0">
              <li className="breadcrumb-item">
                <Link href="/" className="text-decoration-none fw-semibold" style={{ color: '#1d4ed8' }}>
                  Home
                </Link>
              </li>
              <li className="breadcrumb-item">
                <Link href="/colleges" className="text-decoration-none fw-semibold" style={{ color: '#1d4ed8' }}>
                  Colleges in India
                </Link>
              </li>
              <li className="breadcrumb-item active text-truncate" aria-current="page">
                {college.name}
              </li>
            </ol>
          </nav>

          <div className="row g-3 align-items-center">
            <div className="col-lg-8 d-flex flex-column flex-sm-row align-items-sm-start gap-3">
              <div className="college-thumb-box">
                <img
                  src={college.thumbImage}
                  alt={college.name}
                  loading="eager"
                  decoding="async"
                />
              </div>

              <div>
                <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                  <span className="college-pill-nirf">{college.nirfBadge}</span>
                  <span className="college-pill-verified">
                    ★ {college.rating} ({college.reviews})
                  </span>
                  <span className="college-pill-naac">{college.accreditation}</span>
                </div>

                <h1 className="h3 fw-bold mb-1" style={{ color: '#0b2545' }}>
                  {college.name}
                </h1>

                <p className="small text-muted mb-2">
                  <i className="bi bi-geo-alt-fill text-danger me-1"></i>
                  {college.city}{college.state ? `, ${college.state}` : ''} •{' '}
                  <span className="fw-semibold" style={{ color: '#2563eb' }}>
                    {college.type}
                  </span>{' '}
                  • Exams: {college.exams}
                </p>

                <p className="small text-secondary mb-0">{college.description}</p>
              </div>
            </div>

            <div className="col-lg-4 d-flex flex-wrap gap-2 justify-content-lg-end">
              <button type="button" onClick={() => setBrochureOpen(true)} className="college-btn-brochure">
                <i className="bi bi-download me-1"></i>Brochure
              </button>
              <Link href="/compare" className="college-btn-compare">
                Compare
              </Link>
              <Link href="/counseling" className="college-btn-apply text-decoration-none">
                Apply / Counseling
              </Link>
            </div>
          </div>
        </div>

        <div className="college-stat-strip mb-4">
          <div className="row g-0">
            <div className="col-6 col-lg-3 college-stat-cell">
              <div className="college-stat-label">1st Year Fees</div>
              <div className="h5 fw-bold mb-0" style={{ color: '#0b2545' }}>
                {college.firstYearFees}
              </div>
            </div>
            <div className="col-6 col-lg-3 college-stat-cell">
              <div className="college-stat-label">Average Package</div>
              <div className="h5 fw-bold mb-0 text-success">{college.avgPackage}</div>
            </div>
            <div className="col-6 col-lg-3 college-stat-cell">
              <div className="college-stat-label">Highest Package</div>
              <div className="h5 fw-bold mb-0" style={{ color: '#ea580c' }}>
                {college.highestPackage}
              </div>
            </div>
            <div className="col-6 col-lg-3 college-stat-cell">
              <div className="college-stat-label">Placement Rate</div>
              <div className="h5 fw-bold mb-0" style={{ color: '#1d4ed8' }}>
                {college.placementRate}
              </div>
            </div>
          </div>
        </div>

        <div className="row g-4 mb-4">
          <div className="col-lg-8">
            <div className="college-content-card h-100">
              <h2 className="h5 fw-bold mb-3" style={{ color: '#0b2545' }}>
                {college.streamLabel} Highlights &amp; Admissions Overview
              </h2>
              <ul className="list-unstyled mb-0 d-flex flex-column gap-2">
                {college.highlights.map((item) => (
                  <li key={item} className="d-flex align-items-start gap-2 small text-secondary">
                    <i className="bi bi-check-circle-fill text-success mt-1"></i>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="col-lg-4">
            <div className="counseling-sidebar-card h-100 d-flex flex-column">
              <div className="text-center mb-3">
                <div className="counseling-avatar-badge mx-auto mb-2">
                  <i className="bi bi-mortarboard-fill"></i>
                </div>
                <h2 className="h6 fw-bold mb-1" style={{ color: '#0b2545' }}>
                  Need Admission Guidance?
                </h2>
                <p className="small text-muted mb-0">
                  Check cutoff eligibility, fee structure, and scholarship options.
                </p>
              </div>
              <div className="d-grid gap-2 mt-auto">
                <Link href="/predictor" className="counseling-submit-btn text-center text-decoration-none">
                  Check Cutoff Chances
                </Link>
              </div>
            </div>
          </div>
        </div>

        {relatedColleges.length > 0 && (
          <div className="college-content-card">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h2 className="h6 fw-bold mb-0" style={{ color: '#0b2545' }}>
                More {college.streamLabel} Institutes
              </h2>
              <Link href="/colleges" className="small fw-bold text-decoration-none" style={{ color: '#ea580c' }}>
                View All →
              </Link>
            </div>
            <div className="row g-3">
              {relatedColleges.map((item) => (
                <div key={item.id} className="col-md-4">
                  <Link
                    href={`/colleges/${item.slug || item.id}`}
                    className="d-block text-decoration-none border rounded-3 p-3 h-100 bg-white"
                    style={{ borderColor: '#e2e8f0', color: '#0b2545' }}
                  >
                    <div className="small fw-bold text-primary mb-1" style={{ fontSize: '0.72rem' }}>
                      {item.nirfBadge} • {item.city}
                    </div>
                    <div className="fw-bold small mb-2" style={{ color: '#0b2545' }}>
                      {item.name}
                    </div>
                    <div className="d-flex justify-content-between small text-muted">
                      <span>Fees: <strong className="text-dark">{item.firstYearFees}</strong></span>
                      <span>Avg: <strong className="text-success">{item.avgPackage}</strong></span>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <BrochureModal college={brochureOpen ? college : null} onClose={() => setBrochureOpen(false)} />
    </section>
  );
}

export default function CollegeDetailPage() {
  return (
    <Suspense
      fallback={
        <section className="college-detail-page py-5" style={{ minHeight: '80vh' }}>
          <div className="container py-5">
            <div className="placeholder-glow">
              <span className="placeholder col-5 mb-3 d-block"></span>
              <span className="placeholder col-8 mb-2 d-block"></span>
              <span className="placeholder col-12 d-block"></span>
            </div>
          </div>
        </section>
      }
    >
      <CollegeDetailContent />
    </Suspense>
  );
}