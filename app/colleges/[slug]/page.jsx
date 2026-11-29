'use client';

'use client';

export const dynamic = 'force-dynamic';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import BrochureModal from '@/components/colleges/BrochureModal';
import { COLLEGES_SEED, resolveCollegesList } from '@/data/collegesData';
import { getCollegesFromDb } from '@/services/collegesDb';

const STREAM_HIGHLIGHTS = {
  Engineering: [
    'Modern labs, research centers & coding/robotics clubs',
    'Strong campus placements across core & software recruiters',
    'National entrance rank & counseling-based admission process',
  ],
  Medical: [
    'Attached teaching hospital & clinical rotation training',
    'NMC/statutory compliance & lab-intensive curriculum',
    'All-India & state quota counseling merit admission',
  ],
  Management: [
    'Case-study pedagogy, live industry projects & summer internships',
    'Dedicated corporate relations & leadership placement cell',
    'Aptitude test score, GD/PI & academic profile evaluation',
  ],
  Law: [
    'Moot court practice, legal aid clinics & research journals',
    'Internships with law firms, chambers, corporates & policy bodies',
    'National law entrance merit & counseling seat allotment',
  ],
  Commerce: [
    'Analytics, finance, taxation & entrepreneurship electives',
    'Industry certifications, live simulations & placement drives',
    'Entrance test merit & academic eligibility verification',
  ],
};

