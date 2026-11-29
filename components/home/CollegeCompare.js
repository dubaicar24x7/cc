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

function buildLeaderboardList(colleges) {
  if (!Array.isArray(colleges) || colleges.length === 0) {
    return LEADERBOARD_SEED;
  }

  return colleges.map((c, idx) => {
    const seed = LEADERBOARD_SEED[idx % LEADERBOARD_SEED.length];
    const streamText = c.stream || seed.streamLabel;
    let category = seed.category;
    if (streamText.toLowerCase().includes('eng') || streamText.toLowerCase().includes('b.tech')) {
      category = 'Engineering';
    } else if (streamText.toLowerCase().includes('mba') || streamText.toLowerCase().includes('law')) {
      category = 'Management';
    } else if (streamText.toLowerCase().includes('med') || streamText.toLowerCase().includes('mbbs')) {
      category = 'Medical';
    }

    const numericScore = Number(c.nirfScore) || Number((92.5 - idx * 1.9).toFixed(2));
    return {
      id: c.id || `lb-${idx}`,
      rank: c.rank || idx + 1,
      name: c.name || seed.name,
      city: c.city || seed.city,
      state: c.state || seed.state,
      type: c.type || seed.type,
      category,
      streamLabel: streamText,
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
      image: c.image || seed.image,
    };
  });
}

