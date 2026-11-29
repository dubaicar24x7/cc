'use client';

import { useEffect, useState } from 'react';
import { INITIAL_COLLEGES } from '@/data/colleges';
import { getCollegesFromDb } from '@/services/collegesDb';
import HeroSection from '@/components/home/HeroSection';
import CutoffMatcher from '@/components/home/CutoffMatcher';
import ServicesGrid from '@/components/home/ServicesGrid';
import TopRankingCourse from '@/components/colleges/TopRankingCourse';
import CollegeCompare from '@/components/home/CollegeCompare';
import Testimonials from '@/components/home/Testimonials';
import LeadHelpdesk from '@/components/home/LeadHelpdesk';

export default function HomePage() {
  const [colleges, setColleges] = useState(INITIAL_COLLEGES);

  useEffect(() => {
    let active = true;
    getCollegesFromDb()
      .then((dbColleges) => {
        if (active && dbColleges.length > 0) {
          setColleges(dbColleges);
        }
      })
      .catch(() => {
        // Fallback to INITIAL_COLLEGES if DB is empty or unreachable
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <HeroSection />
      <CutoffMatcher colleges={colleges} />
      <ServicesGrid />
      <TopRankingCourse />
      <CollegeCompare colleges={colleges} />
      <Testimonials />
      <LeadHelpdesk />
    </>
  );
}