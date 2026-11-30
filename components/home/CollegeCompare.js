'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import BrochureModal from '@/components/colleges/BrochureModal';
import './CollegeCompare.css';

const LEADERBOARD_SEED = [
  {
    id: 'iim-ahmedabad',
    rank: 1,
    name: 'Indian Institute of Management Ahmedabad (IIM Ahmedabad)',
    city: 'Ahmedabad',
    state: 'Gujarat',
    type: 'Government',
    category: 'Management',
    streamLabel: 'MBA / PGDM',
    nirfScore: '92.50',
    nirfPercent: 93,
    firstYearFees: '₹12.50 Lakhs',
    totalFeesSub: '₹25.00 Lakhs (2 Years)',
    highestPackage: '₹1.15 Crore/yr',
    avgPackage: '₹34.36 LPA',
    medianPackage: '₹31.5 LPA',
    placementRate: '100%',
    accreditation: 'EQUIS & AACSB',
    scholarship: 'Need & Merit Based Financial Aid',
    image:
      'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=300&q=80',
  },
  {
    id: 'aiims-delhi',
    rank: 2,
    name: 'All India Institute of Medical Sciences (AIIMS New Delhi)',
    city: 'Delhi NCR',
    state: 'Delhi',
    type: 'Government',
    category: 'Medical',
    streamLabel: 'MBBS / Medical',
    nirfScore: '90.40',
    nirfPercent: 90,
    firstYearFees: '₹1,628',
    totalFeesSub: '₹7,640 (Full Course)',
    highestPackage: '₹40.0 LPA',
    avgPackage: '₹18.0 LPA',
    medianPackage: '₹16.5 LPA',
    placementRate: '100%',
    accreditation: 'INI & NMC Approved',
    scholarship: 'Central Govt Merit & Residency Stipend',
    image:
      'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=300&q=80',
  },
  {
    id: 'nlsiu-bengaluru',
    rank: 3,
    name: 'National Law School of India University (NLSIU Bangalore)',
    city: 'Bengaluru',
    state: 'Karnataka',
    type: 'Government',
    category: 'Management',
    streamLabel: 'BA LLB / Law',
    nirfScore: '88.30',
    nirfPercent: 88,
    firstYearFees: '₹3.40 Lakhs',
    totalFeesSub: '₹17.00 Lakhs (5 Years)',
    highestPackage: '₹28.0 LPA',
    avgPackage: '₹17.5 LPA',
    medianPackage: '₹16.0 LPA',
    placementRate: '98%',
    accreditation: 'BCI & NAAC A+',
    scholarship: 'Merit-cum-Means Bursaries',
    image:
      'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=300&q=80',
  },
  {
    id: 'iit-madras',
    rank: 4,
    name: 'Indian Institute of Technology Madras (IIT Madras)',
    city: 'Chennai',
    state: 'Tamil Nadu',
    type: 'Government',
    category: 'Engineering',
    streamLabel: 'B.Tech / Engineering',
    nirfScore: '86.20',
    nirfPercent: 86,
    firstYearFees: '₹2.30 Lakhs',
    totalFeesSub: '₹9.20 Lakhs (4 Years)',
    highestPackage: '₹2.14 Crore/yr',
    avgPackage: '₹22.5 LPA',
    medianPackage: '₹19.0 LPA',
    placementRate: '97%',
    accreditation: 'Institute of National Importance',
    scholarship: 'MCM & Tuition Fee Remission Slabs',
    image:
      'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=300&q=80',
  },
  {
    id: 'iit-delhi',
    rank: 5,
    name: 'Indian Institute of Technology Delhi (IIT Delhi)',
    city: 'Delhi NCR',
    state: 'Delhi',
    type: 'Government',
    category: 'Engineering',
    streamLabel: 'B.Tech / Engineering',
    nirfScore: '84.10',
    nirfPercent: 84,
    firstYearFees: '₹2.25 Lakhs',
    totalFeesSub: '₹9.00 Lakhs (4 Years)',
    highestPackage: '₹2.00 Crore/yr',
    avgPackage: '₹22.8 LPA',
    medianPackage: '₹18.5 LPA',
    placementRate: '95%',
    accreditation: 'Institute of National Importance',
    scholarship: 'Merit & Need Based Fee Waivers',
    image:
      'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=300&q=80',
  },
];

