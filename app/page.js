'use client';

import { useEffect, useState } from 'react';
import { COLLEGES_SEED, resolveCollegesList } from '@/data/collegesData';
import { getCollegesFromDb } from '@/services/collegesDb';
import HeroSection from '@/components/home/HeroSection';
import CutoffMatcher from '@/components/home/CutoffMatcher';
// import ServicesGrid from '@/components/home/ServicesGrid';
import TopRankingCourse from '@/components/colleges/TopRankingCourse';
// import CollegeCompare from '@/components/home/CollegeCompare';
import Testimonials from '@/components/home/Testimonials';
// import LeadHelpdesk from '@/components/home/CounselingSection';
import EntranceExamsGrid from '@/components/exams/EntranceExamsGrid';
import ContactFormSection from '@/components/contact-page/ContactFormSection';
import HomePageWhyChoose from '../components/home/HomePageWhyChoose';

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
      <CutoffMatcher colleges={colleges} />
      {/* <ServicesGrid /> */}
      <TopRankingCourse colleges={colleges} />
      {/* <CollegeCompare colleges={colleges} /> */}
      <Testimonials />
      <EntranceExamsGrid limit={3} showSyllabus={false} viewAllHref="/exams" />
      {/* <LeadHelpdesk /> */}
      <ContactFormSection />
    </>
  );
}