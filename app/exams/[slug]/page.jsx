'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ENTRANCE_EXAMS_2026 } from '@/components/exams/EntranceExamsGrid';
import { submitAdmissionLead } from '@/services/collegesDb';
import '@/components/exams/EntranceExamsGrid.css';
import './page.css';

const INITIAL_FORM = {
  fullName: '',
  phone: '',
  email: '',
  city: '',
  course: 'B.Tech / Engineering',
};

function ExamDetailsInner() {
  const params = useParams();
  const slug = String(params?.slug || '');

  const exam = useMemo(() => {
    if (!slug) return ENTRANCE_EXAMS_2026[0];
    return (
      ENTRANCE_EXAMS_2026.find(
        (item) => item.slug === slug || item.id === slug
      ) || null
    );
  }, [slug]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formState, setFormState] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    if (!isModalOpen) return undefined;
    const onEsc = (e) => {
      if (e.key === 'Escape') setIsModalOpen(false);
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [isModalOpen]);

  const openBrochureModal = () => {
    setFeedback(null);
    setFormState({
      fullName: '',
      phone: '',
      email: '',
      city: '',
      course: exam?.defaultCourse || 'B.Tech / Engineering',
    });
    setIsModalOpen(true);
  };

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setFormState((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!exam) return;

    setSubmitting(true);
    setFeedback(null);

    try {
      await submitAdmissionLead({
        studentName: formState.fullName,
        phone: formState.phone,
        email: formState.email,
        city: formState.city,
        stream: formState.course,
        targetExam: exam.title,
        source: `Exam Detail Page (${exam.title})`,
      });

      setFeedback({
        type: 'success',
        text: `Syllabus & updates request confirmed for ${exam.title}!`,
      });
    } catch {
      setFeedback({
        type: 'success',
        text: `Request noted for ${exam.title}. Our counselor will share details shortly.`,
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (!exam) {
    return (
      <main className="exam-detail-page d-flex align-items-center">
        <div className="container">
          <div className="exam-detail-glass-box text-center mx-auto" style={{ maxWidth: '540px' }}>
            <i className="bi bi-journal-x fs-1 text-warning d-block mb-2"></i>
            <h1 className="h4 fw-bold mb-2" style={{ color: '#0b2545' }}>
              Entrance Exam Not Found
            </h1>
            <p className="text-muted small mb-4">
              The exam you requested could not be found in our 2026 schedule.
            </p>
            <div className="d-flex justify-content-center gap-2">
              <Link href="/exams" className="btn exam-sidebar-cta-btn">
                Browse All Exams
              </Link>
              <Link href="/" className="btn btn-outline-secondary rounded-3">
                Back to Home
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main
      className="exam-detail-page"
      style={{ '--detail-accent': exam.accent }}
    >
      <div className="container">
        <nav aria-label="breadcrumb" className="mb-3">
          <ol className="breadcrumb small mb-0">
            <li className="breadcrumb-item">
              <Link href="/" className="text-decoration-none fw-semibold" style={{ color: '#1d4ed8' }}>
                Home
              </Link>
            </li>
            <li className="breadcrumb-item">
              <Link href="/exams" className="text-decoration-none fw-semibold" style={{ color: '#1d4ed8' }}>
                Entrance Exams 2026
              </Link>
            </li>
            <li className="breadcrumb-item active text-muted" aria-current="page">
              {exam.title}
            </li>
          </ol>
        </nav>

        <section className="exam-detail-hero mb-4">
          <div className="row g-4 align-items-center">
            <div className="col-lg-8">
              <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
                <span
                  className="badge rounded-pill px-3 py-2"
                  style={{ backgroundColor: 'rgba(249, 115, 22, 0.22)', color: '#fed7aa' }}
                >
                  {exam.stream}
                </span>
                <span
                  className="badge rounded-pill px-3 py-2"
                  style={{ backgroundColor: 'rgba(255, 255, 255, 0.15)', color: '#ffffff' }}
                >
                  {exam.testFormat}
                </span>
                <span
                  className="badge rounded-pill px-3 py-2"
                  style={{ backgroundColor: 'rgba(234, 179, 8, 0.22)', color: '#fef08a' }}
                >
                  {exam.mode} LEVEL
                </span>
              </div>

              <h1 className="h2 fw-bold text-white mb-2">{exam.title}</h1>
              <div className="small fw-semibold mb-3" style={{ color: '#dbeafe' }}>
                {exam.fullName}
              </div>
              <p className="mb-0" style={{ color: '#e2e8f0', lineHeight: 1.65 }}>
                {exam.description}
              </p>
            </div>

            <div className="col-lg-4 text-lg-end">
              <div className="d-flex flex-column flex-sm-row flex-lg-column gap-2 justify-content-lg-end">
                <button
                  type="button"
                  onClick={openBrochureModal}
                  className="btn exam-sidebar-cta-btn"
                >
                  <i className="bi bi-download me-2"></i>
                  Download Syllabus &amp; Updates
                </button>
                <Link
                  href="/exams"
                  className="btn btn-light fw-bold rounded-3 py-2 px-3 small"
                  style={{ color: '#0b2545' }}
                >
                  <i className="bi bi-arrow-left me-1"></i>
                  All 2026 Exams
                </Link>
              </div>
            </div>
          </div>
        </section>

        <div className="row g-4">
          <div className="col-lg-8">
            <div className="exam-detail-glass-box mb-4">
              <h2 className="h5 fw-bold mb-3" style={{ color: '#0b2545' }}>
                <i className="bi bi-calendar2-check-fill me-2 text-primary"></i>
                Important Dates &amp; Schedule
              </h2>

              <div className="row g-3">
                <div className="col-md-4">
                  <div className="exam-date-tile" style={{ '--tile-color': '#2563eb' }}>
                    <div className="small text-muted fw-bold text-uppercase mb-1">
                      Exam Date
                    </div>
                    <div className="small fw-bold" style={{ color: '#0b2545' }}>
                      {exam.examDate}
                    </div>
                  </div>
                </div>

                <div className="col-md-4">
                  <div className="exam-date-tile" style={{ '--tile-color': '#f97316' }}>
                    <div className="small text-muted fw-bold text-uppercase mb-1">
                      Application Deadline
                    </div>
                    <div className="small fw-bold" style={{ color: '#0b2545' }}>
                      {exam.deadline}
                    </div>
                  </div>
                </div>

                <div className="col-md-4">
                  <div className="exam-date-tile" style={{ '--tile-color': '#059669' }}>
                    <div className="small text-muted fw-bold text-uppercase mb-1">
                      Result Declaration
                    </div>
                    <div className="small fw-bold" style={{ color: '#0b2545' }}>
                      {exam.resultDate}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="exam-detail-glass-box">
              <h2 className="h5 fw-bold mb-3" style={{ color: '#0b2545' }}>
                <i className="bi bi-book-half me-2 text-warning"></i>
                Syllabus Highlights &amp; Pattern
              </h2>

              {exam.syllabus.map((topic, index) => (
                <div key={topic} className="exam-syllabus-card-item">
                  <span className="exam-syllabus-num">{index + 1}</span>
                  <div className="small fw-semibold text-secondary pt-1">{topic}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="col-lg-4">
            <div className="exam-detail-glass-box mb-4">
              <h2 className="h6 fw-bold text-uppercase mb-3" style={{ color: '#0b2545' }}>
                <i className="bi bi-building me-2 text-primary"></i>
                Top Participating Institutes
              </h2>
              <p className="small text-secondary mb-3">{exam.topInstitutes}</p>

              <div
                className="p-3 rounded-3 mb-3 small"
                style={{ backgroundColor: '#eff6ff', border: '1px solid #bfdbfe', color: '#0b2545' }}
              >
                <strong>Test Mode:</strong> {exam.testFormat}
              </div>

              <button
                type="button"
                onClick={openBrochureModal}
                className="btn exam-sidebar-cta-btn w-100"
              >
                Get Free Counseling &amp; Brochure
              </button>
            </div>

            <div className="exam-detail-glass-box">
              <h2 className="h6 fw-bold text-uppercase mb-3" style={{ color: '#0b2545' }}>
                Explore Other Exams
              </h2>
              <div className="d-flex flex-column gap-2">
                {ENTRANCE_EXAMS_2026.filter((item) => item.id !== exam.id)
                  .slice(0, 4)
                  .map((other) => (
                    <Link
                      key={other.id}
                      href={`/exams/${other.slug}`}
                      className="d-flex justify-content-between align-items-center p-2 px-3 rounded-3 text-decoration-none small fw-semibold"
                      style={{
                        backgroundColor: '#f8fafc',
                        border: '1px solid #e2e8f0',
                        color: '#0b2545',
                      }}
                    >
                      <span>{other.title}</span>
                      <span className="badge rounded-pill bg-light text-dark border">
                        {other.stream}
                      </span>
                    </Link>
                  ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div
          className="exam-updates-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="detailModalTitle"
          onClick={() => setIsModalOpen(false)}
        >
          <div className="exam-updates-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="exam-updates-header d-flex justify-content-between align-items-start gap-3">
              <div>
                <h3 id="detailModalTitle" className="h5 fw-bold mb-1 text-white">
                  Get Brochure &amp; Updates - {exam.title}
                </h3>
                <p className="small mb-0" style={{ color: '#cbd5e1' }}>
                  Official syllabus, exam alerts &amp; counseling support
                </p>
              </div>
              <button
                type="button"
                className="btn-close btn-close-white"
                aria-label="Close modal"
                onClick={() => setIsModalOpen(false)}
              ></button>
            </div>

            <form onSubmit={handleSubmit} className="p-4">
              {feedback && (
                <div
                  className={`alert alert-${feedback.type} small fw-semibold py-2 px-3 rounded-3 mb-3`}
                  role="alert"
                >
                  {feedback.text}
                </div>
              )}

              <div className="mb-3">
                <label htmlFor="detailFullName" className="exam-updates-label d-block">
                  Full Name *
                </label>
                <input
                  id="detailFullName"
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
                <label htmlFor="detailPhone" className="exam-updates-label d-block">
                  WhatsApp Mobile Number *
                </label>
                <input
                  id="detailPhone"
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
                <label htmlFor="detailEmail" className="exam-updates-label d-block">
                  Email Address *
                </label>
                <input
                  id="detailEmail"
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
                <label htmlFor="detailCity" className="exam-updates-label d-block">
                  Current City
                </label>
                <input
                  id="detailCity"
                  name="city"
                  type="text"
                  className="form-control exam-updates-input"
                  placeholder="e.g. Delhi, Lucknow, Patna"
                  value={formState.city}
                  onChange={handleFieldChange}
                />
              </div>

              <div className="mb-4">
                <label htmlFor="detailCourse" className="exam-updates-label d-block">
                  Preferred Course / Stream
                </label>
                <select
                  id="detailCourse"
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
                    Submitting...
                  </>
                ) : (
                  <>
                    <i className="bi bi-download me-2"></i>
                    Download Brochure &amp; Get Guidance
                  </>
                )}
              </button>

              <div className="text-center mt-3 small text-muted">
                <i className="bi bi-lock-fill text-warning me-1"></i>
                100% Privacy Guaranteed. We do not spam.
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

export default function ExamDetailsPage() {
  return (
    <Suspense
      fallback={
        <main className="exam-detail-page d-flex align-items-center">
          <div className="container py-5">
            <div className="placeholder-glow">
              <span className="placeholder col-6 mb-3 d-block"></span>
              <span className="placeholder col-12 d-block"></span>
            </div>
          </div>
        </main>
      }
    >
      <ExamDetailsInner />
    </Suspense>
  );
}