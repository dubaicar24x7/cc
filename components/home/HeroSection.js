'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import heroImage1 from '../../assets/hero-image1.avif';
import heroImage2 from '../../assets/hero-image2.avif';
import heroImage3 from '../../assets/hero-image3.avif';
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
    image: heroImage1.src,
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
    image: heroImage2.src,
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
    image: heroImage3.src,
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
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    let instance = null;
    let cancelled = false;
    const el = carouselRef.current;

    const handleSlid = (event) => {
      if (typeof event.to === 'number') {
        setActiveSlide(event.to);
      }
    };

    async function initCarousel() {
      const bootstrap = await import('bootstrap');
      if (cancelled || !el) return;

      el.addEventListener('slid.bs.carousel', handleSlid);

      instance = bootstrap.Carousel.getOrCreateInstance(el, {
        interval: 4500,
        ride: 'carousel',
        pause: false,
      });
      instance.cycle();
    }

    initCarousel();

    return () => {
      cancelled = true;
      if (el) {
        el.removeEventListener('slid.bs.carousel', handleSlid);
      }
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
        className="carousel slide carousel-fade hero-slow-carousel"
        data-bs-ride="carousel"
        data-bs-interval="4500"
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
          {SLIDES.map((slide, index) => {
            const isActive = activeSlide === index;

            return (
              <div
                key={slide.id}
                className={`carousel-item ${index === 0 ? 'active' : ''}`}
                data-bs-interval="4500"
              >
                <div className="hero-carousel-slide">
                  <div
                    className={`hero-slide-bg ${isActive ? 'is-zooming' : ''}`}
                    style={{ backgroundImage: `url('${slide.image}')` }}
                  />
                  <div className="hero-slide-scrim" />

                  <div className="container hero-slide-overlay">
                    <div className="col-lg-7">
                      <span
                        key={`${slide.id}-badge-${isActive ? 'a' : 'i'}`}
                        className={`badge mb-3 px-3 py-2 text-uppercase hero-badge ${
                          isActive ? 'hero-anim-in' : ''
                        }`}
                      >
                        {slide.badge}
                      </span>

                      <h1
                        key={`${slide.id}-title-${isActive ? 'a' : 'i'}`}
                        className={`display-5 fw-bold mb-3 hero-title ${
                          isActive ? 'hero-anim-in hero-anim-delay-1' : ''
                        }`}
                      >
                        {slide.title}
                      </h1>

                      <p
                        key={`${slide.id}-sub-${isActive ? 'a' : 'i'}`}
                        className={`fs-6 mb-4 text-light hero-subtitle ${
                          isActive ? 'hero-anim-in hero-anim-delay-2' : ''
                        }`}
                      >
                        {slide.subtitle}
                      </p>

                      <div
                        key={`${slide.id}-cta-${isActive ? 'a' : 'i'}`}
                        className={`d-flex flex-wrap gap-3 ${
                          isActive ? 'hero-anim-in hero-anim-delay-3' : ''
                        }`}
                      >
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
            );
          })}
        </div>

        <button
          className="carousel-control-next hero-next-btn"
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