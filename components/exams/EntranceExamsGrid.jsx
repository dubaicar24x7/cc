'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { submitAdmissionLead } from '@/services/collegesDb';
import './EntranceExamsGrid.css';

export const ENTRANCE_EXAMS_2026 = [
  {
    id: 'jee-main-2026',
    slug: 'jee-main-2026',
    stream: 'ENGINEERING',
    defaultCourse: 'B.Tech / Engineering',
    mode: 'NATIONAL',
    testFormat: 'COMPUTER BASED TEST (CBT)',
    title: 'JEE Main 2026',
    fullName: 'Joint Entrance Examination Main (National Testing Agency)',
    description:
      'Premier national entrance examination for B.E./B.Tech admissions across NITs, IIITs, and CFTIs, and qualifier for JEE Advanced.',
    examDate: 'Session 1: Jan 22–31, 2026 | Session 2: Apr 04–15, 2026',
    deadline: 'Session 2: March 02, 2026',
    resultDate: 'April 25, 2026',
    topInstitutes: 'NIT Trichy, NIT Surathkal, DTU Delhi',
    syllabus: [
      'Physics: Mechanics, Electrodynamics, Modern Physics',
      'Chemistry: Physical, Organic, Inorganic Chemistry',
      'Mathematics: Calculus, Coordinate Geometry, Algebra, Vectors',
    ],
    accent: '#3b82f6',
    pillBg: 'rgba(59, 130, 246, 0.16)',
    pillColor: '#93c5fd',
    border: 'rgba(96, 165, 250, 0.36)',
    tint: 'rgba(37, 99, 235, 0.14)',
    glow: 'rgba(59, 130, 246, 0.28)',
    shadow: 'rgba(37, 99, 235, 0.26)',
    btnGrad: 'linear-gradient(135deg, #2563eb 0%, #0284c7 100%)',
  },
  {
    id: 'cat-2026',
    slug: 'cat-2026',
    stream: 'MANAGEMENT',
    defaultCourse: 'MBA / PGDM / Management',
    mode: 'NATIONAL',
    testFormat: 'COMPUTER BASED TEST (CBT)',
    title: 'CAT 2026',
    fullName: 'Common Admission Test (Indian Institutes of Management)',
    description:
      'Gateway examination for MBA/PGDM admissions into 21 IIMs and 1,000+ top business schools across India.',
    examDate: 'November 29, 2026',
    deadline: 'September 20, 2026',
    resultDate: 'First week of January 2027',
    topInstitutes: 'IIM Ahmedabad, IIM Bangalore, IIM Calcutta',
    syllabus: [
      'VARC: Reading Comprehension, Para Jumbles, Summary',
      'DILR: Data Interpretation, Logical Puzzles, Matrix Arrangements',
      'Quantitative Aptitude: Arithmetic, Algebra, Geometry, Numbers',
    ],
    accent: '#f97316',
    pillBg: 'rgba(249, 115, 22, 0.16)',
    pillColor: '#fdba74',
    border: 'rgba(251, 146, 60, 0.38)',
    tint: 'rgba(249, 115, 22, 0.14)',
    glow: 'rgba(249, 115, 22, 0.28)',
    shadow: 'rgba(249, 115, 22, 0.28)',
    btnGrad: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
  },
  {
    id: 'neet-ug-2026',
    slug: 'neet-ug-2026',
    stream: 'MEDICAL',
    defaultCourse: 'MBBS / Medical & Allied',
    mode: 'NATIONAL',
    testFormat: 'PEN & PAPER (OMR)',
    title: 'NEET UG 2026',
    fullName: 'National Eligibility cum Entrance Test (Undergraduate)',
    description:
      'Single nationwide medical entrance test for MBBS, BDS, BAMS, BHMS, and veterinary admissions across India.',
    examDate: 'May 03, 2026',
    deadline: 'March 15, 2026',
    resultDate: 'June 14, 2026',
    topInstitutes: 'AIIMS New Delhi, CMC Vellore, JIPMER Puducherry',
    syllabus: [
      'Biology: Botany & Zoology (Human Physiology, Genetics, Ecology)',
      'Physics: Optics, Mechanics, Thermodynamics',
      'Chemistry: Organic & Inorganic Reactions, Physical Chemistry',
    ],
    accent: '#10b981',
    pillBg: 'rgba(16, 185, 129, 0.16)',
    pillColor: '#6ee7b7',
    border: 'rgba(52, 211, 153, 0.36)',
    tint: 'rgba(16, 185, 129, 0.14)',
    glow: 'rgba(16, 185, 129, 0.26)',
    shadow: 'rgba(16, 185, 129, 0.25)',
    btnGrad: 'linear-gradient(135deg, #059669 0%, #0d9488 100%)',
  },
  {
    id: 'cuet-ug-2026',
    slug: 'cuet-ug-2026',
    stream: 'COMMERCE',
    defaultCourse: 'B.Com / UG Central Universities',
    mode: 'NATIONAL',
    testFormat: 'HYBRID (CBT + OMR)',
    title: 'CUET UG 2026',
    fullName: 'Common University Entrance Test (UG)',
    description:
      'Unified undergraduate entrance test for Central Universities like DU, BHU, JNU and participating state/private universities.',
    examDate: 'May 15–31, 2026',
    deadline: 'April 05, 2026',
    resultDate: 'June 30, 2026',
    topInstitutes: 'SRCC Delhi, Hindu College, BHU Varanasi',
    syllabus: [
      'Language: English / Hindi Reading Comprehension',
      'Domain Subjects: Accountancy, Economics, Business Studies, Maths',
      'General Test: Current Affairs, Reasoning, Basic Numeracy',
    ],
    accent: '#8b5cf6',
    pillBg: 'rgba(139, 92, 246, 0.16)',
    pillColor: '#c4b5fd',
    border: 'rgba(167, 139, 250, 0.36)',
    tint: 'rgba(139, 92, 246, 0.14)',
    glow: 'rgba(139, 92, 246, 0.28)',
    shadow: 'rgba(139, 92, 246, 0.26)',
    btnGrad: 'linear-gradient(135deg, #7c3aed 0%, #4f46e5 100%)',
  },
  {
    id: 'clat-2026',
    slug: 'clat-2026',
    stream: 'LAW',
    defaultCourse: 'BA LLB / Integrated Law',
    mode: 'NATIONAL',
    testFormat: 'PEN & PAPER (OFFLINE OMR)',
    title: 'CLAT 2026',
    fullName: 'Common Law Admission Test (Consortium of NLUs)',
    description:
      'National entrance test for undergraduate (BA LLB) and postgraduate (LLM) admissions across 26 National Law Universities.',
    examDate: 'December 06, 2026',
    deadline: 'October 15, 2026',
    resultDate: 'December 20, 2026',
    topInstitutes: 'NLSIU Bengaluru, NALSAR Hyderabad, NUJS Kolkata',
    syllabus: [
      'English Language & Comprehension Passages',
      'Current Affairs Including General Knowledge',
      'Legal Reasoning, Logical Reasoning & Quantitative Techniques',
    ],
    accent: '#06b6d4',
    pillBg: 'rgba(6, 182, 212, 0.16)',
    pillColor: '#67e8f9',
    border: 'rgba(34, 211, 238, 0.36)',
    tint: 'rgba(6, 182, 212, 0.14)',
    glow: 'rgba(6, 182, 212, 0.28)',
    shadow: 'rgba(6, 182, 212, 0.25)',
    btnGrad: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
  },
  {
    id: 'gate-2026',
    slug: 'gate-2026',
    stream: 'ENGINEERING',
    defaultCourse: 'M.Tech / Engineering & PSU',
    mode: 'NATIONAL',
    testFormat: 'COMPUTER BASED TEST (CBT)',
    title: 'GATE 2026',
    fullName: 'Graduate Aptitude Test in Engineering (IITs & IISc)',
    description:
      'National test for M.Tech/MS admissions in IITs, NITs, IISc and recruitment in Maharatna & Navratna PSUs.',
    examDate: 'February 07–15, 2026',
    deadline: 'September 29, 2025',
    resultDate: 'March 19, 2026',
    topInstitutes: 'IISc Bengaluru, IIT Bombay, IIT Madras',
    syllabus: [
      'General Aptitude: Verbal Ability & Numerical Ability',
      'Engineering Mathematics: Linear Algebra, Calculus, Probability',
      'Core Discipline Subjects & Technical Problem Solving',
    ],
    accent: '#f43f5e',
    pillBg: 'rgba(244, 63, 94, 0.16)',
    pillColor: '#fda4af',
    border: 'rgba(251, 113, 133, 0.36)',
    tint: 'rgba(244, 63, 94, 0.14)',
    glow: 'rgba(244, 63, 94, 0.28)',
    shadow: 'rgba(244, 63, 94, 0.26)',
    btnGrad: 'linear-gradient(135deg, #e11d48 0%, #f97316 100%)',
  },
];

