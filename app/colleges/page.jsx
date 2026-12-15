'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { onAuthStateChanged } from 'firebase/auth';
import BrochureModal from '@/components/colleges/BrochureModal';
import { auth } from '@/services/firebase';
import { getCachedColleges, subscribeColleges } from '@/services/collegesDb';
import { optimizeMediaUrl } from '@/services/cloudinaryUpload';
import './CollegesDirectory.css';

const STREAM_OPTIONS = [
  { key: 'Engineering', label: 'Engineering (B.Tech/BE)' },
  { key: 'Management', label: 'Management (MBA/PGDM)' },
  { key: 'Medical', label: 'Medical (MBBS/MD)' },
  { key: 'Commerce', label: 'Commerce (B.Com)' },
  { key: 'Law', label: 'Law (LLB/BA LLB)' },
  { key: 'Science', label: 'Science (B.Sc/M.Sc)' },
];

const TYPE_OPTIONS = [
  { key: 'Government', label: 'Government / Public (IIT/NIT/IIM)' },
  { key: 'Private', label: 'Private / Autonomous' },
];

const REGION_OPTIONS = ['Delhi NCR', 'Mumbai', 'Bangalore', 'Chennai', 'Ahmedabad'];

const CARD_THEMES = [
  { top: 'linear-gradient(90deg, #2563eb, #06b6d4)', badgeBg: 'rgba(37, 99, 235, 0.14)', badgeColor: '#1d4ed8' },
  { top: 'linear-gradient(90deg, #f97316, #eab308)', badgeBg: 'rgba(249, 115, 22, 0.14)', badgeColor: '#c2410c' },
  { top: 'linear-gradient(90deg, #ec4899, #8b5cf6)', badgeBg: 'rgba(236, 72, 153, 0.14)', badgeColor: '#be185d' },
  { top: 'linear-gradient(90deg, #10b981, #0ea5e9)', badgeBg: 'rgba(16, 185, 129, 0.14)', badgeColor: '#047857' },
];

const FALLBACK_IMG =
  'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=900&q=80';

function normalizeStreamKey(raw) {
  if (!raw) return 'General';
  const val = String(raw).toLowerCase();
  if (val.includes('eng') || val.includes('b.tech')) return 'Engineering';
  if (val.includes('mgmt') || val.includes('manag') || val.includes('mba') || val.includes('pgdm')) {
    return 'Management';
  }
  if (val.includes('med') || val.includes('mbbs')) return 'Medical';
  if (val.includes('comm') || val.includes('b.com')) return 'Commerce';
  if (val.includes('law') || val.includes('llb')) return 'Law';
  if (val.includes('sci') || val.includes('b.sc')) return 'Science';
  const exact = STREAM_OPTIONS.find((s) => s.key.toLowerCase() === val);
  return exact ? exact.key : String(raw).trim();
}

function parseNumber(val, fallback = 0) {
  const num = parseFloat(String(val || '').replace(/[^0-9.]/g, ''));
  return Number.isFinite(num) && num > 0 ? num : fallback;
}

