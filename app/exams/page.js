'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ref, onValue } from 'firebase/database';
import { db } from '@/services/firebase';
import './exam.css';

const CACHE_KEY = 'cc_exams_cache_v1';

const COLORFUL_GLASS_THEMES = [
  {
    grad: 'linear-gradient(145deg, rgba(219, 234, 254, 0.88) 0%, rgba(224, 242, 254, 0.72) 55%, rgba(255, 255, 255, 0.78) 100%)',
    orb: 'rgba(37, 99, 235, 0.28)',
    glow: 'rgba(37, 99, 235, 0.14)',
    strip: 'linear-gradient(90deg, #2563eb, #06b6d4)',
    accent: '#1d4ed8',
  },
  {
    grad: 'linear-gradient(145deg, rgba(237, 233, 254, 0.88) 0%, rgba(252, 231, 243, 0.72) 55%, rgba(255, 255, 255, 0.78) 100%)',
    orb: 'rgba(124, 58, 237, 0.26)',
    glow: 'rgba(124, 58, 237, 0.14)',
    strip: 'linear-gradient(90deg, #7c3aed, #ec4899)',
    accent: '#6d28d9',
  },
  {
    grad: 'linear-gradient(145deg, rgba(255, 237, 213, 0.88) 0%, rgba(254, 243, 199, 0.74) 55%, rgba(255, 255, 255, 0.78) 100%)',
    orb: 'rgba(249, 115, 22, 0.28)',
    glow: 'rgba(234, 88, 12, 0.14)',
    strip: 'linear-gradient(90deg, #f97316, #eab308)',
    accent: '#c2410c',
  },
  {
    grad: 'linear-gradient(145deg, rgba(209, 250, 229, 0.88) 0%, rgba(204, 251, 241, 0.74) 55%, rgba(255, 255, 255, 0.78) 100%)',
    orb: 'rgba(16, 185, 129, 0.26)',
    glow: 'rgba(5, 150, 105, 0.14)',
    strip: 'linear-gradient(90deg, #10b981, #0ea5e9)',
    accent: '#047857',
  },
];

