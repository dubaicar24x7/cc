'use client';

import { useEffect, useState } from 'react';
import { INITIAL_COLLEGES } from '@/data/colleges';
import { getCollegesFromDb } from '@/services/collegesDb';
import CollegeCompare from '@/components/home/CollegeCompare';
import LeadHelpdesk from '@/components/home/CounselingSection';

export default function ComparePage() {
  const [colleges, setColleges] = useState(INITIAL_COLLEGES);

  useEffect(() => {
    getCollegesFromDb()
      .then((list) => {
        if (list.length > 0) setColleges(list);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="py-3">
      <CollegeCompare colleges={colleges} />
      <LeadHelpdesk />
    </div>
  );
}