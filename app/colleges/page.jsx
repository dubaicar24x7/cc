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

const STREAMS = ['Engineering', 'Management', 'Medical', 'Commerce', 'Law', 'Science'];
const TYPES = ['Government', 'Private'];
const REGIONS = ['Delhi NCR', 'Mumbai', 'Bangalore', 'Chennai', 'Ahmedabad'];
const FALLBACK_IMG =
  'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=900&q=80';

const CARD_THEMES = [
  {
    top: 'linear-gradient(90deg, #2563eb, #06b6d4)',
    badgeBg: 'rgba(37, 99, 235, 0.14)',
    badgeColor: '#1d4ed8',
    accent: '#2563eb',
    btnGrad: 'linear-gradient(135deg, #2563eb, #0284c7)',
    statsBg: 'linear-gradient(135deg, #eff6ff 0%, #f0f9ff 100%)',
    statsBorder: '#bfdbfe',
  },
  {
    top: 'linear-gradient(90deg, #f97316, #eab308)',
    badgeBg: 'rgba(249, 115, 22, 0.14)',
    badgeColor: '#c2410c',
    accent: '#f97316',
    btnGrad: 'linear-gradient(135deg, #f97316, #ea580c)',
    statsBg: 'linear-gradient(135deg, #fff7ed 0%, #fefce8 100%)',
    statsBorder: '#fed7aa',
  },
  {
    top: 'linear-gradient(90deg, #ec4899, #8b5cf6)',
    badgeBg: 'rgba(236, 72, 153, 0.14)',
    badgeColor: '#be185d',
    accent: '#8b5cf6',
    btnGrad: 'linear-gradient(135deg, #7c3aed, #db2777)',
    statsBg: 'linear-gradient(135deg, #fdf2f8 0%, #f5f3ff 100%)',
    statsBorder: '#fbcfe8',
  },
  {
    top: 'linear-gradient(90deg, #10b981, #0ea5e9)',
    badgeBg: 'rgba(16, 185, 129, 0.14)',
    badgeColor: '#047857',
    accent: '#059669',
    btnGrad: 'linear-gradient(135deg, #059669, #0284c7)',
    statsBg: 'linear-gradient(135deg, #ecfdf5 0%, #f0f9ff 100%)',
    statsBorder: '#a7f3d0',
  },
];

const toNum = (v, fb = 0) => {
  const n = parseFloat(String(v || '').replace(/[^0-9.]/g, ''));
  return Number.isFinite(n) && n > 0 ? n : fb;
};

const getImages = (item) => {
  if (Array.isArray(item?.images) && item.images.length) return item.images.filter(Boolean);
  if (item?.image) return [item.image];
  return [FALLBACK_IMG];
};

function CollegesDirectoryContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [rawColleges, setRawColleges] = useState(getCachedColleges);
  const [streams, setStreams] = useState([]);
  const [types, setTypes] = useState([]);
  const [regions, setRegions] = useState([]);
  const [sortBy, setSortBy] = useState('nirf');
  const [compareIds, setCompareIds] = useState([]);
  const [brochureCollege, setBrochureCollege] = useState(null);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => subscribeColleges(setRawColleges), []);
  useEffect(
    () => (auth ? onAuthStateChanged(auth, (u) => setIsLoggedIn(Boolean(u))) : undefined),
    []
  );

  useEffect(() => {
    const s = searchParams?.get('stream');
    if (s) setStreams([s]);
  }, [searchParams]);

  const allColleges = useMemo(
    () =>
      (rawColleges || [])
        .filter((c) => !c.hidden)
        .map((item, idx) => {
          const [city = 'India', state = ''] = String(item.location || '')
            .split(',')
            .map((x) => x.trim());
          const fees = item.fees || '₹2.20 Lakhs';
          const avg = item.avgPackage || '₹12.5 LPA';
          const images = getImages(item);
          return {
            id: item.id,
            slug: item.slug || item.id,
            name: item.name || 'Unnamed Institute',
            city: item.city || city,
            state: item.state || state,
            type: item.type || 'Government',
            stream: item.stream || 'General',
            rank: Number(item.rank) || idx + 1,
            nirfBadge: item.nirfBadge || `NIRF #${idx + 1}`,
            rating: item.rating || '4.7',
            reviews: item.reviews || '240 reviews',
            accreditation: item.accreditation || `MIN SCORE ${item.minScore ?? 60}%`,
            firstYearFees: fees,
            avgPackage: avg,
            highestPackage: item.highestPackage || '₹32.0 LPA',
            placementRate: item.placementRate || '92%',
            feesNum: toNum(fees, 2.2),
            pkgNum: toNum(avg, 12.5),
            exams: item.exams || 'Entrance / Merit',
            image: optimizeMediaUrl(images[0], 800),
            photoCount: images.length,
          };
        }),
    [rawColleges]
  );

  const filtered = useMemo(() => {
    const list = allColleges.filter((c) => {
      if (streams.length && !streams.some((s) => c.stream.toLowerCase().includes(s.toLowerCase())))
        return false;
      if (types.length && !types.includes(c.type)) return false;
      if (regions.length) {
        const loc = `${c.city} ${c.state}`.toLowerCase();
        if (!regions.some((r) => loc.includes(r.toLowerCase()))) return false;
      }
      return true;
    });
    if (sortBy === 'pkg_desc') list.sort((a, b) => b.pkgNum - a.pkgNum);
    else if (sortBy === 'fees_asc') list.sort((a, b) => a.feesNum - b.feesNum);
    else if (sortBy === 'rating_desc') list.sort((a, b) => Number(b.rating) - Number(a.rating));
    else list.sort((a, b) => a.rank - b.rank);
    return list;
  }, [allColleges, streams, types, regions, sortBy]);

  const toggle = (list, val, set) =>
    set(list.includes(val) ? list.filter((x) => x !== val) : [...list, val]);

  const clearAll = () => {
    setStreams([]);
    setTypes([]);
    setRegions([]);
    setSortBy('nirf');
  };

  const detailHref = (col) => {
    const p = `/colleges/${col.slug || col.id}`;
    return isLoggedIn ? p : `/auth/login?redirect=${encodeURIComponent(p)}`;
  };

  const activeFilters = [
    ...streams.map((v) => ({ group: 'stream', label: v })),
    ...types.map((v) => ({ group: 'type', label: v })),
    ...regions.map((v) => ({ group: 'region', label: v })),
  ];

  const removeChip = (chip) => {
    if (chip.group === 'stream') setStreams((p) => p.filter((x) => x !== chip.label));
    if (chip.group === 'type') setTypes((p) => p.filter((x) => x !== chip.label));
    if (chip.group === 'region') setRegions((p) => p.filter((x) => x !== chip.label));
  };

  return (
    <div className="colleges-dir-page fk-glass-bg">
      <div className="container">
        <div className="fk-hero-glass mb-4 d-flex flex-wrap justify-content-between align-items-end gap-3">
          <div>
            <div className="colleges-breadcrumb mb-1">
              <Link href="/">Home</Link> &gt; <span>Colleges in India</span>
            </div>
            <h1 className="h2 fw-bold mb-1 dir-title-gradient">
              Top Colleges &amp; Universities in India
            </h1>
            <p className="text-muted small mb-0">
              Verified fees, placements, cutoffs &amp; campus photos.
            </p>
          </div>
          {compareIds.length > 0 && (
            <Link
              href="/compare"
              className="btn btn-sm rounded-pill px-3 py-2 fw-bold shadow-sm"
              style={{ background: 'linear-gradient(135deg, #f59e0b, #f97316)', color: '#fff' }}
            >
              Compare ({compareIds.length})
            </Link>
          )}
        </div>

        <div className="row g-4 align-items-start">
          <div className="col-lg-3 d-none d-lg-block">
            <aside className="fk-sidebar-fixed sticky-top" style={{ top: 20 }}>
              <div className="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom">
                <strong className="small" style={{ color: '#0b2545' }}>Filters</strong>
                <button
                  type="button"
                  className="btn btn-link btn-sm p-0 text-decoration-none fw-bold"
                  style={{ color: '#ea580c', fontSize: '0.78rem' }}
                  onClick={clearAll}
                >
                  CLEAR ALL
                </button>
              </div>
              <div className="dir-filter-group-title dir-filter-title-blue">Stream</div>
              {STREAMS.map((s) => (
                <label key={s} className="dir-checkbox-label fk-filter-row">
                  <input
                    type="checkbox"
                    className="form-check-input mt-0"
                    checked={streams.includes(s)}
                    onChange={() => toggle(streams, s, setStreams)}
                  />
                  <span>{s}</span>
                </label>
              ))}
              <div className="dir-filter-divider" />
              <div className="dir-filter-group-title dir-filter-title-purple">Type</div>
              {TYPES.map((t) => (
                <label key={t} className="dir-checkbox-label fk-filter-row">
                  <input
                    type="checkbox"
                    className="form-check-input mt-0"
                    checked={types.includes(t)}
                    onChange={() => toggle(types, t, setTypes)}
                  />
                  <span>{t}</span>
                </label>
              ))}
              <div className="dir-filter-divider" />
              <div className="dir-filter-group-title dir-filter-title-orange">City</div>
              {REGIONS.map((r) => (
                <label key={r} className="dir-checkbox-label fk-filter-row">
                  <input
                    type="checkbox"
                    className="form-check-input mt-0"
                    checked={regions.includes(r)}
                    onChange={() => toggle(regions, r, setRegions)}
                  />
                  <span>{r}</span>
                </label>
              ))}
            </aside>
          </div>

          <div className="col-lg-9">
            <div className="dir-toolbar-glass mb-3 d-flex justify-content-between align-items-center flex-wrap gap-2">
              <div className="d-flex align-items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen((v) => !v)}
                  className="btn btn-sm d-lg-none fw-bold rounded-pill px-3"
                  style={{ background: 'linear-gradient(135deg, #2563eb, #4f46e5)', color: '#fff' }}
                >
                  Filters
                </button>
                <span className="dir-count-pill">
                  Showing {filtered.length} of {allColleges.length}
                </span>
                {activeFilters.map((chip) => (
                  <button
                    key={`${chip.group}-${chip.label}`}
                    type="button"
                    className="fk-active-chip"
                    onClick={() => removeChip(chip)}
                  >
                    {chip.label} <span aria-hidden="true">×</span>
                  </button>
                ))}
              </div>
              <select
                className="form-select form-select-sm fw-semibold bg-white w-auto"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="nirf">Ranking</option>
                <option value="pkg_desc">Avg Package</option>
                <option value="fees_asc">Fees (Low–High)</option>
                <option value="rating_desc">Rating</option>
              </select>
            </div>

            {mobileFilterOpen && (
              <div className="fk-sidebar-fixed mb-3 d-lg-none">
                <div className="d-flex flex-wrap gap-2">
                  {STREAMS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => toggle(streams, s, setStreams)}
                      className={`btn btn-sm rounded-pill ${
                        streams.includes(s) ? 'btn-primary' : 'btn-outline-secondary'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {filtered.length === 0 ? (
              <div className="fk-sidebar-fixed text-center py-5">
                <h5 className="fw-bold mb-2">No colleges found</h5>
                <button
                  type="button"
                  className="btn btn-sm fw-bold text-white rounded-pill px-4"
                  style={{ background: 'linear-gradient(135deg, #f97316, #ea580c)' }}
                  onClick={clearAll}
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="row g-3 g-md-4">
                {filtered.map((col, idx) => {
                  const theme = CARD_THEMES[idx % CARD_THEMES.length];
                  return (
                    <div key={col.id} className="col-12 col-md-6">
                      <article
                        className="dir-college-card fk-glass-card"
                        style={{ cursor: 'pointer' }}
                        onClick={() => router.push(detailHref(col))}
                      >
                        <div style={{ height: 5, width: '100%', background: theme.top }} />
                        <div className="dir-banner-wrap position-relative">
                          <img src={col.image} alt={col.name} className="dir-banner-img" loading="lazy" />
                          <span className="dir-nirf-tag">{col.nirfBadge}</span>
                          <span className="dir-ctc-pill">{col.highestPackage}</span>
                          {col.photoCount > 1 && (
                            <span
                              className="badge bg-dark bg-opacity-75 text-white position-absolute bottom-0 end-0 m-2"
                              style={{ fontSize: '0.7rem' }}
                            >
                              <i className="bi bi-images me-1" />
                              {col.photoCount}
                            </span>
                          )}
                        </div>

                        <div className="p-3 p-sm-4 d-flex flex-column flex-grow-1">
                          <div className="d-flex justify-content-between align-items-center small text-muted mb-1">
                            <span>
                              {col.city}
                              {col.state ? `, ${col.state}` : ''} •{' '}
                              <span
                                className="fw-bold px-2 py-0.5 rounded-pill"
                                style={{
                                  backgroundColor: theme.badgeBg,
                                  color: theme.badgeColor,
                                  fontSize: '0.7rem',
                                }}
                              >
                                {col.type}
                              </span>
                            </span>
                            <span className="dir-rating-box">★ {col.rating}</span>
                          </div>

                          <h3 className="h6 fw-bold mb-2" style={{ color: '#0b2545' }}>
                            <Link
                              href={detailHref(col)}
                              className="text-decoration-none"
                              style={{ color: '#0b2545' }}
                              onClick={(e) => e.stopPropagation()}
                            >
                              {col.name}
                            </Link>
                          </h3>

                          <div
                            className="dir-stats-box mb-3"
                            style={{
                              background: theme.statsBg,
                              borderColor: theme.statsBorder,
                            }}
                          >
                            <div>
                              <div className="dir-stat-k">Fees</div>
                              <div className="dir-stat-v">{col.firstYearFees}</div>
                            </div>
                            <div>
                              <div className="dir-stat-k">Avg</div>
                              <div className="dir-stat-v text-success">{col.avgPackage}</div>
                            </div>
                            <div>
                              <div className="dir-stat-k">Highest</div>
                              <div className="dir-stat-v" style={{ color: theme.accent }}>
                                {col.highestPackage}
                              </div>
                            </div>
                            <div>
                              <div className="dir-stat-k">Placement</div>
                              <div className="dir-stat-v">{col.placementRate}</div>
                            </div>
                          </div>

                          <div className="form-check mb-3" onClick={(e) => e.stopPropagation()}>
                            <input
                              type="checkbox"
                              className="form-check-input"
                              checked={compareIds.includes(col.id)}
                              onChange={() => toggle(compareIds, col.id, setCompareIds)}
                            />
                            <label className="form-check-label small text-secondary">
                              Add to Compare
                            </label>
                          </div>

                          <div className="mt-auto d-flex gap-2" onClick={(e) => e.stopPropagation()}>
                            <button
                              type="button"
                              onClick={() => setBrochureCollege(col)}
                              className="dir-btn-brochure flex-fill"
                            >
                              Brochure
                            </button>
                            <Link
                              href={detailHref(col)}
                              className="dir-btn-view flex-fill"
                              style={{ background: theme.btnGrad }}
                            >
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
    <Suspense fallback={<div className="py-5 text-center small text-muted">Loading...</div>}>
      <CollegesDirectoryContent />
    </Suspense>
  );
}