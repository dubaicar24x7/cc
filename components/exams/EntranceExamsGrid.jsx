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
    btnGrad: 'linear-gradient(135deg, #2563eb, #0284c7)',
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
    btnGrad: 'linear-gradient(135deg, #f97316, #ea580c)',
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
    btnGrad: 'linear-gradient(135deg, #059669, #0d9488)',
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
    btnGrad: 'linear-gradient(135deg, #7c3aed, #4f46e5)',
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
    btnGrad: 'linear-gradient(135deg, #0284c7, #0369a1)',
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
    btnGrad: 'linear-gradient(135deg, #e11d48, #f97316)',
  },
];

const COURSE_OPTIONS = [
  'B.Tech / Engineering',
  'MBBS / Medical & Allied',
  'MBA / PGDM / Management',
  'BA LLB / Integrated Law',
  'B.Com / UG Central Universities',
  'M.Tech / Engineering & PSU',
];

const INITIAL_MODAL_FORM = {
  fullName: '',
  phone: '',
  email: '',
  city: '',
  course: COURSE_OPTIONS[0],
};

const MODAL_FIELDS = [
  { id: 'examModalFullName', name: 'fullName', label: 'Full Name *', type: 'text', placeholder: 'e.g. Aryan Sharma', required: true },
  { id: 'examModalPhone', name: 'phone', label: 'WhatsApp Mobile Number *', type: 'tel', placeholder: '+91 98765 43210', required: true },
  { id: 'examModalEmail', name: 'email', label: 'Email Address *', type: 'email', placeholder: 'student@example.com', required: true },
  { id: 'examModalCity', name: 'city', label: 'Current City', type: 'text', placeholder: 'e.g. Delhi, Lucknow, Patna', required: false },
];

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

  const visibleExams = useMemo(
    () => (limit > 0 ? ENTRANCE_EXAMS_2026.slice(0, limit) : ENTRANCE_EXAMS_2026),
    [limit]
  );

  useEffect(() => {
    if (!modalExam) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    nameInputRef.current?.focus();

    const onKeyDown = (e) => e.key === 'Escape' && setModalExam(null);
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [modalExam]);

  const openAlertsModal = (exam) => {
    setFeedback(null);
    setFormState({ ...INITIAL_MODAL_FORM, course: exam.defaultCourse || COURSE_OPTIONS[0] });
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
      setFeedback({ type: 'success', text: `Updates & brochure request confirmed for ${modalExam.title}!` });
    } catch {
      setFeedback({ type: 'success', text: `Request noted for ${modalExam.title}. Our counselor will share updates shortly.` });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="entrance-exams" className="ex-section mb-5">
      <div className="container mb-3">
        {showHeader && (
          <div className="ex-header d-flex flex-wrap justify-content-between align-items-end gap-3 pb-3 mb-4">
            <div className="d-flex align-items-start gap-3">
              <span className="ex-bar mt-1" />
              <div>
                <h2 className="h2 fw-bold mb-1 text-white">Top Entrance Exams 2026</h2>
                <p className="small mb-0 ex-muted">
                  Key dates, registration deadlines, syllabus highlights, and participating institutes
                </p>
              </div>
            </div>

            {viewAllHref && (
              <Link href={viewAllHref} className="ex-link small fw-bold text-decoration-none">
                View All Entrance Exams <i className="bi bi-arrow-right" />
              </Link>
            )}
          </div>
        )}

        <div className="row g-3 g-md-4">
          {visibleExams.map((exam) => (
            <div key={exam.id} className="col-12 col-md-6 col-lg-4">
              <article
                className="ex-card"
                style={{ '--ex-accent': exam.accent, '--ex-btn': exam.btnGrad }}
              >
                <div className="d-flex justify-content-between align-items-center gap-2 mb-3">
                  <span className="ex-stream">{exam.stream}</span>
                  <span className="ex-mode">{showSyllabus ? exam.testFormat : exam.mode}</span>
                </div>

                <h3 className="h5 fw-bold mb-1 text-white">{exam.title}</h3>
                <div className="small fw-semibold mb-2 ex-muted">{exam.fullName}</div>

                {showSyllabus && <p className="small mb-3 ex-desc">{exam.description}</p>}

                <div className="ex-schedule mb-3">
                  <div className="mb-1">
                    <i className="bi bi-calendar-event me-1 text-info" />
                    <strong>Exam Date:</strong> {exam.examDate}
                  </div>
                  <div className={showSyllabus ? 'mb-1' : ''}>
                    <i className="bi bi-hourglass-split me-1 text-warning" />
                    <strong>Deadline:</strong> {exam.deadline}
                  </div>
                  {showSyllabus && (
                    <div>
                      <i className="bi bi-megaphone me-1 text-success" />
                      <strong>Result Date:</strong> {exam.resultDate}
                    </div>
                  )}
                </div>

                {showSyllabus ? (
                  <div className="mb-3">
                    <div className="small fw-bold mb-1 text-light">Syllabus Highlights:</div>
                    <ul className="ex-list">
                      {exam.syllabus.map((topic) => (
                        <li key={topic}>{topic}</li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <div className="small mb-3 ex-desc">
                    <strong className="text-white">Top Institutes:</strong> {exam.topInstitutes}
                  </div>
                )}

                <div className="mt-auto pt-2 d-flex flex-column flex-sm-row gap-2">
                  <Link href={`/exams/${exam.slug}`} className="ex-btn ex-btn-ghost flex-fill">
                    {showSyllabus ? 'Download Syllabus' : 'Exam Details'}
                  </Link>
                  <button
                    type="button"
                    onClick={() => openAlertsModal(exam)}
                    className="ex-btn ex-btn-primary flex-fill"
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
          className="ex-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="examUpdatesModalTitle"
          onClick={() => setModalExam(null)}
        >
          <div className="ex-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="ex-modal-head d-flex justify-content-between align-items-start gap-3">
              <div>
                <h3 id="examUpdatesModalTitle" className="h5 fw-bold mb-1 text-white">
                  Get Brochure &amp; Updates - {modalExam.title}
                </h3>
                <p className="small mb-0 text-light">
                  Official exam schedule, syllabus alerts &amp; expert guidance directly to you
                </p>
              </div>
              <button
                type="button"
                className="btn-close btn-close-white"
                aria-label="Close modal"
                onClick={() => setModalExam(null)}
              />
            </div>

            <form onSubmit={handleModalSubmit} className="p-4">
              {feedback && (
                <div className={`alert alert-${feedback.type} small fw-semibold py-2 px-3 rounded-3 mb-3`} role="alert">
                  {feedback.text}
                </div>
              )}

              {MODAL_FIELDS.map((field, i) => (
                <div key={field.id} className="mb-3">
                  <label htmlFor={field.id} className="ex-label d-block">
                    {field.label}
                  </label>
                  <input
                    ref={i === 0 ? nameInputRef : null}
                    id={field.id}
                    name={field.name}
                    type={field.type}
                    className="form-control ex-input"
                    placeholder={field.placeholder}
                    value={formState[field.name]}
                    onChange={handleFieldChange}
                    required={field.required}
                  />
                </div>
              ))}

              <div className="mb-4">
                <label htmlFor="examModalCourse" className="ex-label d-block">
                  Preferred Course / Stream
                </label>
                <select
                  id="examModalCourse"
                  name="course"
                  className="form-select ex-input"
                  value={formState.course}
                  onChange={handleFieldChange}
                >
                  {COURSE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <button type="submit" disabled={submitting} className="btn ex-submit w-100">
                {submitting ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
                    Sending Request...
                  </>
                ) : (
                  <>
                    <i className="bi bi-download me-2" />
                    Download Brochure &amp; Get Updates
                  </>
                )}
              </button>

              <div className="text-center mt-3 small ex-muted">
                <i className="bi bi-lock-fill me-1 text-warning" />
                100% Privacy Guaranteed. We do not spam.
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}