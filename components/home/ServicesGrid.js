'use client';

import { useEffect } from 'react';

const SERVICES = [
  {
    step: '01',
    tag: 'Verified Seats',
    icon: 'bi-mortarboard-fill',
    title: 'Direct Admission Guidance',
    desc: 'Step-by-step support for eligibility checks, applications, and seat confirmation in accredited universities.',
    gradient: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
    accent: '#818cf8',
    glow: 'rgba(99, 102, 241, 0.38)',
    bgAura: 'rgba(99, 102, 241, 0.24)',
    borderHover: 'rgba(129, 140, 248, 0.6)',
  },
  {
    step: '02',
    tag: 'Tailored Fit',
    icon: 'bi-person-check-fill',
    title: '1-on-1 Career Counseling',
    desc: 'Personal sessions matching your academic profile, budget, and long-term career goals.',
    gradient: 'linear-gradient(135deg, #ec4899 0%, #f43f5e 100%)',
    accent: '#f472b6',
    glow: 'rgba(236, 72, 153, 0.38)',
    bgAura: 'rgba(236, 72, 153, 0.22)',
    borderHover: 'rgba(244, 114, 182, 0.6)',
  },
  {
    step: '03',
    tag: 'Real ROI Data',
    icon: 'bi-graph-up-arrow',
    title: 'Verified Placement Insights',
    desc: 'Clear view of average vs. highest packages, top hiring companies, and role trends.',
    gradient: 'linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%)',
    accent: '#38bdf8',
    glow: 'rgba(6, 182, 212, 0.38)',
    bgAura: 'rgba(6, 182, 212, 0.22)',
    borderHover: 'rgba(56, 189, 248, 0.6)',
  },
  {
    step: '04',
    tag: 'Side-by-Side',
    icon: 'bi-columns-gap',
    title: 'University Comparison',
    desc: 'Compare fees, accreditation, locations, and scholarship slabs side-by-side before deciding.',
    gradient: 'linear-gradient(135deg, #f59e0b 0%, #f97316 100%)',
    accent: '#fbbf24',
    glow: 'rgba(245, 158, 11, 0.38)',
    bgAura: 'rgba(245, 158, 11, 0.22)',
    borderHover: 'rgba(251, 191, 36, 0.6)',
  },
  {
    step: '05',
    tag: 'Fee Waivers',
    icon: 'bi-trophy-fill',
    title: 'Merit & Quota Scholarships',
    desc: 'Guidance on board merit slabs, entrance test concessions, and state/category benefits.',
    gradient: 'linear-gradient(135deg, #10b981 0%, #14b8a6 100%)',
    accent: '#34d399',
    glow: 'rgba(16, 185, 129, 0.38)',
    bgAura: 'rgba(16, 185, 129, 0.22)',
    borderHover: 'rgba(52, 211, 153, 0.6)',
  },
  {
    step: '06',
    tag: 'Zero Hassle',
    icon: 'bi-file-earmark-check-fill',
    title: 'Documentation & Loan Help',
    desc: 'Smooth assistance with admission paperwork, seat allotment checks, and education loan steps.',
    gradient: 'linear-gradient(135deg, #a855f7 0%, #d946ef 100%)',
    accent: '#e879f9',
    glow: 'rgba(168, 85, 247, 0.38)',
    bgAura: 'rgba(168, 85, 247, 0.22)',
    borderHover: 'rgba(232, 121, 249, 0.6)',
  },
];

