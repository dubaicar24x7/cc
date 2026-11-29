'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { TOP_RANKED_COLLEGES } from '@/components/colleges/TopRankingCourse';
import './CollegeDetail.css';

const EXTRA_COLLEGE_DETAILS = {
  'iit-bombay': {
    established: '1958',
    about:
      'IIT Bombay is recognized globally as a premier institution for engineering, technology, design, and management education. Spread across a lush campus near Powai Lake in Mumbai, it offers undergraduate, postgraduate, and doctoral programmes with strong industry and research collaborations.',
    accreditationFull: 'Institute of National Importance (NIRF & NAAC A++)',
    facilities:
      'Wi-Fi Campus • Central Library • Hostels • Sports Complex • Gymnasium • Innovation Labs • Hospital • Auditorium',
    website: 'https://www.iitb.ac.in',
    courses: [
      {
        name: 'B.Tech Computer Science and Engineering',
        duration: '4 Years',
        fees: '₹2.28 Lakhs',
        eligibility: '10+2 with 75% + JEE Advanced',
      },
      {
        name: 'B.Tech Electrical Engineering',
        duration: '4 Years',
        fees: '₹2.28 Lakhs',
        eligibility: '10+2 with 75% + JEE Advanced',
      },
      {
        name: 'B.Tech Mechanical Engineering',
        duration: '4 Years',
        fees: '₹2.28 Lakhs',
        eligibility: '10+2 with 75% + JEE Advanced',
      },
      {
        name: 'M.Tech Artificial Intelligence & Data Science',
        duration: '2 Years',
        fees: '₹75,000',
        eligibility: 'B.Tech/BE with 60% + GATE',
      },
    ],
    recruiters: [
      'Google',
      'Microsoft',
      'Qualcomm',
      'Apple',
      'Goldman Sachs',
      'Uber',
      'Texas Instruments',
      'NVIDIA',
    ],
    reviewsList: [
      {
        student: 'Rohan Deshmukh',
        course: 'B.Tech CSE, Batch 2025',
        rating: '4.9',
        comment:
          'Outstanding peer group, coding culture, and top-tier placement drives across product and quant companies.',
      },
      {
        student: 'Ananya Nair',
        course: 'M.Tech AI, Batch 2026',
        rating: '4.8',
        comment:
          'Research labs, faculty mentorship, and campus life near Powai make it an unmatched technical institute.',
      },
    ],
  },
};

function buildCollegeDetail(slug) {
  const base =
    TOP_RANKED_COLLEGES.find((c) => c.id === slug) || TOP_RANKED_COLLEGES[0];
  const extra = EXTRA_COLLEGE_DETAILS[base.id] || {
    established: '1961',
    about: `${base.name} is a leading institution in ${base.city}, ${base.state} known for academic excellence, strong placement outcomes, and modern campus infrastructure across ${base.streamLabel}.`,
    accreditationFull: base.accreditation,
    facilities:
      'High-Speed Wi-Fi • Digital Library • Smart Classrooms • Hostels • Sports Arena • Career Cell',
    website: 'https://www.education.gov.in',
    courses: [
      {
        name: `${base.streamLabel} — Core Honours`,
        duration: '4 Years',
        fees: base.firstYearFees,
        eligibility: `Merit / ${base.exams}`,
      },
      {
        name: `${base.streamLabel} — Specialization Track`,
        duration: '3–4 Years',
        fees: base.firstYearFees,
        eligibility: `10+2 / Graduation + ${base.exams}`,
      },
      {
        name: 'Postgraduate Research & Analytics',
        duration: '2 Years',
        fees: '₹1.45 Lakhs',
        eligibility: 'Relevant Bachelor Degree + Entrance Score',
      },
    ],
    recruiters: [
      'Google',
      'Microsoft',
      'McKinsey & Co.',
      'Deloitte',
      'Goldman Sachs',
      'Tata Sons',
    ],
    reviewsList: [
      {
        student: 'Siddharth Verma',
        course: `${base.streamLabel}, Alumni`,
        rating: base.rating,
        comment:
          'Strong corporate connections, supportive faculty, and practical industry exposure throughout the programme.',
      },
    ],
  };

  return { ...base, ...extra };
}

