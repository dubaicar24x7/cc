'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import './CutoffMatcher.css';

const STREAM_CARDS = [
  {
    id: 'engineering',
    title: 'Engineering',
    degrees: ['B.Tech', 'M.Tech', 'B.E.'],
    collegesCount: '6,420 Colleges',
    avgFee: '₹1.85 L/yr',
    href: '/colleges?stream=Engineering',
    icon: 'bi-gear-fill',
    cardBg: 'linear-gradient(165deg, #dbeafe 0%, #eff6ff 55%, #ffffff 100%)',
    footerBg: 'rgba(219, 234, 254, 0.55)',
    pillBg: 'rgba(255, 255, 255, 0.88)',
    borderColor: '#93c5fd',
    accentColor: '#1d4ed8',
    accentLight: '#3b82f6',
    iconBg: '#bfdbfe',
    glowColor: 'rgba(37, 99, 235, 0.24)',
    shadowColor: 'rgba(29, 78, 216, 0.14)',
    shadowHover: 'rgba(29, 78, 216, 0.24)',
  },
  {
    id: 'management',
    title: 'Management',
    degrees: ['MBA', 'PGDM', 'BBA'],
    collegesCount: '4,890 Colleges',
    avgFee: '₹3.20 L/yr',
    href: '/colleges?stream=Management',
    icon: 'bi-briefcase-fill',
    cardBg: 'linear-gradient(165deg, #fef3c7 0%, #fffbeb 55%, #ffffff 100%)',
    footerBg: 'rgba(254, 243, 199, 0.55)',
    pillBg: 'rgba(255, 255, 255, 0.88)',
    borderColor: '#fcd34d',
    accentColor: '#b45309',
    accentLight: '#f59e0b',
    iconBg: '#fde68a',
    glowColor: 'rgba(245, 158, 11, 0.26)',
    shadowColor: 'rgba(180, 83, 9, 0.14)',
    shadowHover: 'rgba(180, 83, 9, 0.24)',
  },
  {
    id: 'medical',
    title: 'Medical',
    degrees: ['MBBS', 'BDS', 'MD'],
    collegesCount: '2,150 Colleges',
    avgFee: '₹1.10 L/yr',
    href: '/colleges?stream=Medical',
    icon: 'bi-heart-pulse-fill',
    cardBg: 'linear-gradient(165deg, #fce7f3 0%, #fdf2f8 55%, #ffffff 100%)',
    footerBg: 'rgba(252, 231, 243, 0.58)',
    pillBg: 'rgba(255, 255, 255, 0.88)',
    borderColor: '#f9a8d4',
    accentColor: '#be185d',
    accentLight: '#ec4899',
    iconBg: '#fbcfe8',
    glowColor: 'rgba(236, 72, 153, 0.24)',
    shadowColor: 'rgba(190, 24, 93, 0.14)',
    shadowHover: 'rgba(190, 24, 93, 0.24)',
  },
  {
    id: 'commerce',
    title: 'Commerce & Banking',
    degrees: ['B.Com', 'M.Com', 'CA'],
    collegesCount: '3,780 Colleges',
    avgFee: '₹65,000/yr',
    href: '/colleges?stream=Commerce',
    icon: 'bi-bar-chart-line-fill',
    cardBg: 'linear-gradient(165deg, #e0e7ff 0%, #eef2ff 55%, #ffffff 100%)',
    footerBg: 'rgba(224, 231, 255, 0.58)',
    pillBg: 'rgba(255, 255, 255, 0.88)',
    borderColor: '#a5b4fc',
    accentColor: '#4338ca',
    accentLight: '#6366f1',
    iconBg: '#c7d2fe',
    glowColor: 'rgba(99, 102, 241, 0.24)',
    shadowColor: 'rgba(67, 56, 202, 0.14)',
    shadowHover: 'rgba(67, 56, 202, 0.24)',
  },
  {
    id: 'science',
    title: 'Science',
    degrees: ['B.Sc', 'M.Sc', 'Ph.D'],
    collegesCount: '4,120 Colleges',
    avgFee: '₹55,000/yr',
    href: '/colleges?stream=Science',
    icon: 'bi-eyedropper',
    cardBg: 'linear-gradient(165deg, #cffafe 0%, #ecfeff 55%, #ffffff 100%)',
    footerBg: 'rgba(207, 250, 254, 0.58)',
    pillBg: 'rgba(255, 255, 255, 0.88)',
    borderColor: '#67e8f9',
    accentColor: '#0e7490',
    accentLight: '#06b6d4',
    iconBg: '#a5f3fc',
    glowColor: 'rgba(6, 182, 212, 0.24)',
    shadowColor: 'rgba(14, 116, 144, 0.14)',
    shadowHover: 'rgba(14, 116, 144, 0.24)',
  },
  {
    id: 'law',
    title: 'Law',
    degrees: ['BA LLB', 'BBA LLB', 'LLM'],
    collegesCount: '1,450 Colleges',
    avgFee: '₹1.75 L/yr',
    href: '/colleges?stream=Law',
    icon: 'bi-bank2',
    cardBg: 'linear-gradient(165deg, #ede9fe 0%, #f5f3ff 55%, #ffffff 100%)',
    footerBg: 'rgba(237, 233, 254, 0.58)',
    pillBg: 'rgba(255, 255, 255, 0.88)',
    borderColor: '#c4b5fd',
    accentColor: '#6d28d9',
    accentLight: '#8b5cf6',
    iconBg: '#ddd6fe',
    glowColor: 'rgba(139, 92, 246, 0.24)',
    shadowColor: 'rgba(109, 40, 217, 0.14)',
    shadowHover: 'rgba(109, 40, 217, 0.24)',
  },
  {
    id: 'design',
    title: 'Design & Animation',
    degrees: ['B.Des', 'M.Des', 'BFA'],
    collegesCount: '1,280 Colleges',
    avgFee: '₹2.10 L/yr',
    href: '/colleges?stream=Design',
    icon: 'bi-palette-fill',
    cardBg: 'linear-gradient(165deg, #ffedd5 0%, #fff7ed 55%, #ffffff 100%)',
    footerBg: 'rgba(255, 237, 213, 0.6)',
    pillBg: 'rgba(255, 255, 255, 0.88)',
    borderColor: '#fdba74',
    accentColor: '#c2410c',
    accentLight: '#f97316',
    iconBg: '#fed7aa',
    glowColor: 'rgba(249, 115, 22, 0.24)',
    shadowColor: 'rgba(194, 65, 12, 0.14)',
    shadowHover: 'rgba(194, 65, 12, 0.24)',
  },
  {
    id: 'arts',
    title: 'Arts & Humanities',
    degrees: ['BA', 'MA', 'Journalism'],
    collegesCount: '3,200 Colleges',
    avgFee: '₹45,000/yr',
    href: '/colleges?stream=Arts',
    icon: 'bi-journal-richtext',
    cardBg: 'linear-gradient(165deg, #d1fae5 0%, #ecfdf5 55%, #ffffff 100%)',
    footerBg: 'rgba(209, 250, 229, 0.58)',
    pillBg: 'rgba(255, 255, 255, 0.88)',
    borderColor: '#6ee7b7',
    accentColor: '#047857',
    accentLight: '#10b981',
    iconBg: '#a7f3d0',
    glowColor: 'rgba(16, 185, 129, 0.24)',
    shadowColor: 'rgba(4, 120, 87, 0.14)',
    shadowHover: 'rgba(4, 120, 87, 0.24)',
  },
];

