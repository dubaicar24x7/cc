'use client';

import { useEffect, useState } from 'react';
import { COLLEGES_SEED, resolveCollegesList } from '@/data/collegesData';
import { getCollegesFromDb } from '@/services/collegesDb';
import HeroSection from '@/components/home/HeroSection';
import CutoffMatcher from '@/components/home/CutoffMatcher';
import TopRankingCourse from '@/components/colleges/TopRankingCourse';
import Testimonials from '@/components/home/Testimonials';
import EntranceExamsGrid from '@/components/exams/EntranceExamsGrid';
import ContactFormSection from '@/components/contact-page/ContactFormSection';
import HomePageWhyChoose from '../components/home/HomePageWhyChoose';
import AiCounselingChat from '@/components/home/AiCounselingChat';
import MentorshipServicesSection from '@/components/home/MentorshipServicesSection';
import Footer from '@/components/layout/Footer';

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
      <HomePageWhyChoose />
      <MentorshipServicesSection />
      <CutoffMatcher colleges={colleges} />
      <TopRankingCourse colleges={colleges} />
      <Testimonials />
      <EntranceExamsGrid limit={3} showSyllabus={false} viewAllHref="/exams" />
      <ContactFormSection />
      <AiCounselingChat />
      <Footer />
    </>
  );
}