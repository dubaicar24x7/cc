'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import whyChooseGirlImg from '../../assets/whychoosegirl.png';

const STAGE_SIZE = 420;
const HALF = STAGE_SIZE / 2;

const ITEMS = [
  {
    id: 'direct-admission',
    num: '01',
    side: 'left',
    angle: 330,
    icon: 'bi-shield-check',
    title: 'Zero Donation & Direct Fee Policy',
    desc: 'No false promises, no hidden charges—just a straightforward admission process.',
    accent: '#2563eb',
    grad: 'linear-gradient(135deg, #38bdf8, #2563eb)',
  },
  {
    id: 'transparent-guidance',
    num: '02',
    side: 'left',
    angle: 270,
    icon: 'bi-map-fill',
    title: 'Transparent Guidance',
    desc: 'A clear roadmap first—matching eligibility, budget, city, and your preferences.',
    accent: '#0891b2',
    grad: 'linear-gradient(135deg, #22d3ee, #0891b2)',
  },
  {
    id: 'real-comparisons',
    num: '03',
    side: 'left',
    angle: 210,
    icon: 'bi-columns-gap',
    title: 'Real College Comparisons',
    desc: 'Honest pros and cons across fees, placements, and daily commuting.',
    accent: '#7c3aed',
    grad: 'linear-gradient(135deg, #a78bfa, #7c3aed)',
  },
  {
    id: 'one-on-one',
    num: '04',
    side: 'right',
    angle: 30,
    icon: 'bi-telephone-inbound-fill',
    title: 'One-on-One Counseling',
    desc: 'Personal calls, not generic advice—focused directly on your questions.',
    accent: '#eab308',
    grad: 'linear-gradient(135deg, #fde047, #f59e0b)',
  },
  {
    id: 'scholarship',
    num: '05',
    side: 'right',
    angle: 90,
    icon: 'bi-award-fill',
    title: 'Scholarship & Fee-Waiver Help',
    desc: 'We break down realistic options and help you apply step by step.',
    accent: '#10b981',
    grad: 'linear-gradient(135deg, #34d399, #059669)',
  },
  {
    id: 'placement',
    num: '06',
    side: 'right',
    angle: 150,
    icon: 'bi-briefcase-fill',
    title: 'Placement-Oriented Thinking',
    desc: 'What comes after the course—key skills, internships, and realistic next steps.',
    accent: '#f97316',
    grad: 'linear-gradient(135deg, #fb923c, #ea580c)',
  },
];

const TRUST_PILLS = [
  { icon: 'bi-patch-check-fill', label: 'Zero Donation Policy' },
  { icon: 'bi-building-check', label: 'Verified Campuses Only' },
  { icon: 'bi-headset', label: 'Dedicated Mentor Support' },
];

const LEFT_ITEMS = ITEMS.filter((i) => i.side === 'left');
const RIGHT_ITEMS = ITEMS.filter((i) => i.side === 'right');
const ORBIT_ITEMS = [...ITEMS].sort((a, b) => a.angle - b.angle);

const polar = (r, deg) => {
  const rad = ((deg - 90) * Math.PI) / 180;
  return [HALF + r * Math.cos(rad), HALF + r * Math.sin(rad)];
};

function buildArrowBand(rIn, rOut, startDeg, endDeg, headDeg = 6.5) {
  const bodyEnd = endDeg - headDeg;
  const rMid = (rIn + rOut) / 2;
  const [ox1, oy1] = polar(rOut, startDeg);
  const [ox2, oy2] = polar(rOut, bodyEnd);
  const [ix2, iy2] = polar(rIn, bodyEnd);
  const [ix1, iy1] = polar(rIn, startDeg);
  const [hx1, hy1] = polar(rOut + 5.5, bodyEnd);
  const [hx2, hy2] = polar(rIn - 5.5, bodyEnd);
  const [tx, ty] = polar(rMid, endDeg);
  const largeArc = bodyEnd - startDeg > 180 ? 1 : 0;

  return `M ${ox1.toFixed(2)} ${oy1.toFixed(2)} A ${rOut} ${rOut} 0 ${largeArc} 1 ${ox2.toFixed(2)} ${oy2.toFixed(2)} L ${hx1.toFixed(2)} ${hy1.toFixed(2)} L ${tx.toFixed(2)} ${ty.toFixed(2)} L ${hx2.toFixed(2)} ${hy2.toFixed(2)} L ${ix2.toFixed(2)} ${iy2.toFixed(2)} A ${rIn} ${rIn} 0 ${largeArc} 0 ${ix1.toFixed(2)} ${iy1.toFixed(2)} Z`;
}