function formatDateLabel(raw) {
  if (!raw) return '';
  const str = String(raw).trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str);
  if (!match) return str;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  if (Number.isNaN(date.getTime())) return str;
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function readExamsCache() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.sessionStorage.getItem(CACHE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeExamsCache(list) {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(CACHE_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage quota errors
  }
}

export default function ExamsPage() {
  const [exams, setExams] = useState([]);
  const [selectedStream, setSelectedStream] = useState('All');

  useEffect(() => {
    const cached = readExamsCache();
    if (cached.length > 0) {
      setExams(cached);
    }

    if (!db) return;
    return onValue(ref(db, 'exams'), (snap) => {
      if (!snap.exists()) {
        setExams([]);
        writeExamsCache([]);
        return;
      }
      const list = Object.entries(snap.val()).map(([id, val]) => ({
        id,
        ...val,
      }));
      list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      setExams(list);
      writeExamsCache(list);
    });
  }, []);

  const streams = useMemo(() => {
    const unique = [
      ...new Set(exams.map((e) => (e.stream || '').trim()).filter(Boolean)),
    ];
    return ['All', ...unique];
  }, [exams]);

  const filteredExams = useMemo(() => {
    if (selectedStream === 'All') return exams;
    return exams.filter((e) => (e.stream || '').trim() === selectedStream);
  }, [exams, selectedStream]);

  return (
    <section className="py-4 py-md-5" style={{ minHeight: '80vh', background: '#f8fafc' }}>
      <div className="container">
        <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
          <div>
            <div className="small mb-1" style={{ color: '#64748b' }}>
              <Link
                href="/"
                className="text-decoration-none fw-semibold"
                style={{ color: '#2563eb' }}
              >
                Home
              </Link>{' '}
              &gt; <span>Entrance Exams</span>
            </div>
            <h1 className="h2 fw-bold mb-1" style={{ color: '#0f172a' }}>
              Entrance Exams 2026
            </h1>
            <p className="small mb-0" style={{ color: '#475569' }}>
              Live entrance exam schedules, modes, and dates published from Admin Dashboard.
            </p>
          </div>

          <Link
            href="/colleges"
            className="btn btn-sm btn-outline-primary rounded-pill px-3 py-2 bg-white fw-semibold"
          >
            <i className="bi bi-building me-1"></i>
            Explore Colleges
          </Link>
        </div>

        <div className="d-flex flex-wrap gap-2 mb-4">
          {streams.map((st) => {
            const active = selectedStream === st;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setSelectedStream(st)}
                className={`btn btn-sm rounded-pill px-3 py-1.5 fw-semibold ${
                  active ? 'btn-primary' : 'btn-outline-secondary bg-white text-dark'
                }`}
              >
                {st}
              </button>
            );
          })}
        </div>

        {filteredExams.length === 0 ? (
          <div className="exam-glass-card p-5 text-center small" style={{ color: '#64748b' }}>
            No entrance exams published yet. Add exams from Admin Dashboard.
          </div>
        ) : (
          <div className="row g-4">
            {filteredExams.map((exam, idx) => {
              const slug = exam.slug || exam.id;
              const theme = COLORFUL_GLASS_THEMES[idx % COLORFUL_GLASS_THEMES.length];
              const examDateText = formatDateLabel(exam.examDate);
              const deadlineText = formatDateLabel(exam.applicationDeadline);
              const resultDateText = formatDateLabel(exam.resultDate);

              return (
                <div key={exam.id} className="col-md-6 col-lg-4">
                  <article
                    className="exam-glass-card h-100 d-flex flex-column p-4"
                    style={{
                      '--glass-grad': theme.grad,
                      '--glass-orb': theme.orb,
                      '--glass-glow': theme.glow,
                      '--glass-strip': theme.strip,
                      '--glass-accent': theme.accent,
                    }}
                  >
                    <div className="d-flex justify-content-between align-items-center gap-2 mb-2">
                      <span className="badge rounded-pill text-bg-primary px-3 py-1.5">
                        {exam.stream || 'General'}
                      </span>
                      <span
                        className="badge rounded-pill bg-success-subtle text-success border border-success-subtle px-2.5 py-1"
                        style={{ fontSize: '0.72rem' }}
                      >
                        {exam.status || 'Open'}
                      </span>
                    </div>

                    <h2 className="h5 fw-bold mb-1" style={{ color: '#0f172a' }}>
                      {exam.title || exam.name}
                    </h2>

                    {exam.fullName && (
                      <div className="small mb-2" style={{ color: '#64748b' }}>
                        {exam.fullName}
                      </div>
                    )}

                    <p className="small mb-3" style={{ color: '#334155' }}>
                      {exam.description || 'National / state level entrance examination.'}
                    </p>

                    <div className="exam-meta-box mb-3">
                      <div className="row g-2">
                        <div className="col-6">
                          <div className="exam-meta-label">Exam Date</div>
                          <div className="exam-meta-value">{examDateText || 'TBA'}</div>
                        </div>
                        <div className="col-6">
                          <div className="exam-meta-label">Mode</div>
                          <div className="exam-meta-value">{exam.mode || 'CBT'}</div>
                        </div>
                        {deadlineText && (
                          <div className="col-6 pt-1 border-top">
                            <div className="exam-meta-label">Last Date</div>
                            <div className="small fw-semibold" style={{ color: '#0f172a' }}>
                              {deadlineText}
                            </div>
                          </div>
                        )}
                        {resultDateText && (
                          <div className="col-6 pt-1 border-top">
                            <div className="exam-meta-label">Result</div>
                            <div className="small fw-semibold" style={{ color: '#0f172a' }}>
                              {resultDateText}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {exam.acceptingColleges && (
                      <div className="small mb-3" style={{ color: '#475569' }}>
                        <strong style={{ color: '#0f172a' }}>Accepting:</strong>{' '}
                        {exam.acceptingColleges}
                      </div>
                    )}

                    <div className="mt-auto pt-1">
                      <Link
                        href={`/exams/${slug}`}
                        className="btn btn-outline-primary exam-detail-cta w-100"
                      >
                        View Exam Details <i className="bi bi-arrow-right ms-1"></i>
                      </Link>
                    </div>
                  </article>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}