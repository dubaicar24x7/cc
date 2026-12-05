'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import './HeroSection.css';
import RecruitersSlider from './RecruitersSlider';

const SLIDES = [
  {
    id: 'slide-1',
    badge: 'ADMISSIONS 2026–27',
    title: 'A Hub for Learning, Admissions, and Career Growth.',
    subtitle:
      'Discover accredited universities, compare placements and fees side-by-side, and get transparent admission guidance.',
    ctaLabel: 'APPLY',
    ctaHref: '/counseling',
    secondaryLabel: 'EXPLORE COLLEGES',
    secondaryHref: '/colleges',
    image:
      'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1600&q=80',
  },
  {
    id: 'slide-2',
    badge: 'CUTOFF & SCHOLARSHIP MATCHER',
    title: 'Check Your Eligible Colleges & Merit Slabs Instantly.',
    subtitle:
      'Enter your academic score, stream, and location to spot matching campuses and potential scholarship concessions.',
    ctaLabel: 'PREDICT NOW',
    ctaHref: '/predictor',
    secondaryLabel: 'COMPARE UNIVERSITIES',
    secondaryHref: '/compare',
    image:
      'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1600&q=80',
  },
  {
    id: 'slide-3',
    badge: 'ENTRANCE EXAMS 2026',
    title: 'Stay Ahead With Exam Dates, Cutoffs & Counseling.',
    subtitle:
      'Track JEE Main, CAT, NEET UG, and CUET updates with dedicated 1-on-1 counselor support from start to admission.',
    ctaLabel: 'VIEW EXAMS',
    ctaHref: '/exams',
    secondaryLabel: 'FREE COUNSELING',
    secondaryHref: '/counseling',
    image:
      'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1600&q=80',
  },
];

const PILLARS = [
  {
    title: 'Undergraduate Programmes',
    href: '/colleges?stream=B.Tech%20%2F%20Engineering',
    icon: 'bi-person-badge-fill',
    delayClass: 'hero-anim-delay-1',
  },
  {
    title: 'Postgraduate Programmes',
    href: '/colleges?stream=MBA%20%2F%20PGDM',
    icon: 'bi-mortarboard-fill',
    delayClass: 'hero-anim-delay-2',
  },
  {
    title: 'College & Cutoff Predictor',
    href: '/predictor',
    icon: 'bi-laptop',
    delayClass: 'hero-anim-delay-3',
  },
  {
    title: 'Direct Counseling Desk',
    href: '/counseling',
    icon: 'bi-headset',
    delayClass: 'hero-anim-delay-4',
  },
];

export default function HeroSection() {
  const carouselRef = useRef(null);

  useEffect(() => {
    let instance = null;
    let cancelled = false;

    async function initCarousel() {
      const bootstrap = await import('bootstrap');
      if (cancelled || !carouselRef.current) return;

      instance = bootstrap.Carousel.getOrCreateInstance(carouselRef.current, {
        interval: 2500,
        ride: 'carousel',
        pause: false,
      });
      instance.cycle();
    }

    initCarousel();

    return () => {
      cancelled = true;
      if (instance) {
        instance.dispose();
      }
    };
  }, []);

  return (
    <>
      <section
        ref={carouselRef}
        id="heroCarousel"
        className="carousel slide carousel-fade"
        data-bs-ride="carousel"
        data-bs-interval="2500"
      >
        <div className="carousel-indicators">
          {SLIDES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              data-bs-target="#heroCarousel"
              data-bs-slide-to={idx}
              className={idx === 0 ? 'active' : ''}
              aria-current={idx === 0 ? 'true' : undefined}
              aria-label={`Slide ${idx + 1}`}
            ></button>
          ))}
        </div>

        <div className="carousel-inner">
          {SLIDES.map((slide, index) => (
            <div
              key={slide.id}
              className={`carousel-item ${index === 0 ? 'active' : ''}`}
              data-bs-interval="2500"
            >
              <div
                className="hero-carousel-slide"
                style={{
                  backgroundImage: `linear-gradient(90deg, rgba(8, 23, 46, 0.9) 0%, rgba(8, 23, 46, 0.68) 58%, rgba(8, 23, 46, 0.36) 100%), url('${slide.image}')`,
                }}
              >
                <div className="container hero-slide-overlay">
                  <div className="col-lg-7">
                    <span
                      className="badge mb-3 px-3 py-2 text-uppercase hero-anim-in"
                      style={{
                        backgroundColor: 'rgba(234, 179, 8, 0.18)',
                        color: '#facc15',
                        border: '1px solid rgba(250, 204, 21, 0.45)',
                        borderRadius: '2px',
                        letterSpacing: '0.8px',
                      }}
                    >
                      {slide.badge}
                    </span>

                    <h1
                      className="display-5 fw-bold mb-3 hero-anim-in hero-anim-delay-1"
                      style={{ lineHeight: 1.15 }}
                    >
                      {slide.title}
                    </h1>

                    <p
                      className="fs-6 mb-4 text-light opacity-90 hero-anim-in hero-anim-delay-2"
                      style={{ maxWidth: 560 }}
                    >
                      {slide.subtitle}
                    </p>

                    <div className="d-flex flex-wrap gap-3 hero-anim-in hero-anim-delay-3">
                      <Link href={slide.ctaHref} className="hero-apply-btn">
                        {slide.ctaLabel}
                      </Link>
                      <Link href={slide.secondaryHref} className="hero-secondary-link">
                        {slide.secondaryLabel}
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <button
          className="carousel-control-prev"
          type="button"
          data-bs-target="#heroCarousel"
          data-bs-slide="prev"
        >
          <span className="carousel-control-prev-icon" aria-hidden="true"></span>
          <span className="visually-hidden">Previous</span>
        </button>

        <button
          className="carousel-control-next"
          type="button"
          data-bs-target="#heroCarousel"
          data-bs-slide="next"
        >
          <span className="carousel-control-next-icon" aria-hidden="true"></span>
          <span className="visually-hidden">Next</span>
        </button>
      </section>

      <div className="hero-pillars-strip">
        <div className="container">
          <div className="row g-3">
            {PILLARS.map((item) => (
              <div
                key={item.title}
                className={`col-sm-6 col-lg-3 hero-anim-in ${item.delayClass}`}
              >
                <Link href={item.href} className="hero-pillar-box">
                  <span className="hero-pillar-text">{item.title}</span>
                  <i className={`bi ${item.icon} hero-pillar-icon`}></i>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>

      <RecruitersSlider />
    </>
  );
}