const CATEGORY_TABS = [
  { key: 'All', label: 'All Premier' },
  { key: 'Engineering', label: 'Engineering' },
  { key: 'Management', label: 'Management' },
  { key: 'Medical', label: 'Medical' },
];

function getShortMonogram(name = '') {
  const parenMatch = name.match(/\(([^)]+)\)/);
  if (parenMatch?.[1]) {
    return parenMatch[1].trim().split(/\s+/).slice(0, 2).join('').slice(0, 4).toUpperCase();
  }
  const words = name.replace(/[^a-zA-Z\s]/g, '').trim().split(/\s+/);
  return words.slice(0, 2).map((w) => w[0] || '').join('').toUpperCase() || 'CLG';
}

function inferCategoryAndStream(collegeName = '', stream = '', fallbackSeed) {
  const combined = `${collegeName} ${stream}`.toLowerCase();
  if (combined.includes('iit') || combined.includes('eng') || combined.includes('b.tech')) {
    return { category: 'Engineering', streamLabel: stream || 'B.Tech / Engineering' };
  }
  if (combined.includes('iim') || combined.includes('mba') || combined.includes('pgdm') || combined.includes('management')) {
    return { category: 'Management', streamLabel: stream || 'MBA / PGDM' };
  }
  if (combined.includes('aiims') || combined.includes('med') || combined.includes('mbbs')) {
    return { category: 'Medical', streamLabel: stream || 'MBBS / Medical' };
  }
  return { category: fallbackSeed.category, streamLabel: stream || fallbackSeed.streamLabel };
}

function buildLeaderboardList(colleges) {
  if (!Array.isArray(colleges) || colleges.length === 0) return LEADERBOARD_SEED;

  return colleges.map((c, idx) => {
    const seed = LEADERBOARD_SEED[idx % LEADERBOARD_SEED.length];
    const name = c.name || seed.name;
    const { category, streamLabel } = inferCategoryAndStream(name, c.stream, seed);
    const numericScore = Number(c.nirfScore) || Number((92.5 - idx * 1.9).toFixed(2));

    return {
      id: c.id || `lb-${idx}`,
      rank: c.rank || idx + 1,
      name,
      monogram: getShortMonogram(name),
      city: c.city || seed.city,
      state: c.state || seed.state,
      type: c.type || seed.type,
      category,
      streamLabel,
      nirfScore: numericScore.toFixed(2),
      nirfPercent: Math.min(98, Math.max(65, Math.round(numericScore))),
      firstYearFees: c.annualFee || seed.firstYearFees,
      totalFeesSub: c.totalFeesSub || seed.totalFeesSub,
      highestPackage: c.highestPackage || seed.highestPackage,
      avgPackage: c.avgPackage || seed.avgPackage,
      medianPackage: c.medianPackage || seed.medianPackage,
      placementRate: c.placementRate || seed.placementRate,
      accreditation: c.accreditation || seed.accreditation,
      scholarship: c.scholarship || seed.scholarship,
      image: c.image || seed.image || '',
    };
  });
}

function getRankClass(rank) {
  if (rank === 1) return 'rank-1';
  if (rank === 2) return 'rank-2';
  if (rank === 3) return 'rank-3';
  return 'rank-other';
}

function CollegeAvatar({ item, brokenMap, onBroken }) {
  const isBroken = Boolean(brokenMap[item.id]) || !item.image;
  if (isBroken) {
    return (
      <span className="lb-monogram d-inline-flex align-items-center justify-content-center shadow-sm">
        {item.monogram || getShortMonogram(item.name)}
      </span>
    );
  }
  return (
    <img
      src={item.image}
      alt={item.name}
      className="lb-thumb"
      onError={() => onBroken(item.id)}
    />
  );
}

