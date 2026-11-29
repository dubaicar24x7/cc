'use client';

import { useState } from 'react';
import Link from 'next/link';
import './exams.css';

const EXAMS_2026 = [
  {
    name: 'JEE Main 2026',
    stream: 'Engineering (B.Tech)',
    mode: 'Computer Based Test (CBT)',
    status: 'Session 2 Open',
    accepting: 'NITs, IIITs, LPU, GLA, Chandigarh Univ',
  },
  {
    name: 'CAT 2026',
    stream: 'Management (MBA)',
    mode: 'Online CBT',
    status: 'Notification Out',
    accepting: 'IIMs, Sharda, Manipal, Top B-Schools',
  },
  {
    name: 'NEET UG 2026',
    stream: 'Medical (MBBS)',
    mode: 'Offline Pen & Paper',
    status: 'Counseling Phase',
    accepting: 'AIIMS, Govt & Private Medical Colleges',
  },
  {
    name: 'CUET UG 2026',
    stream: 'Commerce & Science',
    mode: 'Hybrid / CBT',
    status: 'Admit Card Live',
    accepting: 'Central, State & Deemed Universities',
  },
  {
    name: 'CLAT 2026',
    stream: 'Law (LLB)',
    mode: 'Offline',
    status: 'Registration Open',
    accepting: 'NLUs & Top Private Law Schools',
  },
  {
    name: 'LPUNEST / VITEEE 2026',
    stream: 'Engineering & IT',
    mode: 'Online Proctored / Center',
    status: 'Scholarship Slot Active',
    accepting: 'LPU, VIT Vellore & Partner Campuses',
  },
];

export default function ExamsPage() {
  const [filter, setFilter] = useState('All');

  const categories = ['All', 'Engineering (B.Tech)', 'Management (MBA)', 'Medical (MBBS)', 'Law (LLB)'];
  const visible = filter === 'All' ? EXAMS_2026 : EXAMS_2026.filter((e) => e.stream.includes(filter.split(' ')[0]));

  return (
    <div className="container py-5">
      <div className="glass-panel rounded-4 p-4 p-md-5 mb-4">
        <span className="badge badge-soft-violet rounded-pill px-3 py-2 mb-2">
          National &amp; University Entrance Calendar
        </span>
        <h1 className="fw-bold mb-2">
          Top Entrance <span className="text-gradient-vivid">Exams 2026</span>
        </h1>
        <p className="text-muted mb-4">
          Check registration status, exam mode, and universities accepting scores for 2026 admissions.
        </p>

        <div className="d-flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`btn btn-sm rounded-pill px-3 py-2 fw-semibold ${
                filter === cat ? 'btn-iridescent' : 'bg-white border text-dark'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="row g-4">
        {visible.map((exam) => (
          <div key={exam.name} className="col-md-6 col-lg-4">
            <div className="exam-glass-card p-4 h-100 d-flex flex-column">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <span className="badge badge-soft-pink rounded-pill">{exam.status}</span>
                <span className="small text-muted">{exam.mode}</span>
              </div>
              <h5 className="fw-bold mb-1">{exam.name}</h5>
              <div className="small text-primary fw-semibold mb-2">{exam.stream}</div>
              <p className="small text-muted mb-4">
                <strong>Accepting Campuses:</strong> {exam.accepting}
              </p>
              <div className="mt-auto d-flex gap-2">
                <Link href="/predictor" className="btn btn-sm btn-iridescent rounded-pill flex-grow-1">
                  Check Eligible Colleges
                </Link>
                <Link href="/counseling" className="btn btn-sm btn-outline-primary rounded-pill px-3">
                  Guidance
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}