export default function CollegeDetailPage() {
  const params = useParams();
  const slug =
    typeof params?.slug === 'string'
      ? params.slug
      : Array.isArray(params?.slug)
        ? params.slug[0]
        : 'iit-bombay';

  const [colleges, setColleges] = useState(COLLEGES_SEED);
  const [brochureOpen, setBrochureOpen] = useState(false);

  useEffect(() => {
    let active = true;
    getCollegesFromDb()
      .then((dbColleges) => {
        if (active && Array.isArray(dbColleges) && dbColleges.length > 0) {
          setColleges(resolveCollegesList(dbColleges));
        }
      })
      .catch(() => {
        // Fallback to COLLEGES_SEED
      });

    return () => {
      active = false;
    };
  }, []);

  const allColleges = useMemo(() => resolveCollegesList(colleges), [colleges]);

  const college = useMemo(() => {
    const normalizedSlug = String(slug).toLowerCase();
    return (
      allColleges.find(
        (item) =>
          String(item.id || '').toLowerCase() === normalizedSlug ||
          String(item.slug || '').toLowerCase() === normalizedSlug
      ) || allColleges[0]
    );
  }, [allColleges, slug]);

  const relatedColleges = useMemo(() => {
    if (!college) return [];
    const sameStream = allColleges.filter(
      (item) => item.id !== college.id && item.streamKey === college.streamKey
    );
    const fallback = allColleges.filter((item) => item.id !== college.id);
    return (sameStream.length > 0 ? sameStream : fallback).slice(0, 3);
  }, [allColleges, college]);

  if (!college) {
    return (
      <section className="py-5" style={{ backgroundColor: '#f8fafc', minHeight: '60vh' }}>
        <div className="container text-center py-5">
          <h1 className="h4 fw-bold mb-2" style={{ color: '#0b2545' }}>
            Institute Details Unavailable
          </h1>
          <p className="text-muted mb-4">
            We could not load this college right now. Please browse our full colleges directory.
          </p>
          <Link
            href="/colleges"
            className="btn fw-bold px-4 py-2 rounded-pill text-white"
            style={{ background: 'linear-gradient(135deg, #0b2545 0%, #1d4ed8 100%)' }}
          >
            Back to Colleges Directory
          </Link>
        </div>
      </section>
    );
  }

  const streamBullets =
    STREAM_HIGHLIGHTS[college.streamKey] || STREAM_HIGHLIGHTS.Engineering;

  return (
    <section
      className="py-4 py-md-5"
      style={{
        background:
          'radial-gradient(circle at 10% 10%, rgba(37, 99, 235, 0.09) 0%, transparent 42%), radial-gradient(circle at 90% 15%, rgba(249, 115, 22, 0.1) 0%, transparent 40%), #f8fafc',
        minHeight: '75vh',
      }}
    >
      <div className="container">
        {/* Breadcrumb */}
        <nav aria-label="breadcrumb" className="mb-3">
          <ol className="breadcrumb small mb-0">
            <li className="breadcrumb-item">
              <Link href="/" className="text-decoration-none fw-semibold" style={{ color: '#1d4ed8' }}>
                Home
              </Link>
            </li>
            <li className="breadcrumb-item">
              <Link
                href="/colleges"
                className="text-decoration-none fw-semibold"
                style={{ color: '#1d4ed8' }}
              >
                Colleges
              </Link>
            </li>
            <li className="breadcrumb-item active text-truncate" aria-current="page">
              {college.name}
            </li>
          </ol>
        </nav>

        {/* Hero Overview Card */}
        <div
          className="card border-0 mb-4 overflow-hidden"
          style={{
            borderRadius: '22px',
            boxShadow: '0 16px 38px rgba(11, 37, 69, 0.08)',
            background: 'rgba(255, 255, 255, 0.94)',
            backdropFilter: 'blur(12px)',
          }}
        >
          <div
            className="p-4 p-md-5 text-white"
            style={{
              background: 'linear-gradient(135deg, #0b2545 0%, #1e3a8a 60%, #1d4ed8 100%)',
              borderBottom: '4px solid #f97316',
            }}
          >
            <div className="d-flex flex-wrap gap-2 mb-2">
              <span
                className="badge rounded-pill px-3 py-1"
                style={{ backgroundColor: 'rgba(234, 179, 8, 0.2)', color: '#fde047' }}
              >
                {college.nirfBadge || `NIRF #${college.rank}`}
              </span>
              <span
                className="badge rounded-pill px-3 py-1"
                style={{ backgroundColor: 'rgba(255, 255, 255, 0.16)', color: '#ffffff' }}
              >
                {college.streamKey} • {college.type || 'Premier Institute'}
              </span>
            </div>

            <div className="row align-items-center g-4">
              <div className="col-lg-8">
                <h1 className="h2 fw-bold mb-2 text-white">{college.name}</h1>
                <p className="mb-3" style={{ color: '#dbeafe' }}>
                  <i className="bi bi-geo-alt-fill me-1" style={{ color: '#fb923c' }}></i>
                  {college.city}, {college.state}
                  {college.exam ? ` • Accepts: ${college.exam}` : ''}
                </p>
                <p className="mb-0 small" style={{ color: '#eff6ff', maxWidth: '720px' }}>
                  {college.description ||
                    `${college.name} is a leading ${college.streamKey.toLowerCase()} institution in ${college.city}, offering strong academics, industry exposure, and competitive placement outcomes.`}
                </p>
              </div>

              <div className="col-lg-4 d-flex flex-column flex-sm-row flex-lg-column gap-2 justify-content-lg-end">
                <button
                  type="button"
                  onClick={() => setBrochureOpen(true)}
                  className="btn fw-bold py-2 px-4 rounded-3 text-white"
                  style={{
                    background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
                    boxShadow: '0 8px 20px rgba(249, 115, 22, 0.35)',
                  }}
                >
                  <i className="bi bi-file-earmark-arrow-down me-2"></i>
                  Download Brochure
                </button>
                <Link
                  href="/counseling"
                  className="btn fw-bold py-2 px-4 rounded-3"
                  style={{ backgroundColor: '#ffffff', color: '#0b2545' }}
                >
                  <i className="bi bi-chat-dots-fill me-2"></i>
                  Book Free Counseling
                </Link>
              </div>
            </div>
          </div>

          {/* Key Metrics Strip */}
          <div className="p-4 bg-white">
            <div className="row g-3">
              <div className="col-6 col-md-3">
                <div
                  className="p-3 rounded-3 h-100"
                  style={{ backgroundColor: '#eff6ff', border: '1px solid #bfdbfe' }}
                >
                  <div className="text-muted fw-bold" style={{ fontSize: '0.7rem' }}>
                    1ST YEAR FEES
                  </div>
                  <div className="h5 fw-bold mb-0 mt-1" style={{ color: '#1d4ed8' }}>
                    {college.firstYearFees}
                  </div>
                </div>
              </div>

              <div className="col-6 col-md-3">
                <div
                  className="p-3 rounded-3 h-100"
                  style={{ backgroundColor: '#fff7ed', border: '1px solid #fed7aa' }}
                >
                  <div className="text-muted fw-bold" style={{ fontSize: '0.7rem' }}>
                    AVERAGE PACKAGE
                  </div>
                  <div className="h5 fw-bold mb-0 mt-1" style={{ color: '#c2410c' }}>
                    {college.avgPackage}
                  </div>
                </div>
              </div>

              <div className="col-6 col-md-3">
                <div
                  className="p-3 rounded-3 h-100"
                  style={{ backgroundColor: '#ecfdf5', border: '1px solid #a7f3d0' }}
                >
                  <div className="text-muted fw-bold" style={{ fontSize: '0.7rem' }}>
                    HIGHEST PACKAGE
                  </div>
                  <div className="h5 fw-bold mb-0 mt-1" style={{ color: '#047857' }}>
                    {college.highestPackage || 'Competitive CTC'}
                  </div>
                </div>
              </div>

              <div className="col-6 col-md-3">
                <div
                  className="p-3 rounded-3 h-100"
                  style={{ backgroundColor: '#f5f3ff', border: '1px solid #ddd6fe' }}
                >
                  <div className="text-muted fw-bold" style={{ fontSize: '0.7rem' }}>
                    EST. CUTOFF SCORE
                  </div>
                  <div className="h5 fw-bold mb-0 mt-1" style={{ color: '#6d28d9' }}>
                    {college.minScore ? `${college.minScore}+` : 'Merit Based'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Highlights & Quick Actions */}
        <div className="row g-4 mb-5">
          <div className="col-lg-8">
            <div
              className="card border-0 p-4 h-100"
              style={{
                borderRadius: '18px',
                boxShadow: '0 10px 28px rgba(11, 37, 69, 0.06)',
                backgroundColor: '#ffffff',
              }}
            >
              <h2 className="h5 fw-bold mb-3" style={{ color: '#0b2545' }}>
                <i className="bi bi-award-fill me-2" style={{ color: '#f97316' }}></i>
                Key Academic &amp; Placement Highlights
              </h2>
              <ul className="list-unstyled mb-0 d-flex flex-column gap-2">
                {streamBullets.map((point) => (
                  <li key={point} className="d-flex align-items-start gap-2 small text-secondary">
                    <i className="bi bi-check-circle-fill text-success mt-1"></i>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="col-lg-4">
            <div
              className="card border-0 p-4 h-100"
              style={{
                borderRadius: '18px',
                boxShadow: '0 10px 28px rgba(11, 37, 69, 0.06)',
                backgroundColor: '#ffffff',
              }}
            >
              <h2 className="h5 fw-bold mb-2" style={{ color: '#0b2545' }}>
                Next Admission Steps
              </h2>
              <p className="small text-muted mb-3">
                Compare fees and ROI with other institutes or check your admission chance before applying.
              </p>
              <div className="d-grid gap-2 mt-auto">
                <Link
                  href="/compare"
                  className="btn fw-bold py-2 rounded-3"
                  style={{
                    backgroundColor: '#eff6ff',
                    color: '#1d4ed8',
                    border: '1px solid #bfdbfe',
                  }}
                >
                  Compare in Ranking Lab
                </Link>
                <Link
                  href="/predictor"
                  className="btn fw-bold py-2 rounded-3 text-white"
                  style={{ background: 'linear-gradient(135deg, #0b2545 0%, #1d4ed8 100%)' }}
                >
                  Check Cutoff Chances
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Similar Institutes */}
        {relatedColleges.length > 0 && (
          <div>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h2 className="h5 fw-bold mb-0" style={{ color: '#0b2545' }}>
                More {college.streamKey} Institutes
              </h2>
              <Link href="/colleges" className="small fw-bold text-decoration-none" style={{ color: '#f97316' }}>
                View All <i className="bi bi-arrow-right"></i>
              </Link>
            </div>
            <div className="row g-3">
              {relatedColleges.map((item) => (
                <div key={item.id} className="col-md-4">
                  <div
                    className="card border-0 p-3 h-100"
                    style={{
                      borderRadius: '16px',
                      boxShadow: '0 8px 22px rgba(11, 37, 69, 0.06)',
                      backgroundColor: '#ffffff',
                    }}
                  >
                    <span className="small fw-bold text-primary" style={{ fontSize: '0.72rem' }}>
                      {item.nirfBadge || `NIRF #${item.rank}`} • {item.city}
                    </span>
                    <h3 className="h6 fw-bold mt-1 mb-2" style={{ color: '#0b2545' }}>
                      {item.name}
                    </h3>
                    <div className="d-flex justify-content-between small text-muted mb-3">
                      <span>Fees: <strong style={{ color: '#0b2545' }}>{item.firstYearFees}</strong></span>
                      <span>Avg: <strong style={{ color: '#1d4ed8' }}>{item.avgPackage}</strong></span>
                    </div>
                    <Link
                      href={`/colleges/${item.id}`}
                      className="btn btn-sm fw-bold mt-auto rounded-3"
                      style={{
                        backgroundColor: '#f8fafc',
                        color: '#0b2545',
                        border: '1px solid #cbd5e1',
                      }}
                    >
                      Explore Institute
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <BrochureModal
        college={brochureOpen ? college : null}
        onClose={() => setBrochureOpen(false)}
      />
    </section>
  );
}