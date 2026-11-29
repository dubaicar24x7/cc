'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import BrochureModal from '@/components/colleges/BrochureModal';
import { resolveCollegesList } from '@/data/collegesData';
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

export default function CollegesPage({ colleges = [] }) {
  const [selectedStreams, setSelectedStreams] = useState([]);
  const [selectedTypes, setSelectedTypes] = useState([]);
  const [selectedRegions, setSelectedRegions] = useState([]);
  const [sortBy, setSortBy] = useState('nirf');
  const [compareIds, setCompareIds] = useState([]);
  const [brochureCollege, setBrochureCollege] = useState(null);

  const allColleges = useMemo(() => resolveCollegesList(colleges), [colleges]);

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

  const filteredColleges = useMemo(() => {
    const base = allColleges.filter((col) => {
      if (selectedStreams.length > 0 && !selectedStreams.includes(col.categoryKey)) {
        return false;
      }
      if (selectedTypes.length > 0 && !selectedTypes.includes(col.type)) {
        return false;
      }
      if (selectedRegions.length > 0 && !selectedRegions.includes(col.regionKey)) {
        return false;
      }
      return true;
    });

    const sorted = [...base];
    if (sortBy === 'pkg_desc') {
      sorted.sort((a, b) => b.pkgNum - a.pkgNum);
    } else if (sortBy === 'fees_asc') {
      sorted.sort((a, b) => a.feesNum - b.feesNum);
    } else if (sortBy === 'rating_desc') {
      sorted.sort((a, b) => Number(b.rating) - Number(a.rating));
    } else {
      sorted.sort((a, b) => a.rank - b.rank);
    }
    return sorted;
  }, [allColleges, selectedStreams, selectedTypes, selectedRegions, sortBy]);

  const filterSignature = `${selectedStreams.join(',')}|${selectedTypes.join(',')}|${selectedRegions.join(',')}|${sortBy}`;

  return (
    <div className="colleges-dir-page">
      <div className="container">
        <div className="mb-4">
          <div className="colleges-breadcrumb">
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
                href="/#compare"
                className="btn btn-sm rounded-pill px-3 py-2 fw-bold"
                style={{ backgroundColor: '#eab308', color: '#0b2545' }}
              >
                <i className="bi bi-bar-chart-steps me-1"></i>
                Compare Selected ({compareIds.length})
              </Link>
            )}
          </div>
        </div>

        <div className="row g-4 align-items-start">
          <div className="col-lg-3">
            <aside className="dir-sidebar-glass sticky-lg-top" style={{ top: '24px' }}>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h2 className="h6 fw-bold mb-0" style={{ color: '#0b2545' }}>
                  Filters
                </h2>
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="btn btn-link btn-sm p-0 text-decoration-none fw-bold"
                  style={{ color: '#ea580c', fontSize: '0.78rem' }}
                >
                  Reset All
                </button>
              </div>

              <div className="dir-filter-group-title">Stream / Discipline</div>
              {STREAM_OPTIONS.map((opt) => (
                <label key={opt.key} className="dir-checkbox-label">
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
                <label key={opt.key} className="dir-checkbox-label">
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
                <label key={reg} className="dir-checkbox-label">
                  <input
                    type="checkbox"
                    className="form-check-input mt-0"
                    checked={selectedRegions.includes(reg)}
                    onChange={() => toggleItem(selectedRegions, reg, setSelectedRegions)}
                  />
                  <span>{reg}</span>
                </label>
              ))}
            </aside>
          </div>

          <div className="col-lg-9">
            <div className="dir-toolbar-glass d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
              <div className="small fw-bold" style={{ color: '#0b2545' }}>
                Showing {filteredColleges.length} of {allColleges.length} Premier Colleges
              </div>

              <div className="d-flex align-items-center gap-2">
                <label htmlFor="sortColleges" className="small text-muted mb-0">
                  Sort By:
                </label>
                <select
                  id="sortColleges"
                  className="form-select form-select-sm fw-semibold"
                  style={{ width: 'auto', minWidth: '195px', color: '#0b2545' }}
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

            {filteredColleges.length === 0 ? (
              <div className="dir-sidebar-glass text-center py-5">
                <h5 className="fw-bold mb-2" style={{ color: '#0b2545' }}>
                  No colleges match the selected filters
                </h5>
                <p className="text-muted small mb-3">
                  Try clearing one or more filters to view all premier institutions.
                </p>
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="btn btn-sm fw-bold text-white rounded-pill px-4"
                  style={{ backgroundColor: '#f97316' }}
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div className="row g-4">
                {filteredColleges.map((col, idx) => {
                  const isCompared = compareIds.includes(col.id);
                  return (
                    <div key={`${filterSignature}-${col.id}`} className="col-md-6">
                      <article
                        className="dir-college-card"
                        style={{ animationDelay: `${Math.min(idx * 0.04, 0.25)}s` }}
                      >
                        <div className="dir-banner-wrap">
                          <img
                            src={col.image}
                            alt={col.name}
                            className="dir-banner-img"
                            loading="lazy"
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
                          />
                        </div>

                        <div className="p-3 d-flex flex-column flex-grow-1">
                          <div className="small text-muted mb-1" style={{ fontSize: '0.73rem' }}>
                            <i className="bi bi-geo-alt-fill text-danger me-1"></i>
                            {col.city}, {col.state} •{' '}
                            <span className="fw-semibold" style={{ color: '#2563eb' }}>
                              {col.type}
                            </span>
                          </div>

                          <h3 className="h6 fw-bold mb-2" style={{ color: '#0b2545' }}>
                            {col.name}
                          </h3>

                          <div className="d-flex justify-content-between align-items-center gap-2 mb-3">
                            <div className="d-flex align-items-center gap-2">
                              <span className="dir-rating-box">
                                <i className="bi bi-star-fill me-1"></i>
                                {col.rating}
                              </span>
                              <span className="small text-muted" style={{ fontSize: '0.72rem' }}>
                                ({col.reviews})
                              </span>
                            </div>
                            <span className="dir-accred-pill text-end">{col.accreditation}</span>
                          </div>

                          <div className="dir-stats-box mb-2">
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

                          <div className="dir-exams-strip mb-2 text-truncate">
                            <i className="bi bi-file-earmark-text me-1 text-primary"></i>
                            <strong>Exams:</strong> {col.exams}
                          </div>

                          <div className="form-check mb-3">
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
                              style={{ fontSize: '0.76rem' }}
                            >
                              Add to Compare
                            </label>
                          </div>

                          <div className="mt-auto d-flex gap-2">
                            <button
                              type="button"
                              onClick={() => setBrochureCollege(col)}
                              className="dir-btn-brochure flex-fill"
                            >
                              <i className="bi bi-download me-1"></i>Brochure
                            </button>
                            <Link
                              href={`/colleges/${col.id}`}
                              className="dir-btn-view flex-fill"
                            >
                              View Details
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

      <BrochureModal
        college={brochureCollege}
        onClose={() => setBrochureCollege(null)}
      />
    </div>
  );
}
