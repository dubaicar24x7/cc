'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import './CutoffMatcher.css';

const STREAM_CARDS = [
  {
    id: 'engineering',
    title: 'Engineering',
    degrees: 'B.Tech / M.Tech',
    collegesCount: '6,420 Colleges',
    avgFee: 'Avg ₹1.85 L/yr',
    href: '/colleges?stream=Engineering',
    icon: 'bi-gear-fill',
    cardBg: 'linear-gradient(180deg, #eff6ff 0%, #ffffff 42%)',
    borderColor: '#93c5fd',
    accentColor: '#1d4ed8',
    iconBg: '#dbeafe',
  },
  {
    id: 'management',
    title: 'Management',
    degrees: 'MBA / PGDM / BBA',
    collegesCount: '4,890 Colleges',
    avgFee: 'Avg ₹3.20 L/yr',
    href: '/colleges?stream=Management',
    icon: 'bi-briefcase-fill',
    cardBg: 'linear-gradient(180deg, #fffbeb 0%, #ffffff 42%)',
    borderColor: '#fcd34d',
    accentColor: '#b45309',
    iconBg: '#fef3c7',
  },
  {
    id: 'medical',
    title: 'Medical',
    degrees: 'MBBS / BDS / MD',
    collegesCount: '2,150 Colleges',
    avgFee: 'Avg ₹1.10 L/yr',
    href: '/colleges?stream=Medical',
    icon: 'bi-heart-pulse-fill',
    cardBg: 'linear-gradient(180deg, #fdf2f8 0%, #ffffff 42%)',
    borderColor: '#f9a8d4',
    accentColor: '#be185d',
    iconBg: '#fce7f3',
  },
  {
    id: 'commerce',
    title: 'Commerce & Banking',
    degrees: 'B.Com / M.Com / CA',
    collegesCount: '3,780 Colleges',
    avgFee: 'Avg ₹65,000/yr',
    href: '/colleges?stream=Commerce',
    icon: 'bi-bar-chart-line-fill',
    cardBg: 'linear-gradient(180deg, #eef2ff 0%, #ffffff 42%)',
    borderColor: '#a5b4fc',
    accentColor: '#4338ca',
    iconBg: '#e0e7ff',
  },
  {
    id: 'science',
    title: 'Science',
    degrees: 'B.Sc / M.Sc / Ph.D',
    collegesCount: '4,120 Colleges',
    avgFee: 'Avg ₹55,000/yr',
    href: '/colleges?stream=Science',
    icon: 'bi-eyedropper',
    cardBg: 'linear-gradient(180deg, #ecfeff 0%, #ffffff 42%)',
    borderColor: '#67e8f9',
    accentColor: '#0e7490',
    iconBg: '#cffafe',
  },
  {
    id: 'law',
    title: 'Law',
    degrees: 'BA LLB / BBA LLB / LLM',
    collegesCount: '1,450 Colleges',
    avgFee: 'Avg ₹1.75 L/yr',
    href: '/colleges?stream=Law',
    icon: 'bi-bank2',
    cardBg: 'linear-gradient(180deg, #f5f3ff 0%, #ffffff 42%)',
    borderColor: '#c4b5fd',
    accentColor: '#6d28d9',
    iconBg: '#ede9fe',
  },
  {
    id: 'design',
    title: 'Design & Animation',
    degrees: 'B.Des / M.Des',
    collegesCount: '1,280 Colleges',
    avgFee: 'Avg ₹2.10 L/yr',
    href: '/colleges?stream=Design',
    icon: 'bi-palette-fill',
    cardBg: 'linear-gradient(180deg, #fff7ed 0%, #ffffff 42%)',
    borderColor: '#fdba74',
    accentColor: '#c2410c',
    iconBg: '#ffedd5',
  },
  {
    id: 'arts',
    title: 'Arts & Humanities',
    degrees: 'BA / MA / Journalism',
    collegesCount: '3,200 Colleges',
    avgFee: 'Avg ₹45,000/yr',
    href: '/colleges?stream=Arts',
    icon: 'bi-journal-richtext',
    cardBg: 'linear-gradient(180deg, #ecfdf5 0%, #ffffff 42%)',
    borderColor: '#6ee7b7',
    accentColor: '#047857',
    iconBg: '#d1fae5',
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
    <section id="matcher" className="py-5 bg-white border-top border-bottom">
      <div className="container">
        <div className="d-flex flex-wrap justify-content-between align-items-end gap-2 pb-3 mb-4 border-bottom">
          <div>
            <h2
              className="h4 fw-bold text-dark mb-1 d-flex align-items-center gap-2"
              data-anim="heading-down"
            >
              <span
                className="rounded-pill bg-warning d-inline-block"
                style={{ width: 4, height: 22 }}
              ></span>
              Explore by Popular Stream
            </h2>
            <p className="text-secondary small mb-0" data-anim="subtitle-up">
              Select your field of interest to discover top institutes, average packages, and degrees
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowAll((prev) => !prev)}
            className="btn btn-link text-primary fw-semibold text-decoration-none p-0 small"
          >
            {showAll ? 'Show Less ↑' : 'View All Streams →'}
          </button>
        </div>

        <div className="row g-4">
          {visibleStreams.map((stream, index) => (
            <div key={stream.id} className="col-sm-6 col-lg-3">
              <button
                type="button"
                onClick={() => router.push(stream.href)}
                className="cm-card card h-100 w-100 text-start p-4 shadow-sm"
                style={{
                  background: stream.cardBg,
                  borderColor: stream.borderColor,
                  borderWidth: '1px',
                }}
                data-anim="fade-up"
                data-delay={String(Math.min((index % 4) + 1, 4))}
              >
                <span
                  className="cm-icon mb-3"
                  style={{ backgroundColor: stream.iconBg, color: stream.accentColor }}
                >
                  <i className={`bi ${stream.icon}`}></i>
                </span>

                <h3 className="h6 fw-bold text-dark mb-1">{stream.title}</h3>
                <p className="small text-secondary mb-3">{stream.degrees}</p>

                <div className="mt-auto pt-2 border-top d-flex justify-content-between align-items-center small">
                  <span className="fw-semibold" style={{ color: stream.accentColor }}>
                    {stream.collegesCount}
                  </span>
                  <span className="text-secondary">{stream.avgFee}</span>
                </div>
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}