export default function ServicesGrid() {
  useEffect(() => {
    const els = document.querySelectorAll('#services [data-anim]');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="services"
      className="services-ultra-dark section-spacing position-relative overflow-hidden py-5"
    >
      {/* Subtle Coordinate Grid Overlay */}
      <div aria-hidden="true" className="services-grid-mesh" />

      {/* Vibrant Neon Ambient Blobs */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: '-12%',
          left: '-6%',
          width: 460,
          height: 460,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(99, 102, 241, 0.26), transparent 65%)',
          filter: 'blur(65px)',
          pointerEvents: 'none',
        }}
      />
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          bottom: '-14%',
          right: '-6%',
          width: 500,
          height: 500,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(236, 72, 153, 0.22), transparent 65%)',
          filter: 'blur(75px)',
          pointerEvents: 'none',
        }}
      />
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: '32%',
          left: '42%',
          width: 380,
          height: 380,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(6, 182, 212, 0.16), transparent 65%)',
          filter: 'blur(65px)',
          pointerEvents: 'none',
        }}
      />
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: '55%',
          left: '8%',
          width: 320,
          height: 320,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(16, 185, 129, 0.14), transparent 65%)',
          filter: 'blur(60px)',
          pointerEvents: 'none',
        }}
      />

      <div className="container position-relative py-3" style={{ zIndex: 1 }}>
        {/* HEADER SECTION */}
        <div className="text-center mx-auto mb-5" style={{ maxWidth: 680 }}>
          <span
            data-anim="fade-up"
            className="d-inline-flex align-items-center gap-2 rounded-pill px-4 py-2 mb-3 fw-semibold"
            style={{
              background: 'rgba(15, 23, 42, 0.72)',
              backdropFilter: 'blur(12px)',
              WebkitBackdropFilter: 'blur(12px)',
              border: '1px solid rgba(129, 140, 248, 0.35)',
              color: '#a5b4fc',
              boxShadow: '0 6px 24px rgba(99, 102, 241, 0.2)',
              fontSize: '0.82rem',
              letterSpacing: '0.5px',
            }}
          >
            <i className="bi bi-stars" style={{ color: '#fbbf24' }}></i>
            Why Students Trust Us
          </span>

          <h2
            data-anim="heading-down"
            className="fw-bold mb-3 text-white"
            style={{ letterSpacing: '-0.6px', fontSize: 'clamp(1.75rem, 3vw, 2.35rem)' }}
          >
            Complete College{' '}
            <span
              style={{
                background: 'linear-gradient(90deg, #818cf8 0%, #38bdf8 50%, #f472b6 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              Admission Support
            </span>
          </h2>

          <p
            data-anim="subtitle-up"
            data-delay="1"
            className="mb-0"
            style={{ fontSize: '1.02rem', color: '#94a3b8', lineHeight: 1.65 }}
          >
            Clear, structured guidance from shortlisting colleges to final admission confirmation.
          </p>
        </div>

        {/* CARDS GRID */}
        <div className="row g-4">
          {SERVICES.map((srv, i) => (
            <div key={srv.title} className="col-md-6 col-lg-4">
              <div
                data-anim="fade-up"
                data-delay={String((i % 3) + 1)}
                className="h-100 p-4 rounded-4 position-relative overflow-hidden service-dark-card d-flex flex-column"
                style={{
                  '--svc-gradient': srv.gradient,
                  '--svc-accent': srv.accent,
                  '--svc-glow': srv.glow,
                  '--svc-border-hover': srv.borderHover,
                }}
              >
                {/* Top Neon Gradient Line */}
                <div className="card-neon-top" />

                {/* Corner Glow Aura */}
                <div
                  aria-hidden="true"
                  className="position-absolute rounded-circle service-card-aura"
                  style={{
                    top: '-24px',
                    left: '-24px',
                    width: '130px',
                    height: '130px',
                    background: srv.bgAura,
                    filter: 'blur(26px)',
                    zIndex: 0,
                  }}
                />

                {/* Top Row: Glowing Icon + Step Pill */}
                <div
                  className="d-flex justify-content-between align-items-center mb-4 position-relative"
                  style={{ zIndex: 1 }}
                >
                  <div
                    className="d-inline-flex align-items-center justify-content-center rounded-4 text-white service-icon-box"
                    style={{
                      width: 54,
                      height: 54,
                      background: srv.gradient,
                      boxShadow: `0 10px 26px ${srv.glow}, inset 0 1px 1px rgba(255, 255, 255, 0.45)`,
                    }}
                  >
                    <i className={`bi ${srv.icon} fs-4`}></i>
                  </div>

                  <div className="d-flex align-items-center gap-2">
                    <span className="service-tag-pill">{srv.tag}</span>
                    <span className="service-step-num">{srv.step}</span>
                  </div>
                </div>

                {/* Title & Description */}
                <h5
                  className="fw-bold mb-2 position-relative text-white"
                  style={{ zIndex: 1, letterSpacing: '-0.2px' }}
                >
                  {srv.title}
                </h5>
                <p
                  className="small mb-0 position-relative"
                  style={{ zIndex: 1, lineHeight: 1.7, color: '#cbd5e1' }}
                >
                  {srv.desc}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* ACTION BUTTONS */}
        <div className="d-flex justify-content-center gap-3 mt-5 flex-wrap">
          <a
            href="#contact"
            data-anim="fade-up"
            data-delay="1"
            className="btn rounded-pill px-4 py-2 fw-semibold text-white border-0 service-cta-primary"
          >
            <i className="bi bi-chat-dots-fill me-2"></i> Talk to a Counselor
          </a>
          <a
            href="#colleges"
            data-anim="fade-up"
            data-delay="2"
            className="btn rounded-pill px-4 py-2 fw-semibold text-white service-cta-secondary"
          >
            <i className="bi bi-building-fill me-2" style={{ color: '#f472b6' }}></i> Explore Colleges
          </a>
        </div>
      </div>

      {/* ULTRA DARK GLASS STYLES */}
      <style>{`
        .services-ultra-dark {
          background: linear-gradient(180deg, #050814 0%, #0a1022 50%, #060a17 100%);
          border-top: 1px solid rgba(148, 163, 184, 0.12);
          border-bottom: 1px solid rgba(148, 163, 184, 0.12);
        }

        .services-grid-mesh {
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(148, 163, 184, 0.045) 1px, transparent 1px),
            linear-gradient(90deg, rgba(148, 163, 184, 0.045) 1px, transparent 1px);
          background-size: 38px 38px;
          mask-image: radial-gradient(ellipse at center, #000 35%, transparent 82%);
          -webkit-mask-image: radial-gradient(ellipse at center, #000 35%, transparent 82%);
          pointer-events: none;
        }

        .service-dark-card {
          background: linear-gradient(
            165deg,
            rgba(22, 31, 56, 0.82) 0%,
            rgba(12, 18, 36, 0.92) 60%,
            rgba(9, 14, 28, 0.96) 100%
          );
          backdrop-filter: blur(22px) saturate(140%);
          -webkit-backdrop-filter: blur(22px) saturate(140%);
          border: 1px solid rgba(148, 163, 184, 0.16);
          box-shadow:
            0 14px 36px rgba(0, 0, 0, 0.48),
            inset 0 1px 0 rgba(255, 255, 255, 0.07);
          cursor: pointer;
          transition: transform 0.32s cubic-bezier(0.22, 1, 0.36, 1),
                      box-shadow 0.32s ease,
                      border-color 0.32s ease;
        }

        .service-dark-card:hover {
          transform: translateY(-7px);
          border-color: var(--svc-border-hover);
          box-shadow:
            0 24px 46px rgba(0, 0, 0, 0.65),
            0 0 30px var(--svc-glow),
            inset 0 1px 0 rgba(255, 255, 255, 0.14);
        }

        .card-neon-top {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 3.5px;
          background: var(--svc-gradient);
          opacity: 0.95;
        }

        .service-icon-box {
          transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .service-dark-card:hover .service-icon-box {
          transform: scale(1.08) rotate(-3deg);
        }

        .service-dark-card:hover .service-card-aura {
          transform: scale(1.3);
          transition: transform 0.4s ease;
        }

        .service-tag-pill {
          font-size: 0.68rem;
          font-weight: 700;
          letter-spacing: 0.45px;
          text-transform: uppercase;
          padding: 4px 10px;
          border-radius: 999px;
          background: rgba(15, 23, 42, 0.85);
          color: var(--svc-accent);
          border: 1px solid rgba(148, 163, 184, 0.22);
        }

        .service-step-num {
          font-size: 0.82rem;
          font-weight: 800;
          color: rgba(148, 163, 184, 0.32);
          font-variant-numeric: tabular-nums;
          transition: color 0.3s ease;
        }

        .service-dark-card:hover .service-step-num {
          color: var(--svc-accent);
        }

        .service-cta-primary {
          background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
          box-shadow: 0 10px 28px rgba(99, 102, 241, 0.42);
          padding-top: 0.65rem;
          padding-bottom: 0.65rem;
          transition: transform 0.22s ease, filter 0.22s ease;
        }

        .service-cta-primary:hover {
          color: #ffffff;
          transform: translateY(-2px);
          filter: brightness(1.08);
        }

        .service-cta-secondary {
          background: rgba(15, 23, 42, 0.82);
          backdrop-filter: blur(12px);
          border: 1px solid rgba(244, 114, 182, 0.42);
          box-shadow: 0 10px 26px rgba(236, 72, 153, 0.2);
          padding-top: 0.65rem;
          padding-bottom: 0.65rem;
          transition: transform 0.22s ease, background 0.22s ease, border-color 0.22s ease;
        }

        .service-cta-secondary:hover {
          color: #ffffff;
          background: rgba(236, 72, 153, 0.16);
          border-color: #f472b6;
          transform: translateY(-2px);
        }
      `}</style>
    </section>
  );
}