'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

const SERVICE_THEMES = {
  green: { hdr: 'linear-gradient(90deg, #5c8d0c 0%, #6fa315 100%)', accent: '#5c8d0c' },
  navy: { hdr: 'linear-gradient(90deg, #0b2545 0%, #163d6e 100%)', accent: '#0b2545' },
  orange: { hdr: 'linear-gradient(90deg, #d95d00 0%, #f0740c 100%)', accent: '#d95d00' },
};

const SERVICES = [
  {
    id: 'stream',
    theme: 'green',
    icon: 'bi-cpu-fill',
    title: 'Stream & Career Selection',
    summary: 'Pick the right path after Class 10th/12th based on aptitude and real demand.',
    points: ['Stream Selection (10th/12th)', 'Aptitude & Interest Review', 'Career Roadmap Planning'],
    detail: '1-on-1 mapping across engineering, medical, management, law, and emerging tech degrees.',
  },
  {
    id: 'roi',
    theme: 'navy',
    icon: 'bi-building',
    title: 'College Selection & Real ROI',
    summary: 'Compare official tuition, placements, approvals, and living costs side by side.',
    points: ['Actual Placement Packages', 'Regular vs Online Degrees', 'Budget & City Filtering'],
    detail: 'Shortlists balanced between dream, target, and backup universities with zero hidden bias.',
  },
  {
    id: 'admission',
    theme: 'orange',
    icon: 'bi-person-badge-fill',
    title: 'Direct Admission Assistance',
    summary: 'End-to-end support across counseling rounds, merit quotas, and applications.',
    points: ['Application Form Support', 'Seat Allotment Guidance', 'Direct Merit Quotas'],
    detail: 'Deadline tracking, form verification, and counselor follow-ups until seat locking.',
  },
  {
    id: 'scholarship',
    theme: 'green',
    icon: 'bi-cash-stack',
    title: 'Scholarship & Fee Concession',
    summary: 'Identify merit waivers, category quotas, and education loan options early.',
    points: ['Up to 100% Merit Scholarships', 'Category & Defense Quotas', 'Zero-Collateral Bank Loans'],
    detail: 'Matches board percentages, entrance ranks, and eligibility criteria before fee payment.',
  },
  {
    id: 'docs',
    theme: 'navy',
    icon: 'bi-file-earmark-text-fill',
    title: 'Document & Paperwork Support',
    summary: 'Verify marksheets, allotment letters, domicile proofs, and admission checklists.',
    points: ['Eligibility Verification', 'Certificate Checklist', 'Seat Booking Confirmation'],
    detail: 'Prevents last-minute rejections during physical or online reporting.',
  },
  {
    id: 'low-fees',
    theme: 'orange',
    icon: 'bi-wallet2',
    title: 'Low-Fee Colleges & Budget Options',
    summary: 'Shortlist affordable government, aided, and low-tuition campuses within your budget.',
    points: ['Low-Fee College Shortlist', 'Hostel & Mess Cost Check', 'Flexible Installment Options'],
    detail: 'Practical budget planning so tuition and living costs stay predictable.',
  },
];