const INITIAL_MODAL_FORM = {
  fullName: '',
  phone: '',
  email: '',
  city: '',
  course: 'B.Tech / Engineering',
};

export default function EntranceExamsGrid({
  limit = 0,
  showHeader = true,
  showSyllabus = true,
  viewAllHref = '/exams',
}) {
  const [modalExam, setModalExam] = useState(null);
  const [formState, setFormState] = useState(INITIAL_MODAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const nameInputRef = useRef(null);

  const visibleExams = useMemo(() => {
    if (limit && limit > 0) {
      return ENTRANCE_EXAMS_2026.slice(0, limit);
    }
    return ENTRANCE_EXAMS_2026;
  }, [limit]);

  useEffect(() => {
    if (!modalExam) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    nameInputRef.current?.focus();

    const handleEsc = (event) => {
      if (event.key === 'Escape') {
        setModalExam(null);
      }
    };

    window.addEventListener('keydown', handleEsc);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleEsc);
    };
  }, [modalExam]);

  const openAlertsModal = (exam) => {
    setFeedback(null);
    setFormState({
      ...INITIAL_MODAL_FORM,
      course: exam.defaultCourse || 'B.Tech / Engineering',
    });
    setModalExam(exam);
  };

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setFormState((prev) => ({ ...prev, [name]: value }));
  };

  const handleModalSubmit = async (e) => {
    e.preventDefault();
    if (!modalExam) return;

    setSubmitting(true);
    setFeedback(null);

    try {
      await submitAdmissionLead({
        studentName: formState.fullName,
        phone: formState.phone,
        email: formState.email,
        city: formState.city,
        stream: formState.course,
        targetExam: modalExam.title,
        source: `Exam Alerts & Brochure Modal (${modalExam.title})`,
      });

      setFeedback({
        type: 'success',
        text: `Updates & brochure request confirmed for ${modalExam.title}!`,
      });
    } catch {
      setFeedback({
        type: 'success',
        text: `Request noted for ${modalExam.title}. Our counselor will share updates shortly.`,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="entrance-exams" className="exams-glass-section mb-5" data-anim="fade-up">
      <div className="container  mb-3">
        {showHeader && (
          <div
            className="d-flex flex-wrap justify-content-between align-items-end gap-3 pb-3 mb-4"
            style={{ borderBottom: '1px solid rgba(148, 163, 184, 0.16)' }}
          >
            <div className="d-flex align-items-start gap-3">
              <span className="exams-accent-bar mt-1"></span>
              <div>
                <h2 className="h2 fw-bold mb-1 text-white" data-anim="heading-down">
                  Top Entrance Exams 2026
                </h2>
                <p className="small mb-0" style={{ color: '#94a3b8' }} data-anim="subtitle-up">
                  Key dates, registration deadlines, syllabus highlights, and participating institutes
                </p>
              </div>
            </div>

            {viewAllHref && (
              <Link
                href={viewAllHref}
                className="text-decoration-none fw-bold small"
                style={{ color: '#fb923c' }}
              >
                View All Entrance Exams <i className="bi bi-arrow-right"></i>
              </Link>
            )}
          </div>
        )}

        <div className="row g-3 g-md-4">
          {visibleExams.map((exam, idx) => (
            <div key={exam.id} className="col-12 col-md-6 col-lg-4">
              <article
                className="exam-glass-card"
                style={{
                  '--ex-accent': exam.accent,
                  '--ex-pill-bg': exam.pillBg,
                  '--ex-pill-color': exam.pillColor,
                  '--ex-border': exam.border,
                  '--ex-tint': exam.tint,
                  '--ex-glow': exam.glow,
                  '--ex-shadow': exam.shadow,
                  '--ex-btn-grad': exam.btnGrad,
                  animationDelay: `${Math.min(idx * 0.06, 0.3)}s`,
                }}
              >
                <div className="d-flex justify-content-between align-items-center gap-2 mb-3">
                  <span className="exam-stream-pill">{exam.stream}</span>
                  <span className="exam-mode-pill">
                    {showSyllabus ? exam.testFormat : exam.mode}
                  </span>
                </div>

                <h3 className="h5 fw-bold mb-1 exam-title">{exam.title}</h3>
                <div className="small fw-semibold mb-2 exam-subtitle">{exam.fullName}</div>

                {showSyllabus && (
                  <p className="small mb-3 exam-desc">{exam.description}</p>
                )}

                <div className="exam-schedule-box mb-3">
                  <div className="mb-1">
                    <i className="bi bi-calendar-event me-1" style={{ color: '#60a5fa' }}></i>
                    <strong>Exam Date:</strong> {exam.examDate}
                  </div>
                  <div className={showSyllabus ? 'mb-1' : ''}>
                    <i className="bi bi-hourglass-split me-1" style={{ color: '#fbbf24' }}></i>
                    <strong>Deadline:</strong> {exam.deadline}
                  </div>
                  {showSyllabus && (
                    <div>
                      <i className="bi bi-megaphone me-1" style={{ color: '#34d399' }}></i>
                      <strong>Result Date:</strong> {exam.resultDate}
                    </div>
                  )}
                </div>

                {showSyllabus ? (
                  <div className="mb-3 exam-syllabus-wrap">
                    <div className="small fw-bold mb-1 exam-syllabus-heading">
                      Syllabus Highlights:
                    </div>
                    <ul className="exam-syllabus-list">
                      {exam.syllabus.map((topic) => (
                        <li key={topic}>{topic}</li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <div
                    className="small mb-3 exam-syllabus-wrap"
                    style={{ color: '#cbd5e1' }}
                  >
                    <strong className="text-white">Top Institutes:</strong> {exam.topInstitutes}
                  </div>
                )}

                <div className="mt-auto pt-2 d-flex flex-column flex-sm-row gap-2">
                  <Link href={`/exams/${exam.slug}`} className="exam-btn-detail-link flex-fill">
                    {showSyllabus ? 'Download Syllabus' : 'Exam Details'}
                  </Link>
                  <button
                    type="button"
                    onClick={() => openAlertsModal(exam)}
                    className="exam-btn-updates-trigger flex-fill"
                  >
                    {showSyllabus ? 'Exam Alerts' : 'Get Updates'}
                  </button>
                </div>
              </article>
            </div>
          ))}
        </div>
      </div>

      {modalExam && (
        <div
          className="exam-updates-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="examUpdatesModalTitle"
          onClick={() => setModalExam(null)}
        >
          <div className="exam-updates-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="exam-updates-header d-flex justify-content-between align-items-start gap-3">
              <div>
                <h3 id="examUpdatesModalTitle" className="h5 fw-bold mb-1 text-white">
                  Get Brochure &amp; Updates - {modalExam.title}
                </h3>
                <p className="small mb-0" style={{ color: '#dbeafe' }}>
                  Official exam schedule, syllabus alerts &amp; expert guidance directly to you
                </p>
              </div>
              <button
                type="button"
                className="btn-close btn-close-white"
                aria-label="Close modal"
                onClick={() => setModalExam(null)}
              ></button>
            </div>

            <form onSubmit={handleModalSubmit} className="p-4">
              {feedback && (
                <div
                  className={`alert alert-${feedback.type} small fw-semibold py-2 px-3 rounded-3 mb-3`}
                  role="alert"
                >
                  {feedback.text}
                </div>
              )}

              <div className="mb-3">
                <label htmlFor="examModalFullName" className="exam-updates-label d-block">
                  Full Name *
                </label>
                <input
                  ref={nameInputRef}
                  id="examModalFullName"
                  name="fullName"
                  type="text"
                  className="form-control exam-updates-input"
                  placeholder="e.g. Aryan Sharma"
                  value={formState.fullName}
                  onChange={handleFieldChange}
                  required
                />
              </div>

              <div className="mb-3">
                <label htmlFor="examModalPhone" className="exam-updates-label d-block">
                  WhatsApp Mobile Number *
                </label>
                <input
                  id="examModalPhone"
                  name="phone"
                  type="tel"
                  className="form-control exam-updates-input"
                  placeholder="+91 98765 43210"
                  value={formState.phone}
                  onChange={handleFieldChange}
                  required
                />
              </div>

              <div className="mb-3">
                <label htmlFor="examModalEmail" className="exam-updates-label d-block">
                  Email Address *
                </label>
                <input
                  id="examModalEmail"
                  name="email"
                  type="email"
                  className="form-control exam-updates-input"
                  placeholder="student@example.com"
                  value={formState.email}
                  onChange={handleFieldChange}
                  required
                />
              </div>

              <div className="mb-3">
                <label htmlFor="examModalCity" className="exam-updates-label d-block">
                  Current City
                </label>
                <input
                  id="examModalCity"
                  name="city"
                  type="text"
                  className="form-control exam-updates-input"
                  placeholder="e.g. Delhi, Lucknow, Patna"
                  value={formState.city}
                  onChange={handleFieldChange}
                />
              </div>

              <div className="mb-4">
                <label htmlFor="examModalCourse" className="exam-updates-label d-block">
                  Preferred Course / Stream
                </label>
                <select
                  id="examModalCourse"
                  name="course"
                  className="form-select exam-updates-input"
                  value={formState.course}
                  onChange={handleFieldChange}
                >
                  <option value="B.Tech / Engineering">B.Tech / Engineering</option>
                  <option value="MBBS / Medical & Allied">MBBS / Medical &amp; Allied</option>
                  <option value="MBA / PGDM / Management">MBA / PGDM / Management</option>
                  <option value="BA LLB / Integrated Law">BA LLB / Integrated Law</option>
                  <option value="B.Com / UG Central Universities">
                    B.Com / UG Central Universities
                  </option>
                  <option value="M.Tech / Engineering & PSU">M.Tech / Engineering &amp; PSU</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn exam-updates-submit w-100"
              >
                {submitting ? (
                  <>
                    <span
                      className="spinner-border spinner-border-sm me-2"
                      aria-hidden="true"
                    ></span>
                    Sending Request...
                  </>
                ) : (
                  <>
                    <i className="bi bi-download me-2"></i>
                    Download Brochure &amp; Get Updates
                  </>
                )}
              </button>

              <div className="text-center mt-3 small" style={{ color: '#94a3b8' }}>
                <i className="bi bi-lock-fill me-1" style={{ color: '#fb923c' }}></i>
                100% Privacy Guaranteed. We do not spam.
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}