const ARROW_BANDS = ORBIT_ITEMS.map((item, idx) => {
  const next = ORBIT_ITEMS[(idx + 1) % ORBIT_ITEMS.length];
  return {
    id: item.id,
    from: item.accent,
    to: next.accent,
    d: buildArrowBand(162, 175, item.angle + 15, item.angle + 45),
  };
});

function FeatureColumn({ items, side }) {
  const isRight = side === 'right';
  const animDir = isRight ? 'cc-wc-anim--left' : 'cc-wc-anim--right';

  return (
    <div className={`cc-wc-col cc-wc-col--${side} d-flex flex-column gap-3`}>
      {items.map((item, i) => (
        <div
          key={item.id}
          className={`cc-wc-card cc-wc-card--${side} cc-wc-anim ${animDir}`}
          style={{ '--accent': item.accent, '--grad': item.grad, '--delay': `${(i + 1) * 70}ms` }}
        >
          <div className={`d-flex align-items-start gap-3 ${isRight ? 'flex-lg-row-reverse text-lg-end' : ''}`}>
            <span className="cc-wc-icon flex-shrink-0" aria-hidden="true">
              <i className={`bi ${item.icon}`} />
            </span>
            <div className="flex-grow-1 min-w-0">
              <div className={`d-flex align-items-center gap-2 mb-1 flex-wrap ${isRight ? 'justify-content-lg-end' : ''}`}>
                <span className="cc-wc-num">{item.num}</span>
                <h3 className="cc-wc-title mb-0">{item.title}</h3>
              </div>
              <p className="cc-wc-desc">{item.desc}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function HomePageWhyChoose({
  advisorImage = whyChooseGirlImg?.src || whyChooseGirlImg,
  advisorAlt = 'CareerCounselor Admission Advisor',
}) {
  const sectionRef = useRef(null);
  const [shown, setShown] = useState(false);
  const resolvedSrc = typeof advisorImage === 'string' ? advisorImage : advisorImage?.src || '';

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const reveal = () => setShown(true);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      reveal();
      return;
    }
    if (el.getBoundingClientRect().top < window.innerHeight * 0.95) {
      reveal();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          reveal();
          observer.disconnect();
        }
      },
      { threshold: 0.05, rootMargin: '80px 0px' }
    );
    observer.observe(el);
    const timer = window.setTimeout(reveal, 800);

    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="why-choose-us"
      className={`cc-wc-section position-relative overflow-hidden py-4 py-lg-5 ${shown ? 'is-in' : ''}`}
    >
      <div className="cc-wc-wrap px-3 px-md-4 px-xl-5 position-relative">
        <header className="text-center mx-auto mb-4 mb-lg-5" style={{ maxWidth: 740 }}>
          <h2 className="cc-wc-heading cc-wc-anim cc-wc-anim--down" style={{ '--delay': '0ms' }}>
            WHY CHOOSE US
          </h2>
          <div className="cc-wc-divider mx-auto my-2 cc-wc-anim cc-wc-anim--zoom" style={{ '--delay': '80ms' }} />
          <p className="cc-wc-subtitle mb-3 cc-wc-anim cc-wc-anim--up" style={{ '--delay': '140ms' }}>
            We help you choose smart, not fast.
          </p>

          <div className="d-flex flex-wrap justify-content-center gap-2 cc-wc-anim cc-wc-anim--up" style={{ '--delay': '190ms' }}>
            {TRUST_PILLS.map((pill) => (
              <span key={pill.label} className="cc-wc-pill">
                <i className={`bi ${pill.icon} text-primary me-1.5`} />
                {pill.label}
              </span>
            ))}
          </div>
        </header>

        <div className="cc-wc-grid">
          <FeatureColumn items={LEFT_ITEMS} side="left" />

          <div className="cc-wc-center d-flex justify-content-center">
            <div className="cc-wc-stage cc-wc-anim cc-wc-anim--zoom" style={{ '--delay': '120ms' }}>
              <div className="cc-wc-halo" aria-hidden="true" />
              <div className="cc-wc-ring" aria-hidden="true" />

              <div className="cc-wc-orbit" aria-hidden="true">
                <svg className="cc-wc-arrows" viewBox={`0 0 ${STAGE_SIZE} ${STAGE_SIZE}`} fill="none">
                  <defs>
                    {ARROW_BANDS.map((b) => (
                      <linearGradient key={b.id} id={`cc-g-${b.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor={b.from} />
                        <stop offset="100%" stopColor={b.to} />
                      </linearGradient>
                    ))}
                  </defs>
                  {ARROW_BANDS.map((b) => (
                    <path key={b.id} d={b.d} fill={`url(#cc-g-${b.id})`} fillOpacity="0.92" />
                  ))}
                </svg>

                {ORBIT_ITEMS.map((item) => (
                  <div key={item.id} className="cc-wc-slot" style={{ transform: `rotate(${item.angle}deg)` }}>
                    <span
                      className="cc-wc-node"
                      style={{ '--angle': `${item.angle}deg`, background: item.grad }}
                    >
                      <i className={`bi ${item.icon}`} />
                    </span>
                  </div>
                ))}
              </div>

              <div className="cc-wc-photo-frame">
                {resolvedSrc ? (
                  <img src={resolvedSrc} alt={advisorAlt} className="cc-wc-photo" />
                ) : (
                  <i className="bi bi-person-circle text-secondary opacity-50 fs-1" />
                )}
              </div>
            </div>
          </div>

          <FeatureColumn items={RIGHT_ITEMS} side="right" />
        </div>

        <div className="cc-wc-cta-bar mt-4 mt-lg-5 d-flex flex-wrap align-items-center justify-content-between gap-3">
          <div className="d-flex align-items-center gap-3 min-w-0">
            <span className="cc-wc-cta-badge flex-shrink-0">
              <i className="bi bi-stars" />
            </span>
            <div className="small text-light">
              <strong className="text-white d-block d-sm-inline me-sm-2">
                Confused about cutoff or college fees?
              </strong>
              Get an honest shortlist before paying any seat fee.
            </div>
          </div>

          <Link href="/counseling" className="btn cc-wc-cta-btn rounded-pill px-4 py-2 fw-bold">
            Book Free 1-on-1 Call <i className="bi bi-arrow-right ms-1" />
          </Link>
        </div>
      </div>

      <style>{`
        .cc-wc-wrap { max-width: 1580px; margin: 0 auto; }

        .cc-wc-section {
          background-color: #f6f9fe;
          background-image:
            radial-gradient(circle at 8% 18%, rgba(37, 99, 235, 0.14), transparent 36%),
            radial-gradient(circle at 92% 84%, rgba(249, 115, 22, 0.14), transparent 38%),
            radial-gradient(rgba(15, 23, 42, 0.07) 1px, transparent 1px);
          background-size: 100% 100%, 100% 100%, 22px 22px;
        }

        .cc-wc-heading {
          color: #0b4f8a;
          font-weight: 900;
          font-size: clamp(1.85rem, 3.6vw, 2.65rem);
          letter-spacing: 0.05em;
          line-height: 1.15;
        }
        .cc-wc-divider {
          width: 150px;
          height: 3px;
          border-radius: 99px;
          background: linear-gradient(90deg, transparent, #0284c7, transparent);
        }
        .cc-wc-subtitle { color: #334155; font-size: 1rem; font-weight: 600; }

        .cc-wc-pill {
          background-color: #ffffff;
          border: 1px solid rgba(11, 79, 138, 0.14);
          color: #0f172a;
          font-size: 0.78rem;
          font-weight: 600;
          padding: 5px 12px;
          border-radius: 999px;
          box-shadow: 0 6px 16px -14px rgba(15, 23, 42, 0.4);
        }

        .cc-wc-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 18px;
          align-items: center;
        }
        .cc-wc-center { order: -1; }
        @media (min-width: 992px) {
          .cc-wc-grid {
            grid-template-columns: minmax(0, 1fr) 430px minmax(0, 1fr);
            gap: 16px;
          }
          .cc-wc-center { order: 0; }
        }
        @media (min-width: 1200px) { .cc-wc-grid { gap: 22px; } }

        .cc-wc-card {
          width: 100%;
          padding: 15px 18px;
          border-radius: 18px;
          background-color: #ffffff;
          border: 1px solid rgba(15, 23, 42, 0.08);
          box-shadow: 0 12px 26px -20px rgba(15, 23, 42, 0.35);
        }
        @media (min-width: 992px) {
          .cc-wc-card--left { border-right: 4px solid var(--accent); border-radius: 18px 26px 26px 18px; }
          .cc-wc-card--right { border-left: 4px solid var(--accent); border-radius: 26px 18px 18px 26px; }
        }

        .cc-wc-icon {
          width: 38px;
          height: 38px;
          border-radius: 12px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          color: #fff;
          background: var(--grad);
        }
        .cc-wc-num {
          font-size: 0.68rem;
          font-weight: 800;
          padding: 1px 7px;
          border-radius: 99px;
          color: var(--accent);
          background-color: #eff6ff;
        }
        .cc-wc-title { font-size: 0.98rem; font-weight: 700; color: #0b2545; }
        .cc-wc-desc { font-size: 0.84rem; color: #475569; line-height: 1.45; margin: 0; }

        .cc-wc-stage {
          position: relative;
          width: min(365px, 92vw);
          height: min(365px, 92vw);
          display: flex;
          align-items: center;
          justify-content: center;
        }
        @media (min-width: 992px) { .cc-wc-stage { width: 420px; height: 420px; } }

        .cc-wc-halo {
          position: absolute;
          inset: 5%;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(37, 99, 235, 0.14) 0%, transparent 72%);
          pointer-events: none;
        }
        .cc-wc-ring {
          position: absolute;
          inset: 11%;
          border-radius: 50%;
          border: 20px solid rgba(56, 189, 248, 0.18);
          pointer-events: none;
        }
        .cc-wc-orbit {
          position: absolute;
          inset: 0;
          z-index: 3;
          pointer-events: none;
          animation: ccWcSpin 28s linear infinite;
        }
        .cc-wc-arrows { width: 100%; height: 100%; display: block; }
        .cc-wc-slot { position: absolute; inset: 0; display: flex; justify-content: center; align-items: flex-start; }

        .cc-wc-node {
          margin-top: 2.2%;
          width: 48px;
          height: 48px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          color: #fff;
          font-size: 1.12rem;
          border: 3px solid #fff;
          box-shadow: 0 10px 20px -8px rgba(15, 23, 42, 0.35);
          transform: rotate(calc(-1 * var(--angle, 0deg)));
          animation: ccWcCounterSpin 28s linear infinite;
        }

        .cc-wc-photo-frame {
          position: relative;
          z-index: 2;
          width: 66%;
          height: 66%;
          border-radius: 50%;
          overflow: hidden;
          background-color: #ffffff;
          border: 5px solid #fff;
          box-shadow: 0 22px 44px -20px rgba(11, 79, 138, 0.42);
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .cc-wc-photo { width: 100%; height: 100%; object-fit: cover; object-position: top center; }

        .cc-wc-cta-bar {
          position: relative;
          width: 100%;
          max-width: none;
          border-radius: 20px;
          padding: 20px 28px;
          background-color: #0b2545;
          border: 1px solid #1e3a5f;
          box-shadow: 0 12px 26px -20px rgba(11, 37, 69, 0.45);
        }
        .cc-wc-cta-badge {
          width: 42px;
          height: 42px;
          border-radius: 12px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background-color: #163d6e;
          color: #facc15;
          border: 1px solid #2b5892;
          font-size: 1.15rem;
        }
        .cc-wc-cta-btn {
          background-color: #f59e0b;
          color: #0b2545;
          border: 1px solid #d97706;
        }
        @media (max-width: 575.98px) {
          .cc-wc-cta-bar { padding: 18px; }
          .cc-wc-cta-btn { width: 100%; }
        }

        .cc-wc-anim {
          opacity: 0;
          transition: opacity 0.55s ease var(--delay, 0ms), transform 0.55s cubic-bezier(0.22, 1, 0.36, 1) var(--delay, 0ms);
        }
        .cc-wc-anim--down { transform: translateY(-18px); }
        .cc-wc-anim--up { transform: translateY(18px); }
        .cc-wc-anim--left { transform: translateX(22px); }
        .cc-wc-anim--right { transform: translateX(-22px); }
        .cc-wc-anim--zoom { transform: scale(0.95); }
        .cc-wc-section.is-in .cc-wc-anim {
          opacity: 1;
          transform: translate3d(0, 0, 0) scale(1);
        }

        @keyframes ccWcSpin { to { transform: rotate(360deg); } }
        @keyframes ccWcCounterSpin {
          from { transform: rotate(calc(-1 * var(--angle, 0deg))); }
          to { transform: rotate(calc(-1 * var(--angle, 0deg) - 360deg)); }
        }

        @media (prefers-reduced-motion: reduce) {
          .cc-wc-anim, .cc-wc-section.is-in .cc-wc-anim { opacity: 1 !important; transform: none !important; transition: none !important; }
          .cc-wc-orbit, .cc-wc-node { animation: none !important; }
        }
      `}</style>
    </section>
  );
}