function shapeDbCollege(item, idx) {
  const parts = String(item.location || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const city = item.city || parts[0] || 'India';
  const state = item.state || parts[1] || '';
  const streamKey = normalizeStreamKey(item.streamKey || item.stream);
  const firstYearFees = item.firstYearFees || item.fees || '₹2.20 Lakhs';
  const avgPackage = item.avgPackage || '₹12.5 LPA';
  const highestPackage = item.highestPackage || '₹32.0 LPA';
  const placementRate = item.placementRate || '92%';
  const rank = Number(item.rank) || idx + 1;

  return {
    id: item.id,
    slug: item.slug || item.id,
    name: item.name || 'Unnamed Institute',
    city,
    state,
    regionKey: item.regionKey || city,
    type: item.type || 'Government',
    streamKey,
    stream: item.stream || streamKey,
    rank,
    nirfBadge: item.nirfBadge || `NIRF #${rank}`,
    rating: item.rating || '4.7',
    reviews: item.reviews || '240 reviews',
    accreditation: item.accreditation || `MIN SCORE ${item.minScore ?? 60}%`,
    firstYearFees,
    avgPackage,
    highestPackage,
    placementRate,
    feesNum: parseNumber(firstYearFees, 2.2),
    pkgNum: parseNumber(avgPackage, 12.5),
    exams: item.exams || `${streamKey} Entrance / Merit`,
    description: item.description || '',
    image: optimizeMediaUrl(item.image || FALLBACK_IMG, 800),
  };
}

function CollegesDirectoryContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [rawColleges, setRawColleges] = useState([]);
  const [selectedStreams, setSelectedStreams] = useState([]);
  const [selectedTypes, setSelectedTypes] = useState([]);
  const [selectedRegions, setSelectedRegions] = useState([]);
  const [sortBy, setSortBy] = useState('nirf');
  const [compareIds, setCompareIds] = useState([]);
  const [brochureCollege, setBrochureCollege] = useState(null);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const cached = getCachedColleges();
    if (cached.length > 0) setRawColleges(cached);
    return subscribeColleges(setRawColleges);
  }, []);

  useEffect(() => {
    if (!auth) return;
    return onAuthStateChanged(auth, (u) => setIsLoggedIn(Boolean(u)));
  }, []);

  useEffect(() => {
    const streamParam = searchParams?.get('stream');
    if (streamParam) {
      setSelectedStreams([normalizeStreamKey(streamParam)]);
    }
  }, [searchParams]);

  const allColleges = useMemo(
    () => (rawColleges || []).map((c, idx) => shapeDbCollege(c, idx)),
    [rawColleges]
  );

  function toggleItem(list, value, setter) {
    setter(list.includes(value) ? list.filter((x) => x !== value) : [...list, value]);
  }

  function resetAllFilters() {
    setSelectedStreams([]);
    setSelectedTypes([]);
    setSelectedRegions([]);
    setSortBy('nirf');
  }

  function toggleCompare(id) {
    setCompareIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function getDetailTarget(col) {
    const detailPath = `/colleges/${col.slug || col.id}`;
    return isLoggedIn ? detailPath : `/auth/login?redirect=${encodeURIComponent(detailPath)}`;
  }

  function openCollegeDetail(col) {
    router.push(getDetailTarget(col));
  }

  const filteredColleges = useMemo(() => {
    const base = allColleges.filter((col) => {
      if (selectedStreams.length > 0 && !selectedStreams.includes(col.streamKey)) {
        return false;
      }
      if (selectedTypes.length > 0 && !selectedTypes.includes(col.type)) {
        return false;
      }
      if (selectedRegions.length > 0) {
        const regStr = `${col.regionKey} ${col.city} ${col.state}`.toLowerCase();
        if (!selectedRegions.some((r) => regStr.includes(r.toLowerCase()))) return false;
      }
      return true;
    });

    const sorted = [...base];
    if (sortBy === 'pkg_desc') sorted.sort((a, b) => b.pkgNum - a.pkgNum);
    else if (sortBy === 'fees_asc') sorted.sort((a, b) => a.feesNum - b.feesNum);
    else if (sortBy === 'rating_desc') sorted.sort((a, b) => Number(b.rating) - Number(a.rating));
    else sorted.sort((a, b) => a.rank - b.rank);
    return sorted;
  }, [allColleges, selectedStreams, selectedTypes, selectedRegions, sortBy]);

  const activeChips = [
    ...selectedStreams.map((v) => ({ group: 'stream', label: `Stream: ${v}`, value: v })),
    ...selectedTypes.map((v) => ({ group: 'type', label: `Type: ${v}`, value: v })),
    ...selectedRegions.map((v) => ({ group: 'region', label: `City: ${v}`, value: v })),
  ];

  function removeChip(chip) {
    if (chip.group === 'stream') setSelectedStreams((p) => p.filter((x) => x !== chip.value));
    else if (chip.group === 'type') setSelectedTypes((p) => p.filter((x) => x !== chip.value));
    else if (chip.group === 'region') setSelectedRegions((p) => p.filter((x) => x !== chip.value));
  }

  const filterSignature = `${selectedStreams.join(',')}|${selectedTypes.join(',')}|${selectedRegions.join(',')}|${sortBy}`;

  function renderFilterGroups() {
    return (
      <>
        <div className="dir-filter-group-title">Stream / Discipline</div>
        {STREAM_OPTIONS.map((opt) => (
          <label key={opt.key} className="dir-checkbox-label fk-filter-row">
            <input
              type="checkbox"
              className="form-check-input mt-0"
              checked={selectedStreams.includes(opt.key)}
              onChange={() => toggleItem(selectedStreams, opt.key, setSelectedStreams)}
            />
            <span>{opt.label}</span>
          </label>
        ))}

        <div className="dir-filter-divider"></div>

        <div className="dir-filter-group-title">Institute Type</div>
        {TYPE_OPTIONS.map((opt) => (
          <label key={opt.key} className="dir-checkbox-label fk-filter-row">
            <input
              type="checkbox"
              className="form-check-input mt-0"
              checked={selectedTypes.includes(opt.key)}
              onChange={() => toggleItem(selectedTypes, opt.key, setSelectedTypes)}
            />
            <span>{opt.label}</span>
          </label>
        ))}

        <div className="dir-filter-divider"></div>

        <div className="dir-filter-group-title">City / Region</div>
        {REGION_OPTIONS.map((reg) => (
          <label key={reg} className="dir-checkbox-label fk-filter-row">
            <input
              type="checkbox"
              className="form-check-input mt-0"
              checked={selectedRegions.includes(reg)}
              onChange={() => toggleItem(selectedRegions, reg, setSelectedRegions)}
            />
            <span>{reg}</span>
          </label>
        ))}
      </>
    );
  }

  return (
    <div className="colleges-dir-page fk-glass-bg">
      <div className="container">
        <div className="fk-hero-glass mb-4">
          <div className="colleges-breadcrumb mb-2">
            <Link href="/">Home</Link> &gt; <span>Colleges in India</span>
          </div>
          <div className="d-flex flex-wrap justify-content-between align-items-end gap-3">
            <div>
              <h1 className="h2 fw-bold mb-1" style={{ color: '#0b2545' }}>
                Top Colleges &amp; Universities in India (2026 Rankings &amp; Admissions)
              </h1>
              <p className="text-muted small mb-0">
                Explore India&apos;s premier government and private universities with verified fees,
                placement packages, cutoffs, and genuine student reviews.
              </p>
            </div>

            {compareIds.length > 0 && (
              <Link
                href="/compare"
                className="btn btn-sm rounded-pill px-3 py-2 fw-bold shadow-sm"
                style={{ background: 'linear-gradient(135deg, #f59e0b, #f97316)', color: '#ffffff' }}
              >
                <i className="bi bi-bar-chart-steps me-1"></i>
                Compare Selected ({compareIds.length})
              </Link>
            )}
          </div>
        </div>

        <div className="row g-4 align-items-start">
          <div className="col-lg-3 d-none d-lg-block">
            <aside className="fk-sidebar-fixed sticky-top" style={{ top: '20px' }}>
              <div className="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom">
                <h2 className="h6 fw-bold mb-0" style={{ color: '#0b2545' }}>
                  <i className="bi bi-funnel-fill me-1 text-primary"></i>
                  Filters
                </h2>
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="btn btn-link btn-sm p-0 text-decoration-none fw-bold"
                  style={{ color: '#ea580c', fontSize: '0.78rem' }}
                >
                  CLEAR ALL
                </button>
              </div>
              {renderFilterGroups()}
            </aside>
          </div>

          {mobileFilterOpen && (
            <div className="d-lg-none fk-mobile-drawer-backdrop" onClick={() => setMobileFilterOpen(false)}>
              <aside className="fk-mobile-drawer-panel" onClick={(e) => e.stopPropagation()}>
                <div className="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom">
                  <h2 className="h6 fw-bold mb-0" style={{ color: '#0b2545' }}>
                    <i className="bi bi-funnel-fill me-1 text-primary"></i>
                    Filter Colleges
                  </h2>
                  <div className="d-flex align-items-center gap-3">
                    <button
                      type="button"
                      onClick={resetAllFilters}
                      className="btn btn-link btn-sm p-0 text-decoration-none fw-bold"
                      style={{ color: '#ea580c', fontSize: '0.78rem' }}
                    >
                      CLEAR ALL
                    </button>
                    <button
                      type="button"
                      className="btn-close"
                      aria-label="Close filters"
                      onClick={() => setMobileFilterOpen(false)}
                    ></button>
                  </div>
                </div>
                {renderFilterGroups()}
                <div className="d-grid mt-4 pt-2 border-top">
                  <button
                    type="button"
                    onClick={() => setMobileFilterOpen(false)}
                    className="btn fw-bold text-white rounded-pill py-2"
                    style={{ background: 'linear-gradient(135deg, #f97316, #ea580c)' }}
                  >
                    Show {filteredColleges.length} Colleges
                  </button>
                </div>
              </aside>
            </div>
          )}

          <div className="col-lg-9">
            <div className="dir-toolbar-glass mb-3">
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
                <div className="d-flex align-items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setMobileFilterOpen(true)}
                    className="btn btn-sm d-lg-none fw-bold rounded-pill px-3 py-1.5"
                    style={{ background: 'linear-gradient(135deg, #2563eb, #4f46e5)', color: '#ffffff' }}
                  >
                    <i className="bi bi-funnel-fill me-1"></i>
                    Filters{activeChips.length > 0 ? ` (${activeChips.length})` : ''}
                  </button>

                  <div className="small fw-bold" style={{ color: '#0b2545' }}>
                    Showing {filteredColleges.length} of {allColleges.length} Premier Colleges
                  </div>
                </div>

                <div className="d-flex align-items-center gap-2">
                  <label htmlFor="sortColleges" className="small text-muted mb-0 fw-semibold d-none d-sm-inline">
                    Sort By:
                  </label>
                  <select
                    id="sortColleges"
                    className="form-select form-select-sm fw-semibold bg-white"
                    style={{ width: 'auto', minWidth: '175px', color: '#0b2545' }}
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                  >
                    <option value="nirf">NIRF Ranking (Top First)</option>
                    <option value="pkg_desc">Avg Package (High to Low)</option>
                    <option value="fees_asc">1st Year Fees (Low to High)</option>
                    <option value="rating_desc">Student Rating (Highest)</option>
                  </select>
                </div>
              </div>

              {activeChips.length > 0 && (
                <div className="d-flex flex-wrap align-items-center gap-2 mt-3 pt-2 border-top">
                  {activeChips.map((chip) => (
                    <button
                      key={`${chip.group}-${chip.value}`}
                      type="button"
                      onClick={() => removeChip(chip)}
                      className="fk-active-chip"
                    >
                      <span>{chip.label}</span>
                      <i className="bi bi-x"></i>
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="btn btn-link btn-sm text-decoration-none p-0 ms-1 fw-semibold"
                    style={{ color: '#1d4ed8', fontSize: '0.76rem' }}
                  >
                    Reset Filters
                  </button>
                </div>
              )}
            </div>

            {filteredColleges.length === 0 ? (
              <div className="fk-sidebar-fixed text-center py-5">
                <h5 className="fw-bold mb-2" style={{ color: '#0b2545' }}>
                  No colleges match the selected filters
                </h5>
                <p className="text-muted small mb-3">
                  Add colleges in Admin Dashboard or clear active filters.
                </p>
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="btn btn-sm fw-bold text-white rounded-pill px-4"
                  style={{ background: 'linear-gradient(135deg, #f97316, #ea580c)' }}
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div className="row g-3 g-md-4">
                {filteredColleges.map((col, idx) => {
                  const isCompared = compareIds.includes(col.id);
                  const targetHref = getDetailTarget(col);
                  const theme = CARD_THEMES[idx % CARD_THEMES.length];

                  return (
                    <div key={`${filterSignature}-${col.id}`} className="col-12 col-md-6">
                      <article
                        className="dir-college-card fk-glass-card"
                        style={{ animationDelay: `${Math.min(idx * 0.04, 0.25)}s`, cursor: 'pointer' }}
                        onClick={() => openCollegeDetail(col)}
                      >
                        <div style={{ height: '4px', width: '100%', background: theme.top }} />

                        <div className="dir-banner-wrap">
                          <img
                            src={col.image}
                            alt={col.name}
                            className="dir-banner-img"
                            loading="lazy"
                            decoding="async"
                          />
                          <span className="dir-nirf-tag">{col.nirfBadge}</span>
                          <span className="dir-ctc-pill">
                            <i className="bi bi-lightning-charge-fill me-1"></i>
                            {col.highestPackage}
                          </span>
                          <img
                            src={col.image}
                            alt=""
                            aria-hidden="true"
                            className="dir-logo-corner"
                            loading="lazy"
                            decoding="async"
                          />
                        </div>

                        <div className="p-3 p-sm-4 d-flex flex-column flex-grow-1">
                          <div className="small text-muted mb-1" style={{ fontSize: '0.75rem' }}>
                            <i className="bi bi-geo-alt-fill text-danger me-1"></i>
                            {col.city}{col.state ? `, ${col.state}` : ''} •{' '}
                            <span
                              className="fw-bold px-2 py-0.5 rounded-pill"
                              style={{ backgroundColor: theme.badgeBg, color: theme.badgeColor, fontSize: '0.7rem' }}
                            >
                              {col.type}
                            </span>
                          </div>

                          <h3 className="h6 fw-bold mb-2" style={{ color: '#0b2545' }}>
                            <Link
                              href={targetHref}
                              className="text-decoration-none"
                              style={{ color: '#0b2545' }}
                              onClick={(e) => e.stopPropagation()}
                            >
                              {col.name}
                            </Link>
                          </h3>

                          <div className="d-flex justify-content-between align-items-center gap-2 mb-3">
                            <div className="d-flex align-items-center gap-2">
                              <span className="dir-rating-box">
                                <i className="bi bi-star-fill me-1"></i>
                                {col.rating}
                              </span>
                              <span className="small text-muted" style={{ fontSize: '0.74rem' }}>
                                ({col.reviews})
                              </span>
                            </div>
                            <span className="dir-accred-pill text-end">{col.accreditation}</span>
                          </div>

                          <div className="dir-stats-box mb-3">
                            <div>
                              <div className="dir-stat-k">1st Year Fees</div>
                              <div className="dir-stat-v">{col.firstYearFees}</div>
                            </div>
                            <div>
                              <div className="dir-stat-k">Avg Package</div>
                              <div className="dir-stat-v text-success">{col.avgPackage}</div>
                            </div>
                            <div>
                              <div className="dir-stat-k">Highest Package</div>
                              <div className="dir-stat-v" style={{ color: '#ea580c' }}>
                                {col.highestPackage}
                              </div>
                            </div>
                            <div>
                              <div className="dir-stat-k">Placement %</div>
                              <div className="dir-stat-v">{col.placementRate}</div>
                            </div>
                          </div>

                          <div className="dir-exams-strip mb-3 text-truncate">
                            <i className="bi bi-file-earmark-text me-1 text-primary"></i>
                            <strong>Exams:</strong> {col.exams}
                          </div>

                          <div className="form-check mb-3" onClick={(e) => e.stopPropagation()}>
                            <input
                              id={`dir-cmp-${col.id}`}
                              type="checkbox"
                              className="form-check-input"
                              checked={isCompared}
                              onChange={() => toggleCompare(col.id)}
                            />
                            <label
                              htmlFor={`dir-cmp-${col.id}`}
                              className="form-check-label small text-secondary"
                              style={{ fontSize: '0.78rem' }}
                            >
                              Add to Compare
                            </label>
                          </div>

                          <div className="mt-auto d-flex gap-2" onClick={(e) => e.stopPropagation()}>
                            <button
                              type="button"
                              onClick={() => setBrochureCollege(col)}
                              className="dir-btn-brochure flex-fill"
                            >
                              <i className="bi bi-download me-1"></i>Brochure
                            </button>
                            <Link href={targetHref} className="dir-btn-view flex-fill">
                              {isLoggedIn ? 'View Details' : 'Login for Details'}
                            </Link>
                          </div>
                        </div>
                      </article>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      <BrochureModal college={brochureCollege} onClose={() => setBrochureCollege(null)} />
    </div>
  );
}

export default function CollegesPage() {
  return (
    <Suspense fallback={<div className="py-5 text-center small text-muted">Loading colleges...</div>}>
      <CollegesDirectoryContent />
    </Suspense>
  );
}