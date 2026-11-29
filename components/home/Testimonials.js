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
    shadow: 'rgba(37, 99, 235, 0.18)',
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
    shadow: 'rgba(249, 115, 22, 0.18)',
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
    shadow: 'rgba(5, 150, 105, 0.18)',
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
    shadow: 'rgba(124, 58, 237, 0.18)',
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
    shadow: 'rgba(2, 132, 199, 0.18)',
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
    shadow: 'rgba(225, 29, 72, 0.18)',
    grad: 'linear-gradient(135deg, #be123c 0%, #f43f5e 100%)',
  },
];

const VISIBLE_COUNT = 3;
const AUTO_SLIDE_MS = 3800;

export default function Testimonials() {
  const [startIndex, setStartIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const handleNext = () => {
    setStartIndex((prev) => (prev + 1) % TESTIMONIALS_DATA.length);
  };

  const handlePrev = () => {
    setStartIndex(
      (prev) => (prev - 1 + TESTIMONIALS_DATA.length) % TESTIMONIALS_DATA.length
    );
  };

  useEffect(() => {
    if (isPaused) return undefined;

    const timer = setInterval(() => {
      setStartIndex((prev) => (prev + 1) % TESTIMONIALS_DATA.length);
    }, AUTO_SLIDE_MS);

    return () => clearInterval(timer);
  }, [isPaused]);

  const visibleCards = useMemo(() => {
    return Array.from({ length: VISIBLE_COUNT }, (_, offset) => {
      const idx = (startIndex + offset) % TESTIMONIALS_DATA.length;
      return {
        ...TESTIMONIALS_DATA[idx],
        slotIndex: offset,
      };
    });
  }, [startIndex]);

  return (
    <section
      id="testimonials"
      className="testimonials-vibrant-section"
      data-anim="fade-up"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="container">
        <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
          <div>
            <span className="testimonials-pill-badge mb-2">
              <i className="bi bi-chat-quote-fill" style={{ color: '#f97316' }}></i>
              Verified Student &amp; Parent Stories • 6 Reviews
            </span>
            <h2 className="h2 fw-bold mb-1" style={{ color: '#0b2545' }} data-anim="heading-down">
              Trusted by Students Across{' '}
              <span className="testimonials-title-gradient">Top Campuses</span>
            </h2>
            <p className="text-muted small mb-0" data-anim="subtitle-up">
              Auto-sliding highlights from aspirants who found their right college &amp; career path.
            </p>
          </div>

          <div className="d-flex align-items-center gap-2">
            <button
              type="button"
              onClick={handlePrev}
              className="testimonial-nav-btn"
              aria-label="Previous testimonials"
            >
              <i className="bi bi-chevron-left"></i>
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="testimonial-nav-btn"
              aria-label="Next testimonials"
            >
              <i className="bi bi-chevron-right"></i>
            </button>
          </div>
        </div>

        {/* 3 Cards Visible at a Time */}
        <div className="row g-4">
          {visibleCards.map((item) => (
            <div key={`${startIndex}-${item.id}`} className="col-md-6 col-lg-4">
              <article
                className="testimonial-glass-card"
                style={{
                  '--t-accent': item.accent,
                  '--t-soft-bg': item.softBg,
                  '--t-border': item.border,
                  '--t-shadow': item.shadow,
                  '--t-grad': item.grad,
                  animationDelay: `${item.slotIndex * 0.07}s`,
                }}
              >
                <div className="d-flex justify-content-between align-items-center gap-2">
                  <div className="d-flex align-items-center gap-2">
                    <span className="testimonial-quote-icon">
                      <i className="bi bi-quote"></i>
                    </span>
                    <span className="testimonial-stars" aria-label="5 out of 5 stars">
                      <i className="bi bi-star-fill"></i>
                      <i className="bi bi-star-fill"></i>
                      <i className="bi bi-star-fill"></i>
                      <i className="bi bi-star-fill"></i>
                      <i className="bi bi-star-fill"></i>
                    </span>
                  </div>

                  <span className="testimonial-outcome-tag">{item.outcome}</span>
                </div>

                <p className="testimonial-quote-text">“{item.quote}”</p>

                <div className="d-flex align-items-center gap-3 pt-2 border-top border-light-subtle">
                  <div className="testimonial-avatar">{item.initials}</div>
                  <div>
                    <div className="fw-bold small" style={{ color: '#0b2545' }}>
                      {item.name}
                    </div>
                    <div className="text-muted" style={{ fontSize: '0.76rem' }}>
                      {item.role}
                    </div>
                  </div>
                </div>
              </article>
            </div>
          ))}
        </div>

        {/* Slide Dots for All 6 Testimonials */}
        <div className="d-flex justify-content-center align-items-center gap-2 mt-4">
          {TESTIMONIALS_DATA.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setStartIndex(idx)}
              className={`testimonial-dot-btn ${startIndex === idx ? 'active' : ''}`}
              aria-label={`Show testimonial ${idx + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}