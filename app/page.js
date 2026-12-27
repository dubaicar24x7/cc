'use client';

import { useEffect, useState } from 'react';
import { COLLEGES_SEED, resolveCollegesList } from '@/data/collegesData';
import { getCollegesFromDb } from '@/services/collegesDb';
import HeroSection from '@/components/home/HeroSection';
// import CutoffMatcher from '@/components/home/CutoffMatcher';
import TopRankingCourse from '@/components/colleges/TopRankingCourse';
import Testimonials from '@/components/home/Testimonials';
import EntranceExamsGrid from '@/components/exams/EntranceExamsGrid';
import ContactFormSection from '@/components/contact-page/ContactFormSection';
import HomePageWhyChoose from '../components/home/HomePageWhyChoose';
import AiCounselingChat from '@/components/home/AiCounselingChat';

export default function HomePage() {
  const [colleges, setColleges] = useState(COLLEGES_SEED);

  useEffect(() => {
    let active = true;

    getCollegesFromDb()
      .then((dbColleges) => {
        if (active && Array.isArray(dbColleges) && dbColleges.length > 0) {
          setColleges(resolveCollegesList(dbColleges));
        }
      })
      .catch(() => {
        // Fallback to COLLEGES_SEED if DB is empty or unreachable
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <HeroSection />
      <HomePageWhyChoose />
      {/* <CutoffMatcher colleges={colleges} /> */}
      <TopRankingCourse colleges={colleges} />
      <Testimonials />
      <EntranceExamsGrid limit={3} showSyllabus={false} viewAllHref="/exams" />
      <ContactFormSection />
      <AiCounselingChat />
    </>
  );
}