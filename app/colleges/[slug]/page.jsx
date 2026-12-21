'use client';

import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import BrochureModal from '@/components/colleges/BrochureModal';
import { getCachedColleges, subscribeColleges } from '@/services/collegesDb';
import { optimizeMediaUrl } from '@/services/cloudinaryUpload';
import './CollegeDetail.css';

const FALLBACK_IMG =
  'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1200&q=80';

function getImages(item) {
  if (Array.isArray(item?.images) && item.images.length) {
    return item.images.map((u) => String(u).trim()).filter(Boolean);
  }
  if (item?.image) return [String(item.image).trim()];
  return [FALLBACK_IMG];
}

function extractHighlights(item, name, city, stream, exams, minScore, placementRate) {
  if (Array.isArray(item?.highlights) && item.highlights.length > 0) {
    const clean = item.highlights.map((h) => String(h).trim()).filter(Boolean);
    if (clean.length > 0) return clean;
  }
  if (typeof item?.highlights === 'string' && item.highlights.trim()) {
    const split = item.highlights
      .split(/\r?\n|,|\|/)
      .map((h) => h.trim())
      .filter(Boolean);
    if (split.length > 0) return split;
  }
  return [
    `${name} (${city}) offers ${stream} admissions with minimum ${minScore}% eligibility criteria.`,
    `Accepted entrance & admission pathways: ${exams}.`,
    `Reported placement rate is ${placementRate} with career & counseling support.`,
  ];
}

