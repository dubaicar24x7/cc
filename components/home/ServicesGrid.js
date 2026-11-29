import { useEffect } from 'react';

const SERVICES = [
  {
    icon: 'bi-mortarboard-fill',
    title: 'Direct Admission Guidance',
    desc: 'Step-by-step support for eligibility checks, applications, and seat confirmation in accredited universities.',
    gradient: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
    glow: 'rgba(99, 102, 241, 0.4)',
    bgAura: 'rgba(99, 102, 241, 0.15)',
  },
  {
    icon: 'bi-person-check-fill',
    title: '1-on-1 Career Counseling',
    desc: 'Personal sessions matching your academic profile, budget, and long-term career goals.',
    gradient: 'linear-gradient(135deg, #ec4899, #f43f5e)',
    glow: 'rgba(236, 72, 153, 0.4)',
    bgAura: 'rgba(236, 72, 153, 0.15)',
  },
  {
    icon: 'bi-graph-up-arrow',
    title: 'Verified Placement Insights',
    desc: 'Clear view of average vs. highest packages, top hiring companies, and role trends.',
    gradient: 'linear-gradient(135deg, #06b6d4, #3b82f6)',
    glow: 'rgba(6, 182, 212, 0.4)',
    bgAura: 'rgba(6, 182, 212, 0.15)',
  },
  {
    icon: 'bi-columns-gap',
    title: 'University Comparison',
    desc: 'Compare fees, accreditation, locations, and scholarship slabs side-by-side before deciding.',
    gradient: 'linear-gradient(135deg, #f59e0b, #ef4444)',
    glow: 'rgba(245, 158, 11, 0.4)',
    bgAura: 'rgba(245, 158, 11, 0.15)',
  },
  {
    icon: 'bi-trophy-fill',
    title: 'Merit & Quota Scholarships',
    desc: 'Guidance on board merit slabs, entrance test concessions, and state/category benefits.',
    gradient: 'linear-gradient(135deg, #10b981, #14b8a6)',
    glow: 'rgba(16, 185, 129, 0.4)',
    bgAura: 'rgba(16, 185, 129, 0.15)',
  },
  {
    icon: 'bi-file-earmark-check-fill',
    title: 'Documentation & Loan Help',
    desc: 'Smooth assistance with admission paperwork, seat allotment checks, and education loan steps.',
    gradient: 'linear-gradient(135deg, #a855f7, #d946ef)',
    glow: 'rgba(168, 85, 247, 0.4)',
    bgAura: 'rgba(168, 85, 247, 0.15)',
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
    <section id="services" className="section-spacing position-relative overflow-hidden" style={{ background: '#f8fafc' }}>
      
      {/* 1. VIBRANT BACKGROUND BLOBS FOR GLASSMORPHISM */}
      <div aria-hidden="true" style={{ position: 'absolute', top: '-10%', left: '-5%', width: 450, height: 450, borderRadius: '50%', background: 'radial-gradient(circle, rgba(99,102,241,0.3), transparent 65%)', filter: 'blur(60px)', pointerEvents: 'none' }} />
      <div aria-hidden="true" style={{ position: 'absolute', bottom: '-10%', right: '-5%', width: 500, height: 500, borderRadius: '50%', background: 'radial-gradient(circle, rgba(236,72,153,0.25), transparent 65%)', filter: 'blur(70px)', pointerEvents: 'none' }} />
      <div aria-hidden="true" style={{ position: 'absolute', top: '30%', left: '40%', width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(6,182,212,0.2), transparent 65%)', filter: 'blur(60px)', pointerEvents: 'none' }} />
      <div aria-hidden="true" style={{ position: 'absolute', top: '50%', left: '10%', width: 300, height: 300, borderRadius: '50%', background: 'radial-gradient(circle, rgba(245,158,11,0.15), transparent 65%)', filter: 'blur(50px)', pointerEvents: 'none' }} />

      <div className="container position-relative" style={{ zIndex: 1 }}>
        
        {/* HEADER SECTION */}
        <div className="text-center max-w-2xl mx-auto mb-5">
          <span
            data-anim="fade-up"
            className="d-inline-block rounded-pill px-4 py-2 mb-3 fw-semibold"
            style={{
              background: 'rgba(255, 255, 255, 0.6)',
              backdropFilter: 'blur(10px)',
              WebkitBackdropFilter: 'blur(10px)',
              border: '1px solid rgba(255, 255, 255, 0.8)',
              color: '#4f46e5',
              boxShadow: '0 4px 15px rgba(99,102,241,0.1)',
              fontSize: '0.85rem',
              letterSpacing: '0.5px',
            }}
          >
            ✨ Why Students Trust Us
          </span>
          <h2 data-anim="heading-down" className="fw-bold mb-3" style={{ letterSpacing: '-0.5px', color: '#1e293b' }}>
            Complete College Admission Support
          </h2>
          <p data-anim="subtitle-up" data-delay="1" className="text-muted" style={{ fontSize: '1.05rem' }}>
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
                className="h-100 p-4 rounded-4 position-relative overflow-hidden service-card"
                style={{
                  '--svc-gradient': srv.gradient,
                  '--svc-glow': srv.glow,
                }}
              >
                {/* Inner subtle gradient shine on card border */}
                <div className="card-glass-border" />

                {/* Icon Aura (Glow behind icon) */}
                <div
                  className="position-absolute rounded-circle"
                  style={{
                    top: '10px',
                    left: '10px',
                    width: '80px',
                    height: '80px',
                    background: srv.bgAura,
                    filter: 'blur(20px)',
                    zIndex: 0,
                  }}
                />

                {/* Icon */}
                <div
                  className="d-inline-flex align-items-center justify-content-center rounded-4 text-white mb-4 position-relative"
                  style={{
                    width: 56,
                    height: 56,
                    background: srv.gradient,
                    boxShadow: `0 10px 25px ${srv.glow}, inset 0 2px 2px rgba(255,255,255,0.4)`,
                    zIndex: 1,
                  }}
                >
                  <i className={`bi ${srv.icon} fs-4`}></i>
                </div>

                <h5 className="fw-bold mb-2 position-relative" style={{ zIndex: 1, color: '#1e293b' }}>
                  {srv.title}
                </h5>
                <p className="text-muted small mb-0 position-relative" style={{ zIndex: 1, lineHeight: 1.7, fontWeight: 500 }}>
                  {srv.desc}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* BUTTONS (Always Colored) */}
        <div className="d-flex justify-content-center gap-3 mt-5 flex-wrap">
          <a
            href="#contact"
            data-anim="fade-up"
            data-delay="1"
            className="btn rounded-pill px-4 py-2.5 fw-semibold text-white border-0 shadow-sm"
            style={{ background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)', boxShadow: '0 8px 25px rgba(99, 102, 241, 0.4)' }}
          >
            <i className="bi bi-chat-dots-fill me-2"></i> Talk to a Counselor
          </a>
          <a
            href="#colleges"
            data-anim="fade-up"
            data-delay="2"
            className="btn rounded-pill px-4 py-2.5 fw-semibold text-white border-0 shadow-sm"
            style={{ background: 'linear-gradient(135deg, #ec4899 0%, #f43f5e 100%)', boxShadow: '0 8px 25px rgba(236, 72, 153, 0.4)' }}
          >
            <i className="bi bi-building-fill me-2"></i> Explore Colleges
          </a>
        </div>
      </div>

      {/* EXTRA CSS FOR PREMIUM GLASS EFFECT */}
      <style>{`
        .service-card {
          background: rgba(255, 255, 255, 0.4);
          backdrop-filter: blur(24px) saturate(150%);
          -webkit-backdrop-filter: blur(24px) saturate(150%);
          border: 1px solid rgba(255, 255, 255, 0.8);
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.04), inset 0 1px 1px rgba(255, 255, 255, 0.9);
          cursor: pointer;
          transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.35s, border-color 0.35s;
        }

        .service-card:hover {
          transform: translateY(-8px);
          border-color: #ffffff;
          box-shadow: 0 20px 40px var(--svc-glow), inset 0 1px 1px rgba(255, 255, 255, 1);
        }

        /* Top Accent Line */
        .card-glass-border {
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 3.5px;
          background: var(--svc-gradient);
          opacity: 0.9;
        }
      `}</style>
    </section>
  );
}