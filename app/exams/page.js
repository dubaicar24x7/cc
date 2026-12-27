'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ref, onValue } from 'firebase/database';
import { db } from '@/services/firebase';
import './exam.css';

const CACHE_KEY = 'cc_exams_cache_v1';

const SOLID_CARD_THEMES = [
  { accent: '#0b2545', badgeBg: '#e2e8f0', metaBorder: '#94a3b8' },
  { accent: '#1d4ed8', badgeBg: '#dbeafe', metaBorder: '#93c5fd' },
  { accent: '#d97706', badgeBg: '#fef3c7', metaBorder: '#fcd34d' },
  { accent: '#15803d', badgeBg: '#dcfce7', metaBorder: '#86efac' },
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
    <section className="py-4 py-md-5 ex-page-section">
      <div className="container">
        <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4 pb-3 border-bottom">
          <div>
            <div className="small mb-1 text-secondary">
              <Link href="/" className="text-decoration-none fw-semibold ex-crumb">
                Home
              </Link>{' '}
              &gt; <span>Entrance Exams</span>
            </div>
            <h1 className="h2 fw-bold mb-1 ex-heading">Entrance Exams 2026</h1>
            <p className="small mb-0 text-secondary">
              Live entrance exam schedules, modes, and dates published from Admin Dashboard.
            </p>
          </div>

          <Link
            href="/colleges"
            className="btn btn-sm rounded-pill px-3 py-2 fw-bold ex-cta-amber"
          >
            <i className="bi bi-building me-1" />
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
                  active ? 'ex-tab--active' : 'ex-tab'
                }`}
              >
                {st}
              </button>
            );
          })}
        </div>

        {filteredExams.length === 0 ? (
          <div className="exam-solid-card p-5 text-center small text-secondary">
            No entrance exams published yet. Add exams from Admin Dashboard.
          </div>
        ) : (
          <div className="row g-4">
            {filteredExams.map((exam, idx) => {
              const slug = exam.slug || exam.id;
              const theme = SOLID_CARD_THEMES[idx % SOLID_CARD_THEMES.length];
              const examDateText = formatDateLabel(exam.examDate);
              const deadlineText = formatDateLabel(exam.applicationDeadline);
              const resultDateText = formatDateLabel(exam.resultDate);

              return (
                <div key={exam.id} className="col-md-6 col-lg-4">
                  <article
                    className="exam-solid-card h-100 d-flex flex-column p-4"
                    style={{
                      '--ex-accent': theme.accent,
                      '--ex-badge-bg': theme.badgeBg,
                      '--ex-meta-border': theme.metaBorder,
                    }}
                  >
                    <div className="d-flex justify-content-between align-items-center gap-2 mb-3">
                      <span className="exam-stream-badge">
                        {exam.stream || 'General'}
                      </span>
                      <span className="badge rounded-pill bg-success-subtle text-success border border-success-subtle px-2.5 py-1">
                        {exam.status || 'Open'}
                      </span>
                    </div>

                    <h2 className="h5 fw-bold mb-1 ex-heading">
                      {exam.title || exam.name}
                    </h2>

                    {exam.fullName && (
                      <div className="small fw-semibold mb-2 text-secondary">
                        {exam.fullName}
                      </div>
                    )}

                    <p className="small mb-3 text-secondary">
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
                          <div className="col-6 pt-2 border-top">
                            <div className="exam-meta-label">Last Date</div>
                            <div className="small fw-bold ex-heading">{deadlineText}</div>
                          </div>
                        )}
                        {resultDateText && (
                          <div className="col-6 pt-2 border-top">
                            <div className="exam-meta-label">Result</div>
                            <div className="small fw-bold ex-heading">{resultDateText}</div>
                          </div>
                        )}
                      </div>
                    </div>

                    {exam.acceptingColleges && (
                      <div className="small mb-3 text-secondary">
                        <strong className="ex-heading">Accepting:</strong>{' '}
                        {exam.acceptingColleges}
                      </div>
                    )}

                    <div className="mt-auto pt-2">
                      <Link
                        href={`/exams/${slug}`}
                        className="btn exam-detail-cta w-100"
                      >
                        View Exam Details <i className="bi bi-arrow-right ms-1" />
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