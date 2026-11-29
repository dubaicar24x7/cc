'use client';

import { useEffect, useState } from 'react';
import { INITIAL_COLLEGES } from '@/data/colleges';
import { getCollegesFromDb } from '@/services/collegesDb';
import CutoffMatcher from '@/components/home/CutoffMatcher';

export default function PredictorPage() {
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
      <CutoffMatcher colleges={colleges} />
    </div>
  );
}