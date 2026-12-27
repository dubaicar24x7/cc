'use client';

import { useEffect, useState } from 'react';
import { COLLEGES_SEED, resolveCollegesList } from '@/data/collegesData';
import { getCollegesFromDb } from '@/services/collegesDb';
import HeroSection from '@/components/home/HeroSection';
import CutoffMatcher from '@/components/home/CutoffMatcher';
import TopRankingCourse from '@/components/colleges/TopRankingCourse';
import Testimonials from '@/components/home/Testimonials';
// import EntranceExamsGrid from '@/components/exams/EntranceExamsGrid';
import ContactFormSection from '@/components/contact-page/ContactFormSection';
import HomePageWhyChoose from '../components/home/HomePageWhyChoose';
import AiCounselingChat from '@/components/home/AiCounselingChat';
import MentorshipServicesSection from '@/components/home/MentorshipServicesSection';
import AdmissionJourneySection from '@/components/home/AdmissionJourneySection';

const WHATSAPP_URL =
  'https://wa.me/917500100206?text=Hello%20CareerCounselor%2C%20I%20need%20admission%20guidance.';

export default function HomePage() {
  const [colleges, setColleges] = useState(() =>
    Array.isArray(COLLEGES_SEED) ? COLLEGES_SEED : []
  );

  useEffect(() => {
    let active = true;

    getCollegesFromDb()
      .then((dbColleges) => {
        if (!active || !Array.isArray(dbColleges) || dbColleges.length === 0) {
          return;
        }
        const resolved = resolveCollegesList(dbColleges);
        if (Array.isArray(resolved) && resolved.length > 0) {
          setColleges(resolved);
        }
      })
      .catch(() => {
        // Keep COLLEGES_SEED fallback if DB is empty or unreachable
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <HeroSection />
      <MentorshipServicesSection />
      <HomePageWhyChoose />
      <CutoffMatcher colleges={colleges} />
      <TopRankingCourse colleges={colleges} />
      <Testimonials />
      <AdmissionJourneySection />
      {/* <EntranceExamsGrid limit={3} showSyllabus={false} viewAllHref="/exams" /> */}
      <ContactFormSection />
      <AiCounselingChat />

      <a
        href={WHATSAPP_URL}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat on WhatsApp (+91 75001 00206)"
        className="btn d-inline-flex align-items-center gap-2 rounded-pill px-3 py-2 fw-semibold text-white text-decoration-none"
        style={{
          position: 'fixed',
          right: '20px',
          bottom: '84px',
          zIndex: 1050,
          background: 'linear-gradient(135deg, #16a34a 0%, #15803d 100%)',
          boxShadow: '0 10px 24px rgba(21, 128, 61, 0.35)',
        }}
      >
        <i className="bi bi-whatsapp" aria-hidden="true" style={{ fontSize: '1.1rem' }} />
        <span className="d-none d-sm-inline">WhatsApp</span>
      </a>
    </>
  );
}