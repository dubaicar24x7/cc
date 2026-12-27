'use client';

import Link from 'next/link';

const STEPS = [
  {
    step: '01',
    side: 'left',
    color: '#0b2545',
    badgeBg: '#e2e8f0',
    icon: 'bi-compass-fill',
    title: 'Discover Your Goals',
    desc: 'Share interests, academic profile, budget & preferred course.',
    tag: 'Profile Mapping',
  },
  {
    step: '02',
    side: 'right',
    color: '#1d4ed8',
    badgeBg: '#dbeafe',
    icon: 'bi-people-fill',
    title: 'Get Expert Guidance',
    desc: '1-on-1 counseling & verified college shortlist.',
    tag: 'Mentor Shortlist',
  },
  {
    step: '03',
    side: 'left',
    color: '#d97706',
    badgeBg: '#fef3c7',
    icon: 'bi-columns-gap',
    title: 'Choose Your College',
    desc: 'Compare fees, scholarships, cutoffs & placements.',
    tag: 'ROI Check',
  },
  {
    step: '04',
    side: 'right',
    color: '#15803d',
    badgeBg: '#dcfce7',
    icon: 'bi-patch-check-fill',
    title: 'Secure Admission',
    desc: 'Forms, documents & final seat confirmation.',
    tag: 'Seat Lock',
  },
];

export default function AdmissionJourneySection() {
  return (
    <section id="admission-journey" className="py-5 aj-sec">
      <div className="container">
        <div className="text-center mb-4">
          <span className="aj-kicker d-inline-block mb-2">How It Works</span>
          <h2 className="h4 fw-bold mb-1 aj-title">Your Admission Journey</h2>
          <p className="small text-secondary mb-0">4 clear steps from profile to seat allotment</p>
        </div>

        <div className="aj-tl">
          {STEPS.map((s) => (
            <div
              key={s.step}
              className={`aj-row ${s.side}`}
              style={{ '--c': s.color, '--bg': s.badgeBg }}
            >
              <span className="aj-dot" aria-hidden="true">
                <i className={`bi ${s.icon}`} />
              </span>

              <article className="aj-card">
                <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
                  <span className="aj-step-pill">STEP {s.step}</span>
                  <span className="aj-mini-tag">{s.tag}</span>
                </div>

                <div className="d-flex align-items-center gap-2 mb-1">
                  <span className="aj-icon flex-shrink-0">
                    <i className={`bi ${s.icon}`} />
                  </span>
                  <h3 className="h6 fw-bold mb-0 aj-title">{s.title}</h3>
                </div>

                <p className="small text-secondary mb-0">{s.desc}</p>
              </article>
            </div>
          ))}
        </div>

        <div className="aj-cta mt-4 d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div className="small text-light">
            <strong className="text-white me-1">Ready to start Step 01?</strong>
            Get a verified shortlist before paying any seat fee.
          </div>
          <Link href="/counseling" className="btn btn-sm fw-bold rounded-pill px-4 py-2 aj-btn">
            Start Free Counseling <i className="bi bi-arrow-right ms-1" />
          </Link>
        </div>
      </div>

      <style jsx>{`
        .aj-sec {
          background-color: #f8fafc;
          border-block: 1px solid #e2e8f0;
        }
        .aj-kicker {
          background-color: #eff6ff;
          color: #0b2545;
          border: 1px solid #bfdbfe;
          font-size: 0.72rem;
          font-weight: 700;
          padding: 4px 12px;
          border-radius: 999px;
        }
        .aj-title {
          color: #0b2545;
        }
        .aj-tl {
          position: relative;
          max-width: 920px;
          margin: 0 auto;
          display: grid;
          gap: 14px;
        }
        .aj-tl::before {
          content: '';
          position: absolute;
          left: 19px;
          top: 14px;
          bottom: 14px;
          width: 2px;
          background-color: #cbd5e1;
        }
        .aj-row {
          position: relative;
          display: grid;
          grid-template-columns: 40px minmax(0, 1fr);
          gap: 14px;
          align-items: center;
        }
        .aj-dot {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background-color: var(--c);
          color: #ffffff;
          border: 3px solid #ffffff;
          display: grid;
          place-items: center;
          z-index: 2;
          font-size: 0.95rem;
        }
        .aj-card {
          background-color: #ffffff;
          border: 1px solid #cbd5e1;
          border-left: 4px solid var(--c);
          border-radius: 14px;
          padding: 14px 16px;
        }
        .aj-step-pill {
          font-size: 0.68rem;
          font-weight: 800;
          letter-spacing: 0.05em;
          color: #ffffff;
          background-color: var(--c);
          padding: 2px 9px;
          border-radius: 999px;
        }
        .aj-mini-tag {
          font-size: 0.7rem;
          font-weight: 700;
          color: var(--c);
          background-color: var(--bg);
          padding: 2px 9px;
          border-radius: 999px;
        }
        .aj-icon {
          width: 28px;
          height: 28px;
          border-radius: 8px;
          background-color: var(--bg);
          color: var(--c);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-size: 0.85rem;
        }
        .aj-cta {
          max-width: 920px;
          margin: 0 auto;
          background-color: #0b2545;
          border: 1px solid #1e3a5f;
          padding: 14px 20px;
          border-radius: 14px;
        }
        .aj-btn {
          background-color: #f59e0b;
          color: #0b2545;
          border: 1px solid #d97706;
        }
        @media (min-width: 992px) {
          .aj-tl {
            gap: 10px;
          }
          .aj-tl::before {
            left: 50%;
            transform: translateX(-50%);
          }
          .aj-row {
            grid-template-columns: 1fr 48px 1fr;
            gap: 18px;
          }
          .aj-dot {
            grid-column: 2;
            justify-self: center;
          }
          .aj-card {
            max-width: 410px;
            width: 100%;
          }
          .aj-row.left .aj-card {
            grid-column: 1;
            grid-row: 1;
            justify-self: end;
            border-left: 1px solid #cbd5e1;
            border-right: 4px solid var(--c);
          }
          .aj-row.right .aj-card {
            grid-column: 3;
            grid-row: 1;
            justify-self: start;
          }
        }
      `}</style>
    </section>
  );
}