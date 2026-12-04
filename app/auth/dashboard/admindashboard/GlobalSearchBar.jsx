'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { ref, onValue } from 'firebase/database';
import { db } from '@/services/firebase';
import {
  getCachedColleges,
  getCachedLeads,
  subscribeColleges,
  subscribeLeads,
} from '@/services/collegesDb';
import { getCachedExams, subscribeExams } from '@/services/examsDb';

let globalUsersCache = [];

export default function GlobalSearchBar({
  onSelectTab,
  onSearchQuery,
  placeholder = 'Global DB search: colleges, exams, students, leads...',
}) {
  const [query, setQuery] = useState('');
  const [debouncedQ, setDebouncedQ] = useState('');
  const [open, setOpen] = useState(false);

  const [colleges, setColleges] = useState(getCachedColleges);
  const [exams, setExams] = useState(getCachedExams);
  const [leads, setLeads] = useState(getCachedLeads);
  const [users, setUsers] = useState(globalUsersCache);

  const wrapRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const unsubC = subscribeColleges(setColleges);
    const unsubE = subscribeExams(setExams);
    const unsubL = subscribeLeads(setLeads);

    let unsubU = () => {};
    if (db) {
      unsubU = onValue(ref(db, 'users'), (snap) => {
        const list = snap.exists()
          ? Object.entries(snap.val()).map(([uid, v]) => ({ uid, ...v }))
          : [];
        globalUsersCache = list;
        setUsers(list);
      });
    }

    return () => {
      unsubC();
      unsubE();
      unsubL();
      unsubU();
    };
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      const trimmed = query.trim();
      setDebouncedQ(trimmed);
      onSearchQuery?.(trimmed);
    }, 110);
    return () => clearTimeout(t);
  }, [query, onSearchQuery]);

  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target?.tagName;
      const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
      if ((e.key === '/' && !isTyping) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) {
        e.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const onDocClick = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const results = useMemo(() => {
    const q = debouncedQ.toLowerCase();
    if (!q) return { colleges: [], exams: [], leads: [], users: [], total: 0 };

    const matchColleges = colleges
      .filter((c) =>
        [c.name, c.location, c.city, c.stream, c.degree].some((v) =>
          String(v || '').toLowerCase().includes(q)
        )
      )
      .slice(0, 4);

    const matchExams = exams
      .filter((ex) =>
        [ex.title, ex.name, ex.stream, ex.status].some((v) =>
          String(v || '').toLowerCase().includes(q)
        )
      )
      .slice(0, 4);

    const matchLeads = leads
      .filter((l) =>
        [l.studentName, l.name, l.phone, l.email, l.course, l.collegeName, l.status].some((v) =>
          String(v || '').toLowerCase().includes(q)
        )
      )
      .slice(0, 4);

    const matchUsers = users
      .filter((u) =>
        [u.name, u.email, u.phone, u.role].some((v) =>
          String(v || '').toLowerCase().includes(q)
        )
      )
      .slice(0, 4);

    const total =
      matchColleges.length + matchExams.length + matchLeads.length + matchUsers.length;

    return {
      colleges: matchColleges,
      exams: matchExams,
      leads: matchLeads,
      users: matchUsers,
      total,
    };
  }, [debouncedQ, colleges, exams, leads, users]);

  const jumpTo = (targetTab) => {
    onSelectTab?.(targetTab);
    setOpen(false);
  };

  return (
    <div ref={wrapRef} className="position-relative w-100" style={{ maxWidth: 420 }}>
      <div className="d-flex align-items-center position-relative">
        <i
          className="bi bi-search position-absolute text-primary"
          style={{ left: 13, pointerEvents: 'none', fontSize: '0.85rem' }}
        />
        <input
          ref={inputRef}
          type="text"
          className="form-control form-control-sm rounded-pill ps-5 pe-5 py-2"
          style={{
            background: 'rgba(255, 255, 255, 0.88)',
            border: '1px solid rgba(255, 255, 255, 0.96)',
            boxShadow: '0 6px 18px rgba(15, 23, 42, 0.05)',
            fontSize: '0.84rem',
          }}
          placeholder={placeholder}
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
        />
        {query ? (
          <button
            type="button"
            className="btn btn-link text-muted position-absolute p-0"
            style={{ right: 12, lineHeight: 1 }}
            aria-label="Clear search"
            onClick={() => {
              setQuery('');
              setDebouncedQ('');
              onSearchQuery?.('');
            }}
          >
            <i className="bi bi-x-circle-fill small"></i>
          </button>
        ) : (
          <span
            className="badge bg-light text-secondary border position-absolute d-none d-md-inline"
            style={{ right: 11, fontSize: '0.66rem', fontWeight: 600 }}
          >
            Ctrl K
          </span>
        )}
      </div>

      {open && debouncedQ.length > 0 && (
        <div
          className="position-absolute start-0 end-0 mt-2 rounded-4 p-2"
          style={{
            zIndex: 1080,
            background: 'rgba(255, 255, 255, 0.96)',
            backdropFilter: 'blur(14px)',
            border: '1px solid rgba(255, 255, 255, 0.98)',
            boxShadow: '0 18px 40px rgba(15, 23, 42, 0.16)',
            maxHeight: 380,
            overflowY: 'auto',
          }}
        >
          {results.total === 0 ? (
            <div className="text-center py-3 small text-muted">
              No matching records in DB for &ldquo;{debouncedQ}&rdquo;
            </div>
          ) : (
            <div className="d-flex flex-column gap-2 small">
              {results.colleges.length > 0 && (
                <div>
                  <div className="px-2 py-1 fw-bold text-primary" style={{ fontSize: '0.7rem' }}>
                    COLLEGES ({results.colleges.length})
                  </div>
                  {results.colleges.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => jumpTo('colleges')}
                      className="w-100 text-start btn btn-sm btn-light border-0 rounded-3 d-flex justify-content-between align-items-center px-2 py-1.5"
                    >
                      <span className="fw-semibold text-truncate">{c.name}</span>
                      <span className="text-muted ms-2 text-truncate" style={{ fontSize: '0.72rem' }}>
                        {c.stream || c.location || 'College'}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {results.exams.length > 0 && (
                <div>
                  <div className="px-2 py-1 fw-bold text-success" style={{ fontSize: '0.7rem' }}>
                    ENTRANCE EXAMS ({results.exams.length})
                  </div>
                  {results.exams.map((ex) => (
                    <button
                      key={ex.id}
                      type="button"
                      onClick={() => jumpTo('exams')}
                      className="w-100 text-start btn btn-sm btn-light border-0 rounded-3 d-flex justify-content-between align-items-center px-2 py-1.5"
                    >
                      <span className="fw-semibold text-truncate">{ex.title || ex.name}</span>
                      <span className="badge bg-success-subtle text-success ms-2">
                        {ex.status || 'Active'}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {results.leads.length > 0 && (
                <div>
                  <div className="px-2 py-1 fw-bold text-danger" style={{ fontSize: '0.7rem' }}>
                    ENQUIRIES / LEADS ({results.leads.length})
                  </div>
                  {results.leads.map((l) => (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() => jumpTo('leads')}
                      className="w-100 text-start btn btn-sm btn-light border-0 rounded-3 d-flex justify-content-between align-items-center px-2 py-1.5"
                    >
                      <span className="fw-semibold text-truncate">{l.studentName || l.name}</span>
                      <span className="text-muted ms-2" style={{ fontSize: '0.72rem' }}>
                        {l.phone || l.status || 'Lead'}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {results.users.length > 0 && (
                <div>
                  <div className="px-2 py-1 fw-bold" style={{ fontSize: '0.7rem', color: '#7c3aed' }}>
                    STUDENTS ({results.users.length})
                  </div>
                  {results.users.map((u) => (
                    <button
                      key={u.uid || u.id}
                      type="button"
                      onClick={() => jumpTo('students')}
                      className="w-100 text-start btn btn-sm btn-light border-0 rounded-3 d-flex justify-content-between align-items-center px-2 py-1.5"
                    >
                      <span className="fw-semibold text-truncate">{u.name || u.email}</span>
                      <span className="text-muted ms-2" style={{ fontSize: '0.72rem' }}>
                        {u.role || 'student'}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}