export default function CutoffMatcher() {
  const router = useRouter();
  const [showAll, setShowAll] = useState(true);

  const visibleStreams = useMemo(
    () => (showAll ? STREAM_CARDS : STREAM_CARDS.slice(0, 4)),
    [showAll]
  );

  return (
    <section id="matcher" className="py-4 bg-white border-top border-bottom">
      <div className="container">
        {/* Compact Header */}
        <div className="d-flex flex-wrap justify-content-between align-items-end gap-2 pb-2 mb-3 border-bottom">
          <div>
            <h2
              className="h5 fw-bold text-dark mb-0 d-flex align-items-center gap-2"
              data-anim="heading-down"
            >
              <span
                className="rounded-pill bg-warning d-inline-block"
                style={{ width: 4, height: 18 }}
              ></span>
              Explore by Popular Stream
            </h2>
            <p className="text-secondary small mb-0 mt-1" data-anim="subtitle-up">
              Select your field of interest to discover top institutes, average fees, and degrees
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowAll((prev) => !prev)}
            className="btn btn-outline-primary btn-sm rounded-pill px-3 py-1 fw-semibold"
          >
            {showAll ? (
              <>
                Show Less <i className="bi bi-chevron-up ms-1"></i>
              </>
            ) : (
              <>
                View All Streams <i className="bi bi-arrow-right ms-1"></i>
              </>
            )}
          </button>
        </div>

        {/* Compact Cards Grid */}
        <div className="row g-3">
          {visibleStreams.map((stream, index) => (
            <div key={stream.id} className="col-sm-6 col-lg-3">
              <button
                type="button"
                onClick={() => router.push(stream.href)}
                className="cm-card card h-100 w-100 text-start p-3"
                style={{
                  '--cm-bg': stream.cardBg,
                  '--cm-footer-bg': stream.footerBg,
                  '--cm-pill-bg': stream.pillBg,
                  '--cm-border': stream.borderColor,
                  '--cm-accent': stream.accentColor,
                  '--cm-accent-light': stream.accentLight,
                  '--cm-icon-bg': stream.iconBg,
                  '--cm-glow': stream.glowColor,
                  '--cm-shadow': stream.shadowColor,
                  '--cm-shadow-hover': stream.shadowHover,
                }}
                data-anim="fade-up"
                data-delay={String(Math.min((index % 4) + 1, 4))}
              >
                {/* Top Row: Icon + Title + Arrow */}
                <div className="d-flex justify-content-between align-items-center w-100 gap-2 mb-2">
                  <div className="d-flex align-items-center gap-2 min-w-0">
                    <span className="cm-icon">
                      <i className={`bi ${stream.icon}`}></i>
                    </span>
                    <h3 className="h6 fw-bold text-dark mb-0 text-truncate">
                      {stream.title}
                    </h3>
                  </div>
                  <span className="cm-arrow" aria-hidden="true">
                    <i className="bi bi-arrow-up-right"></i>
                  </span>
                </div>

                {/* Degree Chips */}
                <div className="d-flex flex-wrap gap-1 mb-2">
                  {stream.degrees.map((deg) => (
                    <span key={deg} className="cm-degree-pill">
                      {deg}
                    </span>
                  ))}
                </div>

                {/* Compact Bottom Stats */}
                <div className="cm-footer mt-auto w-100 d-flex justify-content-between align-items-center" style={{ fontSize: '0.76rem' }}>
                  <span className="fw-bold" style={{ color: stream.accentColor }}>
                    {stream.collegesCount}
                  </span>
                  <span className="text-secondary fw-medium">{stream.avgFee}</span>
                </div>
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}