export default function CollegeDetailPage() {
  const params = useParams();
  const slug = typeof params?.slug === 'string' ? params.slug : 'iit-bombay';
  const college = useMemo(() => buildCollegeDetail(slug), [slug]);

  const [activeTab, setActiveTab] = useState('Overview');
  const [brochureNotice, setBrochureNotice] = useState(false);

  const [studentName, setStudentName] = useState('');
  const [phone, setPhone] = useState('');
  const [interestedCourse, setInterestedCourse] = useState(college.streamLabel);
  const [submitted, setSubmitted] = useState(false);

  function handleCounselingSubmit(e) {
    e.preventDefault();
    if (!studentName.trim() || phone.trim().length < 10) return;
    setSubmitted(true);
    setStudentName('');
    setPhone('');
  }

  return (
    <div className="college-detail-page">
      {/* Top Banner */}
      <div
        className="college-banner-hero"
        style={{ backgroundImage: `url('${college.image}')` }}
      >
        <div className="college-banner-overlay"></div>
      </div>

      <div className="container">
        {/* Main College Header Card */}
        <div className="college-header-card mb-4">
          <div className="row align-items-center g-3">
            <div className="col-lg-7">
              <div className="d-flex align-items-start gap-3">
                <div className="college-thumb-box">
                  <img src={college.image} alt={college.name} />
                </div>

                <div>
                  <div className="d-flex flex-wrap gap-2 mb-2">
                    <span className="college-pill-nirf">
                      <i className="bi bi-trophy-fill me-1"></i>
                      {college.nirfBadge} RANK
                    </span>
                    <span className="college-pill-verified">
                      <i className="bi bi-patch-check-fill me-1"></i>
                      VERIFIED INSTITUTE
                    </span>
                    <span className="college-pill-naac">{college.accreditation}</span>
                  </div>

                  <h1 className="h4 fw-bold mb-1" style={{ color: '#0b2545' }}>
                    {college.name}
                  </h1>

                  <div className="small text-muted">
                    <i className="bi bi-geo-alt-fill text-danger me-1"></i>
                    {college.city}, {college.state} • Estd {college.established} •{' '}
                    <strong style={{ color: '#1d4ed8' }}>{college.type}</strong>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-lg-5">
              <div className="d-flex flex-wrap justify-content-lg-end gap-2">
                <Link href="/compare" className="college-btn-compare">
                  + Add to Compare
                </Link>
                <button
                  type="button"
                  onClick={() => setBrochureNotice(true)}
                  className="college-btn-brochure"
                >
                  <i className="bi bi-download me-1"></i>Download Brochure
                </button>
                <Link href="/counseling" className="college-btn-apply">
                  Apply Now 2026
                </Link>
              </div>
              {brochureNotice && (
                <div className="small text-success fw-semibold mt-2 text-lg-end">
                  <i className="bi bi-check-circle-fill me-1"></i>
                  Brochure request ready for {college.name}.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 5-Column Quick Stats Bar */}
        <div className="college-stat-strip mb-4">
          <div className="row g-0">
            <div className="col-6 col-md college-stat-cell">
              <div className="college-stat-label">Highest Package</div>
              <div className="fw-bold fs-6 text-success">{college.highestPackage}</div>
            </div>
            <div className="col-6 col-md college-stat-cell">
              <div className="college-stat-label">Average Package</div>
              <div className="fw-bold fs-6" style={{ color: '#1d4ed8' }}>
                {college.avgPackage}
              </div>
            </div>
            <div className="col-6 col-md college-stat-cell">
              <div className="college-stat-label">1st Year Fees</div>
              <div className="fw-bold fs-6" style={{ color: '#0b2545' }}>
                {college.firstYearFees}
              </div>
            </div>
            <div className="col-6 col-md college-stat-cell">
              <div className="college-stat-label">Placement %</div>
              <div className="fw-bold fs-6" style={{ color: '#7c3aed' }}>
                {college.placementRate}
              </div>
            </div>
            <div className="col-12 col-md college-stat-cell">
              <div className="college-stat-label">Student Rating</div>
              <div className="fw-bold fs-6" style={{ color: '#ea580c' }}>
                <i className="bi bi-star-fill me-1"></i>
                {college.rating} ({college.reviews})
              </div>
            </div>
          </div>
        </div>

        {/* Main Content + Right Counseling Form */}
        <div className="row g-4 align-items-start">
          <div className="col-lg-8">
            {/* Tabs */}
            <div className="college-tabs-bar">
              {['Overview', 'Courses & Fees', 'Placements', 'Reviews'].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`college-tab-btn ${activeTab === tab ? 'active' : ''}`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Tab 1: Overview */}
            {activeTab === 'Overview' && (
              <div key="overview" className="college-content-card">
                <h2 className="h5 fw-bold mb-3" style={{ color: '#0b2545' }}>
                  About {college.name}
                </h2>
                <p className="text-secondary mb-4" style={{ lineHeight: 1.7 }}>
                  {college.about}
                </p>

                <h3 className="h6 fw-bold mb-3" style={{ color: '#0b2545' }}>
                  Key Institute Highlights
                </h3>
                <div className="table-responsive">
                  <table className="table table-bordered align-middle mb-0 small">
                    <tbody>
                      <tr>
                        <th className="bg-light w-35" style={{ color: '#0b2545' }}>
                          Institute Type
                        </th>
                        <td>{college.type}</td>
                      </tr>
                      <tr>
                        <th className="bg-light" style={{ color: '#0b2545' }}>
                          NIRF Ranking
                        </th>
                        <td>
                          <span className="badge bg-warning text-dark fw-bold">
                            {college.nirfBadge} (INDIA OVERALL)
                          </span>
                        </td>
                      </tr>
                      <tr>
                        <th className="bg-light" style={{ color: '#0b2545' }}>
                          Accreditation
                        </th>
                        <td>{college.accreditationFull}</td>
                      </tr>
                      <tr>
                        <th className="bg-light" style={{ color: '#0b2545' }}>
                          Accepted Entrance Exams
                        </th>
                        <td className="fw-semibold" style={{ color: '#1d4ed8' }}>
                          {college.exams}
                        </td>
                      </tr>
                      <tr>
                        <th className="bg-light" style={{ color: '#0b2545' }}>
                          Campus Facilities
                        </th>
                        <td>{college.facilities}</td>
                      </tr>
                      <tr>
                        <th className="bg-light" style={{ color: '#0b2545' }}>
                          Official Website
                        </th>
                        <td>
                          <a
                            href={college.website}
                            target="_blank"
                            rel="noreferrer"
                            className="text-decoration-none fw-semibold"
                          >
                            {college.website}{' '}
                            <i className="bi bi-box-arrow-up-right ms-1"></i>
                          </a>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Tab 2: Courses & Fees */}
            {activeTab === 'Courses & Fees' && (
              <div key="courses" className="college-content-card">
                <h2 className="h5 fw-bold mb-3" style={{ color: '#0b2545' }}>
                  Courses, Fees &amp; Eligibility Criteria
                </h2>
                <div className="table-responsive">
                  <table className="table table-hover align-middle mb-0 small">
                    <thead className="table-light">
                      <tr>
                        <th>Course Name</th>
                        <th>Duration</th>
                        <th>1st Year Fees</th>
                        <th>Eligibility</th>
                        <th className="text-end">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {college.courses.map((course) => (
                        <tr key={course.name}>
                          <td className="fw-bold" style={{ color: '#0b2545' }}>
                            {course.name}
                          </td>
                          <td>{course.duration}</td>
                          <td className="fw-bold text-success">{course.fees}</td>
                          <td className="text-secondary">{course.eligibility}</td>
                          <td className="text-end">
                            <Link
                              href="/counseling"
                              className="btn btn-sm fw-bold text-white px-3"
                              style={{ backgroundColor: '#f97316' }}
                            >
                              Apply
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Tab 3: Placements */}
            {activeTab === 'Placements' && (
              <div key="placements" className="college-content-card">
                <h2 className="h5 fw-bold mb-3" style={{ color: '#0b2545' }}>
                  Placements &amp; Compensation Report
                </h2>
                <div className="row g-3 mb-4">
                  <div className="col-md-4">
                    <div className="placement-box-highest">
                      <div className="small fw-bold text-uppercase text-success mb-1">
                        Highest Package
                      </div>
                      <div className="h5 fw-bold text-success mb-0">
                        {college.highestPackage}
                      </div>
                    </div>
                  </div>
                  <div className="col-md-4">
                    <div className="placement-box-avg">
                      <div className="small fw-bold text-uppercase text-primary mb-1">
                        Average Package
                      </div>
                      <div className="h5 fw-bold text-primary mb-0">
                        {college.avgPackage}
                      </div>
                    </div>
                  </div>
                  <div className="col-md-4">
                    <div className="placement-box-rate">
                      <div
                        className="small fw-bold text-uppercase mb-1"
                        style={{ color: '#7e22ce' }}
                      >
                        Placement Rate
                      </div>
                      <div className="h5 fw-bold mb-0" style={{ color: '#7e22ce' }}>
                        {college.placementRate}
                      </div>
                    </div>
                  </div>
                </div>

                <h3 className="h6 fw-bold mb-3" style={{ color: '#0b2545' }}>
                  Major Visiting Recruiters
                </h3>
                <div className="d-flex flex-wrap gap-2">
                  {college.recruiters.map((rec) => (
                    <span key={rec} className="recruiter-chip-pill">
                      <i className="bi bi-building text-primary"></i>
                      {rec}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Tab 4: Reviews */}
            {activeTab === 'Reviews' && (
              <div key="reviews" className="college-content-card">
                <h2 className="h5 fw-bold mb-3" style={{ color: '#0b2545' }}>
                  Verified Student &amp; Alumni Reviews
                </h2>
                <div className="d-flex flex-column gap-3">
                  {college.reviewsList.map((rev, idx) => (
                    <div
                      key={`${rev.student}-${idx}`}
                      className="p-3 rounded-3 border bg-light"
                    >
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <div>
                          <strong style={{ color: '#0b2545' }}>{rev.student}</strong>
                          <span className="small text-muted ms-2">{rev.course}</span>
                        </div>
                        <span className="badge bg-success">
                          <i className="bi bi-star-fill me-1"></i>
                          {rev.rating}
                        </span>
                      </div>
                      <p className="small text-secondary mb-0">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Sidebar: Free Admission Counseling */}
          <div className="col-lg-4">
            <div className="counseling-sidebar-card sticky-lg-top" style={{ top: '24px' }}>
              <div className="text-center mb-3">
                <div className="counseling-avatar-badge mx-auto mb-2">
                  <i className="bi bi-person-check-fill"></i>
                </div>
                <h2 className="h5 fw-bold mb-1" style={{ color: '#0b2545' }}>
                  Free Admission Counseling
                </h2>
                <p className="small text-muted mb-0">
                  Get cutoff analysis, scholarship tips &amp; direct admission guidance.
                </p>
              </div>

              {submitted ? (
                <div className="alert alert-success small mb-0">
                  <strong>Request Received!</strong> Our counseling desk will reach out shortly with
                  details for <strong>{college.name}</strong>.
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="btn btn-link btn-sm d-block p-0 mt-2 fw-bold"
                  >
                    Submit Another Query
                  </button>
                </div>
              ) : (
                <form onSubmit={handleCounselingSubmit}>
                  <div className="mb-3">
                    <label className="form-label small fw-bold" style={{ color: '#0b2545' }}>
                      Student Name
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Your Full Name"
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-bold" style={{ color: '#0b2545' }}>
                      Phone Number (WhatsApp)
                    </label>
                    <input
                      type="tel"
                      className="form-control"
                      placeholder="10-digit Mobile Number"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-bold" style={{ color: '#0b2545' }}>
                      Interested Course
                    </label>
                    <select
                      className="form-select"
                      value={interestedCourse}
                      onChange={(e) => setInterestedCourse(e.target.value)}
                    >
                      <option value={college.streamLabel}>{college.streamLabel}</option>
                      <option value="B.Tech / Engineering">B.Tech / Engineering</option>
                      <option value="MBA / PGDM">MBA / PGDM</option>
                      <option value="MBBS / Pharmacy">MBBS / Pharmacy</option>
                      <option value="BA LLB / Law">BA LLB / Law</option>
                    </select>
                  </div>

                  <button type="submit" className="w-100 counseling-submit-btn">
                    Request Free Callback <i className="bi bi-telephone-outbound-fill ms-1"></i>
                  </button>

                  <div className="text-center mt-3 small text-muted" style={{ fontSize: '0.72rem' }}>
                    <i className="bi bi-star-fill text-warning me-1"></i>
                    4.9/5 Student Trust Score • 100% Free Service
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}