export default function MentorshipServicesSection({ counselingHref = '/counseling' }) {
  const router = useRouter();
  const [openIds, setOpenIds] = useState({});

  const toggleCard = (id) => setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));

  const setAll = (open) =>
    setOpenIds(open ? Object.fromEntries(SERVICES.map((s) => [s.id, true])) : {});

  const goCounseling = (serviceId) => {
    const target = serviceId
      ? `${counselingHref}?topic=${encodeURIComponent(serviceId)}`
      : counselingHref;
    router.push(target);
  };

  const openCount = SERVICES.filter((s) => openIds[s.id]).length;

  return (
    <section id="mentorship-services" className="py-4 py-md-5 ms-section">
      <div className="container">
        <div className="d-flex flex-column flex-md-row align-items-md-end justify-content-between gap-3 mb-3 mb-md-4 pb-2 border-bottom">
          <div>
            <div className="d-flex align-items-center gap-2 mb-1">
              <span className="badge rounded-pill bg-primary-subtle text-primary px-3 py-1">
                Mentorship Services
              </span>
              <span className="small text-muted">6 Modules • 1-on-1 Guidance</span>
            </div>
            <h2 className="h3 fw-bold mb-1 ms-heading">
              Our Specialized Mentorship Services
            </h2>
            <p className="text-secondary small mb-0">
              Click More on any service header to view checkpoints and budget guidance
            </p>
          </div>

          <div className="d-flex align-items-center gap-2 flex-shrink-0">
            <button
              type="button"
              onClick={() => setAll(openCount !== SERVICES.length)}
              className="btn btn-sm btn-outline-secondary rounded-pill px-3"
            >
              {openCount === SERVICES.length ? 'Collapse All' : 'Expand All'}
            </button>
            <button
              type="button"
              onClick={() => goCounseling('low-fees')}
              className="btn btn-sm btn-primary rounded-pill px-3 fw-semibold"
            >
              Free Counseling
            </button>
          </div>
        </div>

        <div className="row g-3 align-items-start">
          {SERVICES.map((srv, idx) => {
            const isOpen = Boolean(openIds[srv.id]);
            const palette = SERVICE_THEMES[srv.theme] || SERVICE_THEMES.navy;

            return (
              <div key={srv.id} className="col-12 col-md-6 col-lg-4">
                <article
                  className="ms-card"
                  style={{
                    '--ms-hdr': palette.hdr,
                    '--ms-accent': palette.accent,
                    '--ms-delay': `${idx * 60}ms`,
                  }}
                >
                  <div className="ms-card-head d-flex align-items-center justify-content-between gap-2">
                    <div className="d-flex align-items-center gap-2.5 min-w-0">
                      <span className="ms-icon-badge flex-shrink-0">
                        <i className={`bi ${srv.icon}`} />
                      </span>
                      <h3 className="h6 fw-bold mb-0 text-white text-truncate">{srv.title}</h3>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleCard(srv.id)}
                      aria-expanded={isOpen}
                      className="btn btn-sm ms-toggle-btn flex-shrink-0"
                    >
                      {isOpen ? 'Less' : 'More'}
                      <i className={`bi ${isOpen ? 'bi-chevron-up' : 'bi-chevron-down'} ms-1`} />
                    </button>
                  </div>

                  <div className={`ms-collapse ${isOpen ? 'is-open' : ''}`}>
                    <div className="ms-collapse-inner">
                      <div className="ms-card-body d-flex flex-column gap-3">
                        <p className="small text-secondary mb-0">{srv.summary}</p>

                        <div className="ms-subbox">
                          <div className="ms-sublabel mb-1.5">Key Areas Included</div>
                          <ul className="list-unstyled small text-dark mb-0 d-flex flex-column gap-1">
                            {srv.points.map((pt) => (
                              <li key={pt} className="d-flex align-items-center gap-2">
                                <span className="ms-dot flex-shrink-0" />
                                <span>{pt}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="ms-detail-box small text-secondary">{srv.detail}</div>

                        <div className="pt-2 border-top d-flex justify-content-between align-items-center">
                          <button
                            type="button"
                            onClick={() => goCounseling(srv.id)}
                            className="btn btn-link p-0 ms-cta small fw-semibold"
                          >
                            Book Session <i className="bi bi-arrow-right ms-1" />
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleCard(srv.id)}
                            className="btn btn-link p-0 small text-muted text-decoration-none"
                          >
                            Close
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              </div>
            );
          })}
        </div>
      </div>

      <style jsx>{`
        .ms-heading {
          color: #0b2545;
        }
        .ms-card {
          --ms-hdr: linear-gradient(90deg, #0b2545 0%, #163d6e 100%);
          --ms-accent: #0b2545;
          --ms-ease: cubic-bezier(0.22, 1, 0.36, 1);
          background: #ffffff;
          border-radius: 18px;
          overflow: hidden;
          border: 1px solid rgba(15, 23, 42, 0.08);
          box-shadow: 0 10px 24px -18px rgba(11, 37, 69, 0.45);
          animation: msCardIn 0.45s var(--ms-ease) var(--ms-delay, 0ms) both;
          transition: transform 0.25s ease, box-shadow 0.25s ease;
        }
        .ms-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 18px 34px -18px rgba(11, 37, 69, 0.55);
        }
        .ms-card-head {
          background: var(--ms-hdr);
          padding: 13px 16px;
        }
        .ms-icon-badge {
          width: 34px;
          height: 34px;
          border-radius: 50%;
          background: #ffffff;
          color: var(--ms-accent);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-size: 0.95rem;
          transition: transform 0.25s ease;
        }
        .ms-card:hover .ms-icon-badge {
          transform: scale(1.08) rotate(-4deg);
        }
        .ms-toggle-btn {
          background: rgba(255, 255, 255, 0.18);
          color: #ffffff;
          border: 1px solid rgba(255, 255, 255, 0.35);
          border-radius: 999px;
          padding: 2px 10px;
          font-size: 0.75rem;
          font-weight: 600;
        }
        .ms-toggle-btn:hover {
          background: #ffffff;
          color: var(--ms-accent);
        }
        .ms-card-body {
          padding: 18px;
        }
        .ms-subbox,
        .ms-detail-box {
          border-radius: 12px;
          padding: 12px 14px;
        }
        .ms-subbox {
          background: #f8fafc;
          border: 1px solid #e2e8f0;
        }
        .ms-sublabel {
          font-size: 0.7rem;
          font-weight: 700;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          color: #475569;
        }
        .ms-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: var(--ms-accent);
        }
        .ms-collapse {
          display: grid;
          grid-template-rows: 0fr;
          opacity: 0;
          transition: grid-template-rows 0.28s ease, opacity 0.24s ease;
        }
        .ms-collapse.is-open {
          grid-template-rows: 1fr;
          opacity: 1;
        }
        .ms-collapse-inner {
          overflow: hidden;
        }
        .ms-detail-box {
          background: #f1f5f9;
          border-left: 3px solid var(--ms-accent);
          border-radius: 8px;
          padding: 10px 12px;
        }
        .ms-cta {
          color: var(--ms-accent);
          text-decoration: none;
          transition: transform 0.2s ease;
        }
        .ms-cta:hover {
          transform: translateX(3px);
        }
        @keyframes msCardIn {
          from {
            opacity: 0;
            transform: translateY(14px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .ms-card,
          .ms-collapse,
          .ms-icon-badge,
          .ms-cta {
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>
    </section>
  );
}