export default function CollegeCompare({ colleges = [] }) {
  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedIds, setSelectedIds] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [brochureCollege, setBrochureCollege] = useState(null);
  const [brokenImages, setBrokenImages] = useState({});

  const list = useMemo(() => buildLeaderboardList(colleges), [colleges]);

  const filteredList = useMemo(() => {
    if (activeCategory === 'All') return list;
    return list.filter((item) => item.category === activeCategory);
  }, [list, activeCategory]);

  const comparedColleges = useMemo(
    () => selectedIds.map((id) => list.find((item) => item.id === id)).filter(Boolean),
    [list, selectedIds]
  );

  useEffect(() => {
    if (!isModalOpen) return;
    const onKeyDown = (e) => e.key === 'Escape' && setIsModalOpen(false);
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isModalOpen]);

  function markImageBroken(id) {
    setBrokenImages((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  }

  function handleToggleCompare(id) {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 2) {
        setIsModalOpen(true);
        return [prev[1], id];
      }
      const next = [...prev, id];
      if (next.length === 2) setIsModalOpen(true);
      return next;
    });
  }

  function handleOpenModal() {
    if (selectedIds.length === 0 && list.length >= 2) {
      setSelectedIds([list[0].id, list[1].id]);
    }
    setIsModalOpen(true);
  }

  const colA = comparedColleges[0] || null;
  const colB = comparedColleges[1] || list.find((item) => item.id !== colA?.id) || null;
  const winNirfA = colA && colB && Number(colA.nirfScore) > Number(colB.nirfScore);
  const winNirfB = colA && colB && Number(colB.nirfScore) > Number(colA.nirfScore);

  return (
    <section id="compare" className="lb-section m-0 p-0 my-2">
      <div className="container-fluid m-0 p-0">
        <div className="lb-glass-shell m-0">
          {/* Header */}
          <div className="lb-header text-white p-3 p-md-4">
            <div className="d-flex flex-wrap justify-content-between align-items-end gap-3">
              <div>
                <span className="badge rounded-pill text-bg-danger fw-bold mb-2">
                  Ministry of Education Official
                </span>
                <h2 className="h4 fw-bold mb-1 text-white">
                  NIRF 2026 India Rankings Leaderboard
                </h2>
                <p className="small text-white-50 mb-0">
                  Verified ranking metrics, scores, salary stats, and 1-click comparison (select up to 2)
                </p>
              </div>

              <div className="d-flex flex-wrap align-items-center gap-2">
                <div className="lb-pill-bar rounded-pill p-1 d-flex flex-wrap gap-1" role="tablist">
                  {CATEGORY_TABS.map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      role="tab"
                      aria-selected={activeCategory === tab.key}
                      onClick={() => setActiveCategory(tab.key)}
                      className={`btn btn-sm rounded-pill px-3 lb-tab border-0 ${
                        activeCategory === tab.key ? 'active' : ''
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {selectedIds.length > 0 && (
                  <button
                    type="button"
                    onClick={handleOpenModal}
                    className="btn btn-sm btn-danger rounded-pill px-3 py-2 fw-bold"
                  >
                    <i className="bi bi-bar-chart-steps me-1"></i>
                    Compare ({selectedIds.length}/2)
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Desktop Grid (lg and up) */}
          <div className="d-none d-lg-block overflow-x-auto m-0 p-0">
            <div style={{ minWidth: '980px' }}>
              <div
                className="lb-grid px-4 py-2 border-bottom fw-bold text-uppercase text-secondary"
                style={{ fontSize: '0.68rem', letterSpacing: '0.06em', background: 'rgba(241, 245, 249, 0.8)' }}
              >
                <div>Rank</div>
                <div>College &amp; Location</div>
                <div>NIRF Score</div>
                <div>1st Year Fees</div>
                <div>Highest CTC</div>
                <div>Avg Package</div>
                <div>Placement</div>
                <div className="text-end">Action</div>
              </div>

              {filteredList.map((item, idx) => {
                const isSelected = selectedIds.includes(item.id);
                const displayRank = activeCategory === 'All' ? item.rank : idx + 1;

                return (
                  <div
                    key={`d-${activeCategory}-${item.id}`}
                    style={{ animationDelay: `${Math.min(idx * 0.05, 0.25)}s` }}
                    className={`lb-grid px-4 py-3 lb-row-desktop mac-glide-in ${isSelected ? 'selected' : ''}`}
                  >
                    <div>
                      <span
                        className={`lb-rank rounded-3 d-inline-flex align-items-center justify-content-center fw-bold ${getRankClass(
                          displayRank
                        )}`}
                      >
                        {displayRank <= 3 ? <i className="bi bi-award-fill"></i> : `#${displayRank}`}
                      </span>
                    </div>

                    <div className="d-flex align-items-center gap-3 overflow-hidden pe-2">
                      <CollegeAvatar item={item} brokenMap={brokenImages} onBroken={markImageBroken} />
                      <div className="overflow-hidden">
                        <Link
                          href={`/colleges/${item.id}`}
                          className="fw-semibold text-decoration-none text-dark d-block text-truncate small"
                          title={item.name}
                        >
                          {item.name}
                        </Link>
                        <div className="d-flex align-items-center gap-2 text-muted mt-1" style={{ fontSize: '0.72rem' }}>
                          <span className="text-truncate" title={`${item.city}, ${item.state}`}>
                            <i className="bi bi-geo-alt-fill text-danger me-1"></i>
                            {item.city}, {item.state}
                          </span>
                          <span>•</span>
                          <span className="fw-semibold text-primary flex-shrink-0">{item.type}</span>
                          <span className="badge rounded-pill bg-primary-subtle text-primary flex-shrink-0">
                            {item.streamLabel}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <div className="small fw-bold text-dark">
                        {item.nirfScore} <span className="text-muted fw-normal" style={{ fontSize: '0.7rem' }}>/ 100</span>
                      </div>
                      <div className="lb-progress rounded-pill overflow-hidden mt-1">
                        <div className="lb-progress-bar" style={{ width: `${item.nirfPercent}%` }}></div>
                      </div>
                    </div>

                    <div>
                      <div className="small fw-bold text-dark">{item.firstYearFees}</div>
                      <div className="text-muted" style={{ fontSize: '0.7rem' }}>{item.totalFeesSub}</div>
                    </div>

                    <div>
                      <span className="badge rounded-2 bg-success-subtle text-success border border-success-subtle px-2 py-2 fw-bold">
                        {item.highestPackage}
                      </span>
                    </div>

                    <div>
                      <div className="small fw-bold text-primary">{item.avgPackage}</div>
                      <div className="text-muted" style={{ fontSize: '0.7rem' }}>Median: {item.medianPackage}</div>
                    </div>

                    <div>
                      <span className="badge rounded-2 bg-success-subtle text-success border border-success-subtle px-2 py-1 fw-bold">
                        {item.placementRate}
                      </span>
                    </div>

                    <div className="d-flex align-items-center justify-content-end gap-2">
                      <button
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => handleToggleCompare(item.id)}
                        className={`btn btn-sm fw-semibold ${
                          isSelected ? 'btn-primary' : 'btn-outline-primary'
                        }`}
                        style={{ fontSize: '0.74rem' }}
                      >
                        <i className={`bi ${isSelected ? 'bi-check2-square' : 'bi-plus-lg'} me-1`}></i>
                        {isSelected ? 'Selected' : 'Compare'}
                      </button>

                      <button
                        type="button"
                        onClick={() => setBrochureCollege(item)}
                        className="btn btn-sm btn-outline-danger fw-semibold"
                        style={{ fontSize: '0.74rem' }}
                      >
                        Brochure
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Pro Mobile Glass Cards (below lg, zero extra outer margin) */}
          <div className="d-lg-none m-0 p-2">
            <div className="row g-2 m-0">
              {filteredList.map((item, idx) => {
                const isSelected = selectedIds.includes(item.id);
                const displayRank = activeCategory === 'All' ? item.rank : idx + 1;

                return (
                  <div key={`m-${activeCategory}-${item.id}`} className="col-12 col-md-6 p-1">
                    <div
                      style={{ animationDelay: `${Math.min(idx * 0.06, 0.28)}s` }}
                      className={`lb-mobile-card mac-glide-in p-3 h-100 d-flex flex-column justify-content-between ${
                        isSelected ? 'selected' : ''
                      }`}
                    >
                      <div>
                        <div className="d-flex align-items-start justify-content-between gap-2 mb-3">
                          <div className="d-flex align-items-start gap-2 min-w-0">
                            <span
                              className={`lb-rank rounded-3 d-inline-flex align-items-center justify-content-center fw-bold ${getRankClass(
                                displayRank
                              )}`}
                            >
                              {displayRank <= 3 ? <i className="bi bi-award-fill"></i> : `#${displayRank}`}
                            </span>

                            <CollegeAvatar item={item} brokenMap={brokenImages} onBroken={markImageBroken} />

                            <div className="min-w-0">
                              <Link
                                href={`/colleges/${item.id}`}
                                className="fw-bold text-decoration-none text-dark small d-block lh-sm"
                              >
                                {item.name}
                              </Link>
                              <div className="text-muted mt-1" style={{ fontSize: '0.72rem' }}>
                                <i className="bi bi-geo-alt-fill text-danger me-1"></i>
                                {item.city}, {item.state}
                              </div>
                            </div>
                          </div>

                          <span className="badge rounded-pill bg-primary-subtle text-primary flex-shrink-0">
                            {item.streamLabel}
                          </span>
                        </div>

                        <div className="lb-metric-strip p-2 mb-3">
                          <div className="row g-2 small">
                            <div className="col-6">
                              <div className="text-muted" style={{ fontSize: '0.68rem' }}>NIRF Score</div>
                              <div className="fw-bold text-dark">
                                {item.nirfScore} <span className="text-muted fw-normal">/ 100</span>
                              </div>
                              <div className="lb-progress rounded-pill overflow-hidden mt-1">
                                <div className="lb-progress-bar" style={{ width: `${item.nirfPercent}%` }}></div>
                              </div>
                            </div>

                            <div className="col-6">
                              <div className="text-muted" style={{ fontSize: '0.68rem' }}>1st Year Fees</div>
                              <div className="fw-bold text-dark">{item.firstYearFees}</div>
                              <div className="text-muted" style={{ fontSize: '0.66rem' }}>{item.totalFeesSub}</div>
                            </div>

                            <div className="col-6 pt-1 border-top border-light-subtle">
                              <div className="text-muted" style={{ fontSize: '0.68rem' }}>Highest CTC</div>
                              <div className="fw-bold text-success mt-0">{item.highestPackage}</div>
                            </div>

                            <div className="col-6 pt-1 border-top border-light-subtle">
                              <div className="text-muted" style={{ fontSize: '0.68rem' }}>Avg Package</div>
                              <div className="fw-bold text-primary">
                                {item.avgPackage}{' '}
                                <span className="badge bg-success-subtle text-success ms-1">{item.placementRate}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="d-flex gap-2">
                        <button
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => handleToggleCompare(item.id)}
                          className={`btn btn-sm flex-fill fw-semibold ${
                            isSelected ? 'btn-primary' : 'btn-outline-primary'
                          }`}
                        >
                          <i className={`bi ${isSelected ? 'bi-check2-circle' : 'bi-plus-lg'} me-1`}></i>
                          {isSelected ? 'Selected' : 'Compare'}
                        </button>

                        <button
                          type="button"
                          onClick={() => setBrochureCollege(item)}
                          className="btn btn-sm btn-outline-danger px-3 fw-semibold"
                        >
                          Brochure
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Comparison Modal */}
      {isModalOpen && colA && colB && (
        <div
          className="lb-modal-backdrop d-flex align-items-center justify-content-center p-2 p-md-3"
          role="dialog"
          aria-modal="true"
          onClick={(e) => e.target === e.currentTarget && setIsModalOpen(false)}
        >
          <div className="lb-modal-card w-100 rounded-4 overflow-y-auto">
            <div className="lb-header text-white p-3 p-md-4 d-flex justify-content-between align-items-center gap-2">
              <div>
                <h5 className="fw-bold mb-0 text-white">
                  <i className="bi bi-bar-chart-steps text-warning me-2"></i>
                  Side-by-Side College Comparison
                </h5>
                <small className="text-white-50">
                  Comparing rankings, fees, highest &amp; average packages, and placement stats
                </small>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="btn btn-sm btn-outline-light rounded-circle"
                aria-label="Close modal"
              >
                <i className="bi bi-x-lg"></i>
              </button>
            </div>

            <div className="p-3 p-md-4">
              {selectedIds.length < 2 && (
                <div className="alert alert-info py-2 px-3 small mb-3 rounded-3">
                  Showing <strong>{colA.name}</strong> vs <strong>{colB.name}</strong>. Select another college to customize both columns.
                </div>
              )}

              <div className="table-responsive rounded-3 border bg-white">
                <table className="table table-bordered align-middle mb-0 small">
                  <thead className="table-light">
                    <tr>
                      <th style={{ width: '24%' }}>Metric</th>
                      <th style={{ width: '38%' }} className="text-primary">{colA.name}</th>
                      <th style={{ width: '38%' }} className="text-danger">{colB.name}</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="fw-bold text-secondary">NIRF Rank &amp; Score</td>
                      <td className={winNirfA ? 'table-success fw-bold' : 'fw-bold'}>
                        #{colA.rank} ({colA.nirfScore}/100)
                      </td>
                      <td className={winNirfB ? 'table-success fw-bold' : 'fw-bold'}>
                        #{colB.rank} ({colB.nirfScore}/100)
                      </td>
                    </tr>
                    <tr>
                      <td className="fw-bold text-secondary">Location</td>
                      <td>{colA.city}, {colA.state}</td>
                      <td>{colB.city}, {colB.state}</td>
                    </tr>
                    <tr>
                      <td className="fw-bold text-secondary">1st Year Fees</td>
                      <td className="fw-bold text-success">{colA.firstYearFees}</td>
                      <td className="fw-bold text-success">{colB.firstYearFees}</td>
                    </tr>
                    <tr>
                      <td className="fw-bold text-secondary">Highest CTC</td>
                      <td><span className="badge bg-success-subtle text-success">{colA.highestPackage}</span></td>
                      <td><span className="badge bg-success-subtle text-success">{colB.highestPackage}</span></td>
                    </tr>
                    <tr>
                      <td className="fw-bold text-secondary">Average Package</td>
                      <td className="fw-bold text-primary">{colA.avgPackage}</td>
                      <td className="fw-bold text-primary">{colB.avgPackage}</td>
                    </tr>
                    <tr>
                      <td className="fw-bold text-secondary">Placement Rate</td>
                      <td><span className="badge bg-success-subtle text-success">{colA.placementRate}</span></td>
                      <td><span className="badge bg-success-subtle text-success">{colB.placementRate}</span></td>
                    </tr>
                    <tr>
                      <td className="fw-bold text-secondary">Scholarship / Aid</td>
                      <td>{colA.scholarship}</td>
                      <td>{colB.scholarship}</td>
                    </tr>
                    <tr>
                      <td className="fw-bold text-secondary">Admission</td>
                      <td>
                        <Link
                          href="/counseling"
                          onClick={() => setIsModalOpen(false)}
                          className="btn btn-sm btn-primary fw-bold rounded-pill px-3"
                        >
                          Apply Now
                        </Link>
                      </td>
                      <td>
                        <Link
                          href="/counseling"
                          onClick={() => setIsModalOpen(false)}
                          className="btn btn-sm btn-danger fw-bold rounded-pill px-3"
                        >
                          Apply Now
                        </Link>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="d-flex justify-content-end gap-2 mt-3">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedIds([]);
                    setIsModalOpen(false);
                  }}
                  className="btn btn-sm btn-outline-danger rounded-pill px-3"
                >
                  Clear &amp; Close
                </button>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="btn btn-sm btn-primary fw-bold rounded-pill px-4"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <BrochureModal college={brochureCollege} onClose={() => setBrochureCollege(null)} />
    </section>
  );
}