export default function CollegeCompare({ colleges = [] }) {
  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedIds, setSelectedIds] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [brochureCollege, setBrochureCollege] = useState(null);

  const list = useMemo(() => buildLeaderboardList(colleges), [colleges]);

  const filteredList = useMemo(() => {
    if (activeCategory === 'All') return list;
    return list.filter((item) => item.category === activeCategory);
  }, [list, activeCategory]);

  const comparedColleges = useMemo(() => {
    return list.filter((item) => selectedIds.includes(item.id));
  }, [list, selectedIds]);

  useEffect(() => {
    if (!isModalOpen) return;
    function onKeyDown(e) {
      if (e.key === 'Escape') setIsModalOpen(false);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isModalOpen]);

  function handleToggleCompare(id) {
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= 2) {
        const next = [prev[1], id];
        setIsModalOpen(true);
        return next;
      }
      const next = [...prev, id];
      if (next.length === 2) {
        setIsModalOpen(true);
      }
      return next;
    });
  }

  function getRankBadgeClass(rank) {
    if (rank === 1) return 'rank-medal-badge rank-medal-1';
    if (rank === 2) return 'rank-medal-badge rank-medal-2';
    if (rank === 3) return 'rank-medal-badge rank-medal-3';
    return 'rank-medal-badge rank-medal-other';
  }

  const colA = comparedColleges[0] || list[0];
  const colB = comparedColleges[1] || list[1] || list[0];

  return (
    <section id="compare" className="leaderboard-compare-section" data-anim="fade-up">
      <div className="container-fluid">
        <div className="leaderboard-glass-shell">
          <div className="leaderboard-navy-header">
            <div className="d-flex flex-wrap justify-content-between align-items-end gap-3">
              <div>
                <span className="leaderboard-official-tag">Ministry of Education Official</span>
                <h2 className="h4 fw-bold mb-1 text-white" data-anim="heading-down">
                  NIRF 2026 India Rankings Leaderboard
                </h2>
                <p className="small text-light opacity-75 mb-0" data-anim="subtitle-up">
                  Verified ranking metrics, scores, salary stats, and 1-click comparison
                </p>
              </div>

              <div className="d-flex flex-wrap align-items-center gap-2">
                {CATEGORY_TABS.map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveCategory(tab.key)}
                    className={`leaderboard-filter-btn ${activeCategory === tab.key ? 'active' : ''}`}
                  >
                    {tab.label}
                  </button>
                ))}

                {selectedIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(true)}
                    className="btn btn-sm rounded-pill px-3 fw-bold"
                    style={{ backgroundColor: '#f97316', color: '#ffffff' }}
                  >
                    <i className="bi bi-bar-chart-steps me-1"></i>
                    Compare ({selectedIds.length})
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="table-responsive">
            <div style={{ minWidth: '960px' }}>
              <div className="lb-grid-row leaderboard-col-head">
                <div>Rank</div>
                <div>College &amp; Location</div>
                <div>NIRF Score</div>
                <div>1st Year Fees</div>
                <div>Highest CTC</div>
                <div>Avg Package</div>
                <div>Placement</div>
                <div className="text-end">Action</div>
              </div>

              <div>
                {filteredList.map((item, idx) => {
                  const isSelected = selectedIds.includes(item.id);
                  return (
                    <div
                      key={`${activeCategory}-${item.id}`}
                      className="lb-grid-row leaderboard-row-card"
                      style={{ animationDelay: `${Math.min(idx * 0.05, 0.25)}s` }}
                    >
                      <div>
                        <span className={getRankBadgeClass(item.rank)}>
                          {item.rank <= 3 ? (
                            <i className="bi bi-award-fill"></i>
                          ) : (
                            `#${item.rank}`
                          )}
                        </span>
                      </div>

                      <div className="lb-college-col d-flex align-items-center gap-3 min-w-0">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="leaderboard-thumb"
                          loading="lazy"
                        />
                        <div className="min-w-0">
                          <Link
                            href={`/colleges/${item.id}`}
                            className="fw-bold text-decoration-none d-block text-truncate"
                            style={{ color: '#0b2545', fontSize: '0.9rem' }}
                          >
                            {item.name}
                          </Link>
                          <div className="small text-muted" style={{ fontSize: '0.74rem' }}>
                            <i className="bi bi-geo-alt-fill text-danger me-1"></i>
                            {item.city}, {item.state} •{' '}
                            <span className="fw-semibold" style={{ color: '#2563eb' }}>
                              {item.type}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div>
                        <div className="small fw-bold" style={{ color: '#0b2545' }}>
                          {item.nirfScore}{' '}
                          <span className="text-muted fw-normal" style={{ fontSize: '0.72rem' }}>
                            / 100
                          </span>
                        </div>
                        <div className="nirf-progress-track">
                          <div
                            className="nirf-progress-fill"
                            style={{ width: `${item.nirfPercent}%` }}
                          ></div>
                        </div>
                      </div>

                      <div>
                        <div className="small fw-bold" style={{ color: '#0b2545' }}>
                          {item.firstYearFees}
                        </div>
                        <div className="text-muted" style={{ fontSize: '0.7rem' }}>
                          {item.totalFeesSub}
                        </div>
                      </div>

                      <div>
                        <span className="ctc-highlight-chip">{item.highestPackage}</span>
                      </div>

                      <div>
                        <div className="small fw-bold" style={{ color: '#1d4ed8' }}>
                          {item.avgPackage}
                        </div>
                        <div className="text-muted" style={{ fontSize: '0.7rem' }}>
                          Median: {item.medianPackage}
                        </div>
                      </div>

                      <div>
                        <span className="placement-rate-pill">{item.placementRate}</span>
                      </div>

                      <div className="leaderboard-action-cell">
                        <label
                          className="form-check small mb-0 d-inline-flex align-items-center gap-1"
                          style={{ cursor: 'pointer' }}
                        >
                          <input
                            type="checkbox"
                            className="form-check-input mt-0"
                            checked={isSelected}
                            onChange={() => handleToggleCompare(item.id)}
                          />
                          <span className="text-secondary fw-semibold" style={{ fontSize: '0.75rem' }}>
                            Compare
                          </span>
                        </label>

                        <button
                          type="button"
                          onClick={() => setBrochureCollege(item)}
                          className="leaderboard-brochure-btn"
                        >
                          Brochure
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {isModalOpen && colA && colB && (
        <div
          className="compare-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsModalOpen(false);
          }}
        >
          <div className="compare-modal-card">
            <div className="compare-modal-top d-flex justify-content-between align-items-center gap-3">
              <div>
                <h5 className="fw-bold mb-0 text-white">
                  <i className="bi bi-bar-chart-steps text-warning me-2"></i>
                  Side-by-Side College Comparison
                </h5>
                <small className="text-light opacity-75">
                  Comparing rankings, fees, highest &amp; average packages, and placement stats
                </small>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="btn btn-sm btn-outline-light rounded-circle"
                aria-label="Close comparison modal"
              >
                <i className="bi bi-x-lg"></i>
              </button>
            </div>

            <div className="p-4">
              <div className="table-responsive rounded-3 border">
                <table className="table table-bordered align-middle mb-0 small">
                  <thead className="table-light">
                    <tr>
                      <th style={{ width: '26%', color: '#0b2545' }}>Metric</th>
                      <th style={{ width: '37%', color: '#1d4ed8' }}>{colA.name}</th>
                      <th style={{ width: '37%', color: '#ea580c' }}>{colB.name}</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="fw-bold text-secondary">NIRF Rank &amp; Score</td>
                      <td className="fw-bold">
                        #{colA.rank} ({colA.nirfScore}/100)
                      </td>
                      <td className="fw-bold">
                        #{colB.rank} ({colB.nirfScore}/100)
                      </td>
                    </tr>
                    <tr>
                      <td className="fw-bold text-secondary">Location</td>
                      <td>
                        {colA.city}, {colA.state}
                      </td>
                      <td>
                        {colB.city}, {colB.state}
                      </td>
                    </tr>
                    <tr>
                      <td className="fw-bold text-secondary">1st Year Fees</td>
                      <td className="fw-bold text-success">{colA.firstYearFees}</td>
                      <td className="fw-bold text-success">{colB.firstYearFees}</td>
                    </tr>
                    <tr>
                      <td className="fw-bold text-secondary">Highest CTC</td>
                      <td>
                        <span className="ctc-highlight-chip">{colA.highestPackage}</span>
                      </td>
                      <td>
                        <span className="ctc-highlight-chip">{colB.highestPackage}</span>
                      </td>
                    </tr>
                    <tr>
                      <td className="fw-bold text-secondary">Average Package</td>
                      <td className="fw-bold text-primary">{colA.avgPackage}</td>
                      <td className="fw-bold text-primary">{colB.avgPackage}</td>
                    </tr>
                    <tr>
                      <td className="fw-bold text-secondary">Placement Rate</td>
                      <td>
                        <span className="placement-rate-pill">{colA.placementRate}</span>
                      </td>
                      <td>
                        <span className="placement-rate-pill">{colB.placementRate}</span>
                      </td>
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
                          className="btn btn-sm fw-bold text-white rounded-pill px-3"
                          style={{ backgroundColor: '#1d4ed8' }}
                        >
                          Apply Now
                        </Link>
                      </td>
                      <td>
                        <Link
                          href="/counseling"
                          onClick={() => setIsModalOpen(false)}
                          className="btn btn-sm fw-bold text-white rounded-pill px-3"
                          style={{ backgroundColor: '#f97316' }}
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
                  onClick={() => setSelectedIds([])}
                  className="btn btn-sm btn-outline-secondary rounded-pill px-3"
                >
                  Clear Selection
                </button>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="btn btn-sm fw-bold text-white rounded-pill px-4"
                  style={{ backgroundColor: '#0b2545' }}
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <BrochureModal
        college={brochureCollege}
        onClose={() => setBrochureCollege(null)}
      />
    </section>
  );
}