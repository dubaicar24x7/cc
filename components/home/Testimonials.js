'use client';

import { useEffect, useMemo, useState } from 'react';
import './Testimonials.css';

const TESTIMONIALS_DATA = [
  {
    id: 't1',
    name: 'Ananya Sharma',
    initials: 'AS',
    role: 'B.Tech CSE • NIT Trichy',
    outcome: 'JEE Main • 98.4%ile',
    quote:
      'Cutoff Matcher aur choice-filling guidance ne mujhe realistic options samajhne mein bahut madad ki. Bina kisi confusion ke right NIT seat mil gayi.',
    accent: '#2563eb',
    softBg: '#eff6ff',
    border: '#bfdbfe',
    grad: 'linear-gradient(135deg, #0b2545 0%, #2563eb 100%)',
  },
  {
    id: 't2',
    name: 'Rohan Verma',
    initials: 'RV',
    role: 'MBBS • KMC Manipal',
    outcome: 'NEET UG • Counseling',
    quote:
      'Fees, seat matrix aur brochure details ek hi jagah milne se hamare parents ka stress kaafi kam hua. Counseling sessions bilkul transparent aur practical rahe.',
    accent: '#f97316',
    softBg: '#fff7ed',
    border: '#fed7aa',
    grad: 'linear-gradient(135deg, #ea580c 0%, #f97316 100%)',
  },
  {
    id: 't3',
    name: 'Priya Nair',
    initials: 'PN',
    role: 'MBA • IIM Kozhikode',
    outcome: 'CAT • ROI & Placements',
    quote:
      'University Comparison Lab se median CTC, batch profile aur fees ka clear comparison mila. Final interview aur college selection mein kaafi clarity aayi.',
    accent: '#059669',
    softBg: '#ecfdf5',
    border: '#a7f3d0',
    grad: 'linear-gradient(135deg, #047857 0%, #10b981 100%)',
  },
  {
    id: 't4',
    name: 'Siddharth Gupta',
    initials: 'SG',
    role: 'B.A. LL.B. • NLSIU Bengaluru',
    outcome: 'CLAT • Top Law Track',
    quote:
      'Law colleges ki fee structure aur placement exposure ko compare karna pehle mushkil lagta tha. Yahan har detail structured aur easy-to-read format mein mili.',
    accent: '#7c3aed',
    softBg: '#f5f3ff',
    border: '#ddd6fe',
    grad: 'linear-gradient(135deg, #5b21b6 0%, #7c3aed 100%)',
  },
  {
    id: 't5',
    name: 'Meera Joshi',
    initials: 'MJ',
    role: 'B.Com (Hons) • SRCC Delhi',
    outcome: 'CUET • North Campus',
    quote:
      'Exam dates aur eligibility updates ke saath counselor support ne timely application bharne mein help ki. Pure process smooth aur time-saving raha.',
    accent: '#0284c7',
    softBg: '#f0f9ff',
    border: '#bae6fd',
    grad: 'linear-gradient(135deg, #0369a1 0%, #0ea5e9 100%)',
  },
  {
    id: 't6',
    name: 'Vikramaditya Singh',
    initials: 'VS',
    role: 'B.Tech ECE • VIT Vellore',
    outcome: 'Engineering • Merit Seat',
    quote:
      'Backup aur dream colleges ki balanced list banane mein portal ne kaafi madad ki. Aaj main apne preferred specialization mein confident hokar padh raha hoon.',
    accent: '#e11d48',
    softBg: '#fff1f2',
    border: '#fecdd3',
    grad: 'linear-gradient(135deg, #be123c 0%, #f43f5e 100%)',
  },
];

const VISIBLE_COUNT = 3;
const AUTO_SLIDE_MS = 4200;
const TOTAL = TESTIMONIALS_DATA.length;

export default function Testimonials() {
  const [startIndex, setStartIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const step = (delta) =>
    setStartIndex((prev) => (prev + delta + TOTAL) % TOTAL);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => step(1), AUTO_SLIDE_MS);
    return () => clearInterval(timer);
  }, [isPaused]);

  const visibleCards = useMemo(
    () =>
      Array.from(
        { length: VISIBLE_COUNT },
        (_, i) => TESTIMONIALS_DATA[(startIndex + i) % TOTAL]
      ),
    [startIndex]
  );

  return (
    <section
      id="testimonials"
      className="t-section"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="container">
        <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
          <div>
            <span className="t-badge mb-2">
              <i className="bi bi-chat-quote-fill text-warning" />
              Verified Stories • {TOTAL} Reviews
            </span>
            <h2 className="h2 fw-bold mb-1 text-dark">
              Trusted by Students Across <span className="t-gradient">Top Campuses</span>
            </h2>
            <p className="text-muted small mb-0">
              Auto-sliding highlights from aspirants who found their right college.
            </p>
          </div>

          <div className="d-flex gap-2">
            <button
              type="button"
              onClick={() => step(-1)}
              className="t-nav-btn"
              aria-label="Previous testimonials"
            >
              <i className="bi bi-chevron-left" />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              className="t-nav-btn"
              aria-label="Next testimonials"
            >
              <i className="bi bi-chevron-right" />
            </button>
          </div>
        </div>

        <div className="row g-4">
          {visibleCards.map((item) => (
            <div key={item.id} className="col-md-6 col-lg-4">
              <article
                className="t-card"
                style={{
                  '--t-accent': item.accent,
                  '--t-soft': item.softBg,
                  '--t-border': item.border,
                  '--t-grad': item.grad,
                }}
              >
                <div className="d-flex justify-content-between align-items-center gap-2">
                  <div className="d-flex align-items-center gap-2">
                    <span className="t-quote-icon">
                      <i className="bi bi-quote" />
                    </span>
                    <span className="t-stars" aria-label="5 out of 5 stars">
                      ★★★★★
                    </span>
                  </div>
                  <span className="t-tag">{item.outcome}</span>
                </div>

                <p className="t-quote">“{item.quote}”</p>

                <div className="d-flex align-items-center gap-3 pt-2 border-top">
                  <div className="t-avatar">{item.initials}</div>
                  <div>
                    <div className="fw-bold small text-dark">{item.name}</div>
                    <div className="text-muted small">{item.role}</div>
                  </div>
                </div>
              </article>
            </div>
          ))}
        </div>

        <div className="d-flex justify-content-center gap-2 mt-4">
          {TESTIMONIALS_DATA.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setStartIndex(idx)}
              className={`t-dot ${startIndex === idx ? 'is-active' : ''}`}
              aria-label={`Show testimonial ${idx + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}