function hydrateCollege(item, idx) {
  const parts = String(item.location || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const name = item.name || 'Unnamed Institute';
  const city = item.city || parts[0] || 'India';
  const state = item.state || parts[1] || '';
  const streamLabel = (item.stream || item.streamKey || 'General').trim();
  const minScore = Number(item.minScore) || 60;
  const placementRate = item.placementRate || '92%';
  const exams = item.exams || `${streamLabel} Entrance / Merit`;
  const images = getImages(item);

  return {
    id: item.id,
    slug: item.slug || item.id,
    name,
    city,
    state,
    location: item.location || [city, state].filter(Boolean).join(', '),
    type: item.type || 'Government',
    streamLabel,
    rank: Number(item.rank) || idx + 1,
    nirfBadge: item.nirfBadge || `MIN ${minScore}%`,
    rating: item.rating || '4.7',
    reviews: item.reviews || '240 reviews',
    accreditation: item.accreditation || `MIN SCORE ${minScore}%`,
    minScore,
    firstYearFees: item.firstYearFees || item.fees || '₹2.50 Lakhs',
    avgPackage: item.avgPackage || '₹12.5 LPA',
    highestPackage: item.highestPackage || '₹32.0 LPA',
    placementRate,
    exams,
    description:
      item.description ||
      `${name} (${city}${state ? `, ${state}` : ''}) offers ${streamLabel} programs through ${exams}.`,
    highlights: extractHighlights(item, name, city, streamLabel, exams, minScore, placementRate),
    hidden: Boolean(item.hidden),
    images,
    image: optimizeMediaUrl(images[0], 1200),
    thumbImage: optimizeMediaUrl(images[0], 320),
  };
}

function CollegeDetailContent() {
  const { slug } = useParams() || {};
  const [rawColleges, setRawColleges] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [brochureOpen, setBrochureOpen] = useState(false);
  const [previewIndex, setPreviewIndex] = useState(null);
  const [mobilePhotoIdx, setMobilePhotoIdx] = useState(0);
  const touchStartX = useRef(null);

  useEffect(() => {
    const cached = getCachedColleges();
    if (cached.length > 0) {
      setRawColleges(cached);
      setLoaded(true);
    }
    return subscribeColleges((list) => {
      setRawColleges(list);
      setLoaded(true);
    });
  }, []);

  const allColleges = useMemo(
    () =>
      (rawColleges || [])
        .filter((c) => !c.hidden)
        .map((c, idx) => hydrateCollege(c, idx)),
    [rawColleges]
  );

  const college = useMemo(() => {
    const key = String(slug || '').toLowerCase();
    return (
      allColleges.find(
        (c) =>
          String(c.slug || '').toLowerCase() === key ||
          String(c.id || '').toLowerCase() === key
      ) || null
    );
  }, [allColleges, slug]);

  useEffect(() => {
    setMobilePhotoIdx(0);
  }, [slug]);

useEffect(() => {
  if (previewIndex === null) return;
  const total = college?.images?.length || 0;
  if (!total) return;

  const prevOverflow = document.body.style.overflow;
  document.body.style.overflow = 'hidden';

  const onKey = (e) => {
    if (e.key === 'Escape') setPreviewIndex(null);
    if (e.key === 'ArrowRight') {
      setPreviewIndex((i) => (i === null ? 0 : (i + 1) % total));
    }
    if (e.key === 'ArrowLeft') {
      setPreviewIndex((i) => (i === null ? 0 : (i - 1 + total) % total));
    }
  };

  window.addEventListener('keydown', onKey);
  return () => {
    document.body.style.overflow = prevOverflow;
    window.removeEventListener('keydown', onKey);
  };
}, [previewIndex, college]);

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

  const goPrev = () => {
    const total = college?.images?.length || 0;
    if (!total) return;
    setPreviewIndex((i) => (i === null ? 0 : (i - 1 + total) % total));
  };

  const goNext = () => {
    const total = college?.images?.length || 0;
    if (!total) return;
    setPreviewIndex((i) => (i === null ? 0 : (i + 1) % total));
  };

  if (!loaded) {
    return (
      <section className="college-detail-page py-5" style={{ minHeight: '70vh' }}>
        <div className="container py-5">
          <div className="placeholder-glow">
            <span className="placeholder col-5 mb-3 d-block rounded" />
            <span className="placeholder col-8 mb-2 d-block rounded" />
            <span className="placeholder col-12 d-block rounded" style={{ height: 180 }} />
          </div>
        </div>
      </section>
    );
  }

  if (!college) {
    return (
      <section className="college-detail-page py-5 text-center" style={{ minHeight: '60vh' }}>
        <div className="container py-5">
          <h1 className="h4 fw-bold mb-2" style={{ color: '#0b2545' }}>
            Institute Details Unavailable
          </h1>
          <p className="text-muted small mb-4">
            This college is hidden or not published in the live database yet.
          </p>
          <Link href="/colleges" className="college-btn-apply d-inline-block text-decoration-none">
            Back to Colleges Directory
          </Link>
        </div>
      </section>
    );
  }

  const activePhoto = previewIndex !== null ? college.images[previewIndex] : null;
  const mobilePhoto = college.images[mobilePhotoIdx] || college.images[0];

  return (
    <section className="college-detail-page pb-5" style={{ minHeight: '80vh' }}>
      <div
        className="college-banner-hero"
        style={{ backgroundImage: `url('${college.image}')` }}
      >
        <div className="college-banner-overlay" />
      </div>

      <div className="container">
        {/* Header Card */}
        <div className="college-header-card mb-3 mb-md-4 rounded-4">
          <nav aria-label="breadcrumb" className="mb-2 d-none d-md-block">
            <ol className="breadcrumb small mb-0">
              <li className="breadcrumb-item">
                <Link href="/" className="text-decoration-none fw-semibold" style={{ color: '#1d4ed8' }}>
                  Home
                </Link>
              </li>
              <li className="breadcrumb-item">
                <Link href="/colleges" className="text-decoration-none fw-semibold" style={{ color: '#1d4ed8' }}>
                  Colleges
                </Link>
              </li>
              <li className="breadcrumb-item active text-truncate" aria-current="page">
                {college.name}
              </li>
            </ol>
          </nav>

          <div className="row g-3 align-items-center">
            <div className="col-lg-8 d-flex flex-column flex-sm-row align-items-sm-start gap-3">
              <div className="college-thumb-box flex-shrink-0 rounded-3 overflow-hidden shadow-sm">
                <img
                  src={college.thumbImage}
                  alt={college.name}
                  loading="eager"
                  decoding="async"
                />
              </div>

              <div className="min-w-0">
                <div className="d-flex flex-wrap align-items-center gap-1 gap-sm-2 mb-2">
                  <span className="college-pill-nirf">{college.nirfBadge}</span>
                  <span className="college-pill-verified">
                    ★ {college.rating} ({college.reviews})
                  </span>
                  <span className="college-pill-naac d-none d-sm-inline-flex">
                    {college.accreditation}
                  </span>
                </div>

                <h1 className="h4 h3-md fw-bold mb-1" style={{ color: '#0b2545' }}>
                  {college.name}
                </h1>

                <p className="small text-muted mb-2">
                  <i className="bi bi-geo-alt-fill text-danger me-1" />
                  {college.city}
                  {college.state ? `, ${college.state}` : ''} •{' '}
                  <span className="fw-semibold" style={{ color: '#2563eb' }}>
                    {college.type}
                  </span>{' '}
                  • {college.streamLabel}
                </p>

                <p className="small text-secondary mb-0">{college.description}</p>
              </div>
            </div>

            <div className="col-lg-4 d-flex flex-wrap gap-2 justify-content-lg-end">
              <button
                type="button"
                onClick={() => setBrochureOpen(true)}
                className="college-btn-brochure rounded-pill px-3"
              >
                <i className="bi bi-download me-1" />
                Brochure
              </button>
              <Link href="/compare" className="college-btn-compare rounded-pill px-3">
                Compare
              </Link>
              <Link href="/counseling" className="college-btn-apply rounded-pill px-4 text-decoration-none">
                Apply
              </Link>
            </div>
          </div>
        </div>

        {/* Stat Strip */}
        <div className="college-stat-strip mb-3 mb-md-4 rounded-4 overflow-hidden">
          <div className="row g-0">
            <div className="col-6 col-lg-3 college-stat-cell">
              <div className="college-stat-label">1st Year Fees</div>
              <div className="h6 h5-md fw-bold mb-0" style={{ color: '#0b2545' }}>
                {college.firstYearFees}
              </div>
            </div>
            <div className="col-6 col-lg-3 college-stat-cell">
              <div className="college-stat-label">Average Package</div>
              <div className="h6 h5-md fw-bold mb-0 text-success">{college.avgPackage}</div>
            </div>
            <div className="col-6 col-lg-3 college-stat-cell">
              <div className="college-stat-label">Highest Package</div>
              <div className="h6 h5-md fw-bold mb-0" style={{ color: '#ea580c' }}>
                {college.highestPackage}
              </div>
            </div>
            <div className="col-6 col-lg-3 college-stat-cell">
              <div className="college-stat-label">Placement Rate</div>
              <div className="h6 h5-md fw-bold mb-0" style={{ color: '#1d4ed8' }}>
                {college.placementRate}
              </div>
            </div>
          </div>
        </div>

        {/* Quick Info Chips Card */}
        <div className="college-content-card mb-3 mb-md-4 rounded-4">
          <h2 className="h6 fw-bold mb-3 d-flex align-items-center gap-2" style={{ color: '#0b2545' }}>
            <i className="bi bi-info-circle-fill text-primary" />
            Institute Overview
          </h2>
          <div className="row g-2 g-md-3 small">
            <div className="col-6 col-md-4 col-lg-3">
              <div className="p-2 px-3 rounded-3 bg-light border h-100">
                <div className="text-muted" style={{ fontSize: '0.72rem' }}>Stream</div>
                <div className="fw-semibold text-dark">{college.streamLabel}</div>
              </div>
            </div>
            <div className="col-6 col-md-4 col-lg-3">
              <div className="p-2 px-3 rounded-3 bg-light border h-100">
                <div className="text-muted" style={{ fontSize: '0.72rem' }}>Type</div>
                <div className="fw-semibold text-dark">{college.type}</div>
              </div>
            </div>
            <div className="col-6 col-md-4 col-lg-3">
              <div className="p-2 px-3 rounded-3 bg-light border h-100">
                <div className="text-muted" style={{ fontSize: '0.72rem' }}>Min Eligibility</div>
                <div className="fw-semibold text-dark">{college.minScore}%</div>
              </div>
            </div>
            <div className="col-6 col-md-4 col-lg-3">
              <div className="p-2 px-3 rounded-3 bg-light border h-100">
                <div className="text-muted" style={{ fontSize: '0.72rem' }}>Accreditation</div>
                <div className="fw-semibold text-dark">{college.accreditation}</div>
              </div>
            </div>
            <div className="col-12 col-md-6">
              <div className="p-2 px-3 rounded-3 bg-light border h-100">
                <div className="text-muted" style={{ fontSize: '0.72rem' }}>Location</div>
                <div className="fw-semibold text-dark">{college.location}</div>
              </div>
            </div>
            <div className="col-12 col-md-6">
              <div className="p-2 px-3 rounded-3 bg-light border h-100">
                <div className="text-muted" style={{ fontSize: '0.72rem' }}>Accepted Exams</div>
                <div className="fw-semibold text-dark">{college.exams}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Campus Photos: PC me saari open grid, Mobile me clean single slide + swipe */}
        <div className="college-content-card mb-3 mb-md-4 rounded-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h2 className="h6 fw-bold mb-0 d-flex align-items-center gap-2" style={{ color: '#0b2545' }}>
              <i className="bi bi-images text-primary" />
              Campus Photos ({college.images.length})
            </h2>
            <span className="small text-muted d-none d-md-inline">Click any photo to zoom</span>
            <span className="small text-muted d-md-none">Tap to open</span>
          </div>

          {/* Mobile: Clean single photo (swipeable) */}
          <div className="d-md-none">
            <button
              type="button"
              onClick={() => setPreviewIndex(mobilePhotoIdx)}
              onTouchStart={(e) => {
                touchStartX.current = e.touches?.[0]?.clientX ?? null;
              }}
              onTouchEnd={(e) => {
                const endX = e.changedTouches?.[0]?.clientX ?? null;
                if (touchStartX.current === null || endX === null) return;
                const delta = endX - touchStartX.current;
                touchStartX.current = null;
                if (Math.abs(delta) < 35) return;
                const total = college.images.length;
                if (delta < 0) setMobilePhotoIdx((i) => (i + 1) % total);
                else setMobilePhotoIdx((i) => (i - 1 + total) % total);
              }}
              className="p-0 border rounded-4 overflow-hidden w-100 bg-light d-block"
              style={{ height: 220, borderColor: '#e2e8f0' }}
              aria-label="Open campus photo"
            >
              <img
                src={optimizeMediaUrl(mobilePhoto, 900)}
                alt={`${college.name} photo`}
                loading="eager"
                decoding="async"
                className="w-100 h-100 object-fit-cover"
              />
            </button>

            {college.images.length > 1 && (
              <div className="d-flex justify-content-center gap-1.5 mt-2">
                {college.images.map((_, idx) => (
                  <button
                    key={`dot-${idx}`}
                    type="button"
                    onClick={() => setMobilePhotoIdx(idx)}
                    className="p-0 border-0 rounded-pill"
                    style={{
                      width: idx === mobilePhotoIdx ? 18 : 7,
                      height: 7,
                      background: idx === mobilePhotoIdx ? '#f97316' : '#cbd5e1',
                    }}
                    aria-label={`Photo ${idx + 1}`}
                  />
                ))}
              </div>
            )}
          </div>

          {/* PC / Tablet: All photos open in grid */}
          <div className="row g-3 d-none d-md-flex">
            {college.images.map((url, idx) => (
              <div key={`${url}-${idx}`} className="col-md-4 col-lg-3">
                <button
                  type="button"
                  onClick={() => setPreviewIndex(idx)}
                  className="p-0 border rounded-3 overflow-hidden w-100 bg-light d-block"
                  style={{ height: 165, borderColor: '#e2e8f0' }}
                  aria-label={`Open photo ${idx + 1}`}
                >
                  <img
                    src={optimizeMediaUrl(url, 600)}
                    alt={`${college.name} photo ${idx + 1}`}
                    loading={idx === 0 ? 'eager' : 'lazy'}
                    decoding="async"
                    className="w-100 h-100 object-fit-cover"
                  />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Highlights + Counseling Sidebar */}
        <div className="row g-3 g-md-4 mb-3 mb-md-4">
          <div className="col-lg-8">
            <div className="college-content-card h-100 rounded-4">
              <h2 className="h6 fw-bold mb-3 d-flex align-items-center gap-2" style={{ color: '#0b2545' }}>
                <i className="bi bi-stars text-warning" />
                {college.streamLabel} Highlights &amp; Admissions
              </h2>
              <ul className="list-unstyled mb-0 d-flex flex-column gap-2">
                {college.highlights.map((item, idx) => (
                  <li
                    key={`${idx}-${item}`}
                    className="d-flex align-items-start gap-2 small text-secondary p-2 rounded-3 bg-light"
                  >
                    <i className="bi bi-check-circle-fill text-success mt-1 flex-shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="col-lg-4">
            <div className="counseling-sidebar-card h-100 d-flex flex-column rounded-4">
              <div className="text-center mb-3">
                <div className="counseling-avatar-badge mx-auto mb-2">
                  <i className="bi bi-mortarboard-fill" />
                </div>
                <h2 className="h6 fw-bold mb-1" style={{ color: '#0b2545' }}>
                  Need Admission Guidance?
                </h2>
                <p className="small text-muted mb-0">
                  Check cutoff eligibility, fee structure, and scholarship options.
                </p>
              </div>
              <div className="d-grid gap-2 mt-auto">
                <Link
                  href="/predictor"
                  className="counseling-submit-btn text-center text-decoration-none rounded-pill"
                >
                  Check Cutoff Chances
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Related Colleges */}
        {relatedColleges.length > 0 && (
          <div className="college-content-card rounded-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h2 className="h6 fw-bold mb-0" style={{ color: '#0b2545' }}>
                More {college.streamLabel} Institutes
              </h2>
              <Link
                href="/colleges"
                className="small fw-bold text-decoration-none"
                style={{ color: '#ea580c' }}
              >
                View All →
              </Link>
            </div>
            <div className="row g-3">
              {relatedColleges.map((item) => (
                <div key={item.id} className="col-12 col-md-4">
                  <Link
                    href={`/colleges/${item.slug || item.id}`}
                    className="d-block text-decoration-none border rounded-4 p-3 h-100 bg-white shadow-2xs"
                    style={{ borderColor: '#e2e8f0', color: '#0b2545' }}
                  >
                    <div
                      className="small fw-bold text-primary mb-1"
                      style={{ fontSize: '0.72rem' }}
                    >
                      {item.nirfBadge} • {item.city}
                    </div>
                    <div className="fw-bold small mb-2" style={{ color: '#0b2545' }}>
                      {item.name}
                    </div>
                    <div className="d-flex justify-content-between small text-muted">
                      <span>
                        Fees: <strong className="text-dark">{item.firstYearFees}</strong>
                      </span>
                      <span>
                        Avg: <strong className="text-success">{item.avgPackage}</strong>
                      </span>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Lightbox Gallery Modal */}
{activePhoto && (
  <div
    className="position-fixed top-0 start-0 d-flex flex-column justify-content-between p-3 p-md-4"
    style={{
      width: '100vw',
      height: '100dvh',
      maxWidth: '100%',
      overflow: 'hidden',
      background: 'rgba(11, 18, 32, 0.95)',
      zIndex: 2000,
    }}
    onClick={() => setPreviewIndex(null)}
    onTouchStart={(e) => {
      touchStartX.current = e.touches?.[0]?.clientX ?? null;
    }}
    onTouchEnd={(e) => {
      const endX = e.changedTouches?.[0]?.clientX ?? null;
      if (touchStartX.current === null || endX === null) return;
      const delta = endX - touchStartX.current;
      touchStartX.current = null;
      if (Math.abs(delta) < 40) return;
      if (delta < 0) goNext();
      else goPrev();
    }}
  >
    {/* Top Bar */}
    <div
      className="d-flex justify-content-between align-items-center text-white flex-shrink-0"
      onClick={(e) => e.stopPropagation()}
    >
      <span className="small fw-semibold text-truncate pe-2">
        {college.name} • {previewIndex + 1} / {college.images.length}
      </span>
      <button
        type="button"
        onClick={() => setPreviewIndex(null)}
        className="btn-close btn-close-white flex-shrink-0"
        aria-label="Close gallery"
      />
    </div>

    {/* Image Stage */}
    <div
      className="position-relative d-flex align-items-center justify-content-center flex-grow-1 my-2 w-100"
      style={{ minHeight: 0 }}
      onClick={(e) => e.stopPropagation()}
    >
      {college.images.length > 1 && (
        <button
          type="button"
          onClick={goPrev}
          className="btn btn-dark bg-opacity-75 text-white border border-light border-opacity-25 rounded-circle d-flex align-items-center justify-content-center position-absolute start-0"
          style={{ width: 38, height: 38, zIndex: 2 }}
          aria-label="Previous photo"
        >
          <i className="bi bi-chevron-left" />
        </button>
      )}

      <img
        src={optimizeMediaUrl(activePhoto, 1400)}
        alt={`${college.name} photo ${previewIndex + 1}`}
        className="rounded-3 shadow"
        style={{
          maxWidth: '100%',
          maxHeight: '100%',
          width: 'auto',
          height: 'auto',
          objectFit: 'contain',
        }}
      />

      {college.images.length > 1 && (
        <button
          type="button"
          onClick={goNext}
          className="btn btn-dark bg-opacity-75 text-white border border-light border-opacity-25 rounded-circle d-flex align-items-center justify-content-center position-absolute end-0"
          style={{ width: 38, height: 38, zIndex: 2 }}
          aria-label="Next photo"
        >
          <i className="bi bi-chevron-right" />
        </button>
      )}
    </div>

    {/* Thumbnails */}
    {college.images.length > 1 && (
      <div
        className="d-flex justify-content-start justify-content-sm-center gap-2 overflow-x-auto flex-shrink-0 py-1"
        onClick={(e) => e.stopPropagation()}
      >
        {college.images.map((url, idx) => (
          <button
            key={`thumb-${url}-${idx}`}
            type="button"
            onClick={() => setPreviewIndex(idx)}
            className="p-0 rounded-2 overflow-hidden flex-shrink-0"
            style={{
              width: 58,
              height: 42,
              border:
                idx === previewIndex
                  ? '2px solid #f97316'
                  : '1px solid rgba(255,255,255,0.25)',
              opacity: idx === previewIndex ? 1 : 0.65,
            }}
          >
            <img
              src={optimizeMediaUrl(url, 240)}
              alt={`Thumb ${idx + 1}`}
              className="w-100 h-100 object-fit-cover"
            />
          </button>
        ))}
      </div>
    )}
  </div>
)}

      <BrochureModal
        college={brochureOpen ? college : null}
        onClose={() => setBrochureOpen(false)}
      />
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
              <span className="placeholder col-5 mb-3 d-block" />
              <span className="placeholder col-8 mb-2 d-block" />
              <span className="placeholder col-12 d-block" />
            </div>
          </div>
        </section>
      }
    >
      <CollegeDetailContent />
    </Suspense>
  );
}