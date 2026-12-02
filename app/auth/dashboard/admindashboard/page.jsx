'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { onAuthStateChanged } from 'firebase/auth';
import { ref, get, onValue } from 'firebase/database';
import { auth, db } from '@/services/firebase';
import { logoutUser } from '@/services/authService';
import {
  getCachedColleges,
  getCachedLeads,
  subscribeColleges,
  subscribeLeads,
} from '@/services/collegesDb';
import { getCachedExams, subscribeExams } from '@/services/examsDb';
import OverviewSection from './OverviewSection';
import CollegesSection from './CollegesSection';
import ContactLeadsSection from './ContactLeadsSection';
import ExamsSection from './ExamsSection';
import StudentsSection from './StudentsSection';
import CoursesSection from './CoursesSection';
import FollowupsSection from './FollowupsSection';
import './AdminDashboard.css';

const ADMIN_EMAILS = ['admin@careercounselor.co.in', 'carreecaousel24x7@gmail.com'];

const MENU = [
  { id: 'overview', label: 'Dashboard', icon: 'bi-grid-1x2-fill' },
  { id: 'colleges', label: 'Universities / Colleges', icon: 'bi-bank2' },
  { id: 'exams', label: 'Entrance Exams', icon: 'bi-journal-check' },
  { id: 'leads', label: 'Contact & Enquiries', icon: 'bi-chat-left-text-fill' },
  { id: 'students', label: 'Students', icon: 'bi-people-fill' },
  { id: 'courses', label: 'Courses & Fees', icon: 'bi-journal-bookmark-fill' },
  { id: 'followups', label: 'Follow-ups', icon: 'bi-telephone-outbound-fill' },
];

export default function AdminDashboardPage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [admin, setAdmin] = useState(null);
  const [tab, setTab] = useState('overview');
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [msg, setMsg] = useState('');

  const [colleges, setColleges] = useState(getCachedColleges);
  const [exams, setExams] = useState(getCachedExams);
  const [leads, setLeads] = useState(getCachedLeads);
  const [users, setUsers] = useState([]);

  useEffect(() => {
    if (!auth) return router.replace('/auth/login');
    let unsubC = () => {};
    let unsubE = () => {};
    let unsubL = () => {};
    let unsubU = () => {};

    const unsubAuth = onAuthStateChanged(auth, async (u) => {
      if (!u) return router.replace('/auth/login');
      const isWhitelisted = ADMIN_EMAILS.includes((u.email || '').toLowerCase());
      let role = isWhitelisted ? 'admin' : 'user';
      let name = u.displayName || 'Admin';

      if (db) {
        try {
          const snap = await get(ref(db, `users/${u.uid}`));
          if (snap.exists()) {
            const p = snap.val();
            role = isWhitelisted ? 'admin' : p.role || 'user';
            name = p.name || name;
          }
        } catch {}
      }

      if (role !== 'admin') return router.replace('/auth/dashboard/userdashboard');

      setAdmin({ name, email: u.email });
      setReady(true);

      unsubC();
      unsubE();
      unsubL();
      unsubU();

      unsubC = subscribeColleges(setColleges);
      unsubE = subscribeExams(setExams);
      unsubL = subscribeLeads(setLeads);
      if (db) {
        unsubU = onValue(ref(db, 'users'), (snap) => {
          setUsers(
            snap.exists()
              ? Object.entries(snap.val()).map(([uid, v]) => ({ uid, ...v }))
              : []
          );
        });
      }
    });

    return () => {
      unsubAuth();
      unsubC();
      unsubE();
      unsubL();
      unsubU();
    };
  }, [router]);

  const q = search.trim().toLowerCase();
  const filteredColleges = useMemo(
    () =>
      q
        ? colleges.filter((c) =>
            [c.name, c.location, c.stream].some((v) => (v || '').toLowerCase().includes(q))
          )
        : colleges,
    [colleges, q]
  );

  const filteredExams = useMemo(
    () =>
      q
        ? exams.filter((item) =>
            [item.title, item.stream, item.status].some((v) =>
              (v || '').toLowerCase().includes(q)
            )
          )
        : exams,
    [exams, q]
  );

  const filteredLeads = useMemo(
    () =>
      q
        ? leads.filter((l) =>
            [l.studentName, l.phone, l.notes, l.status].some((v) =>
              (v || '').toLowerCase().includes(q)
            )
          )
        : leads,
    [leads, q]
  );

  if (!ready) {
    return <div className="p-5 text-center text-muted">Loading admin...</div>;
  }

  const initials = (admin?.name || 'AD')
    .split(' ')
    .map((s) => s[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="cc-shell">
      <div className={`cc-backdrop ${menuOpen ? 'show' : ''}`} onClick={() => setMenuOpen(false)} />

      <aside className={`cc-sidebar ${menuOpen ? 'open' : ''}`}>
        <div>
          <div className="cc-brand d-flex align-items-center justify-content-between">
            <div className="d-flex align-items-center gap-2">
              <span className="cc-brand-icon"><i className="bi bi-mortarboard-fill"></i></span>
              <div className="lh-1">
                <div className="fw-bold text-white small">CareerCounselor</div>
                <small style={{ fontSize: '0.68rem', color: '#93c5fd' }}>Admin Portal</small>
              </div>
            </div>
            <button
              type="button"
              className="btn btn-sm text-white d-lg-none p-1"
              onClick={() => setMenuOpen(false)}
              aria-label="Close menu"
            >
              <i className="bi bi-x-lg"></i>
            </button>
          </div>

          <nav className="cc-nav">
            {MENU.map((m) => (
              <button
                key={m.id}
                type="button"
                className={`cc-nav-btn ${tab === m.id ? 'active' : ''}`}
                onClick={() => {
                  setTab(m.id);
                  setMenuOpen(false);
                }}
              >
                <i className={`bi ${m.icon}`}></i>
                <span>{m.label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="cc-sidebar-foot">
          <div className="mb-2">&ldquo;Empowering Students. Building Brighter Futures.&rdquo;</div>
          <Link href="/" className="btn btn-sm btn-outline-info w-100 mb-2">Main Site</Link>
          <button
            type="button"
            onClick={async () => {
              await logoutUser();
              router.push('/auth/login');
            }}
            className="btn btn-sm btn-outline-light w-100"
          >
            Logout
          </button>
        </div>
      </aside>

      <div className="cc-main">
        <header className="cc-topbar d-flex align-items-center justify-content-between gap-2">
          <div className="d-flex align-items-center gap-2 flex-grow-1">
            <button
              type="button"
              className="btn btn-light border d-lg-none"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
            >
              <i className="bi bi-list fs-5"></i>
            </button>
            <div className="position-relative w-100" style={{ maxWidth: '340px' }}>
              <i
                className="bi bi-search position-absolute text-muted"
                style={{ left: '11px', top: '50%', transform: 'translateY(-50%)', fontSize: '0.82rem' }}
              ></i>
              <input
                type="text"
                className="cc-search"
                placeholder="Search colleges, exams, contacts..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="d-flex align-items-center gap-2">
            <span className="cc-avatar">{initials}</span>
            <div className="lh-1 d-none d-sm-block">
              <div className="fw-semibold small">{admin?.name}</div>
              <small className="text-muted" style={{ fontSize: '0.7rem' }}>Administrator</small>
            </div>
          </div>
        </header>

        <main className="cc-body">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <div>
              <h1 className="h4 fw-bold mb-0">Welcome Back, {admin?.name?.split(' ')[0]}!</h1>
              <small className="text-muted">Realtime snapshot &amp; modular CRUD</small>
            </div>
            <Link href="/exams" className="btn btn-outline-primary btn-sm fw-semibold">
              Public Exams Page
            </Link>
          </div>

          {msg && (
            <div className="alert alert-success alert-dismissible small py-2 mb-3">
              {msg}
              <button type="button" className="btn-close btn-sm" onClick={() => setMsg('')} />
            </div>
          )}

          {tab === 'overview' && (
            <OverviewSection
              colleges={filteredColleges}
              leads={filteredLeads}
              users={users}
              onSelectTab={setTab}
              onGoCollegesPage={() => router.push('/colleges')}
            />
          )}

          {tab === 'colleges' && (
            <CollegesSection colleges={filteredColleges} onNotify={setMsg} />
          )}

          {tab === 'exams' && (
            <ExamsSection exams={filteredExams} onNotify={setMsg} />
          )}

          {tab === 'leads' && (
            <ContactLeadsSection leads={filteredLeads} onNotify={setMsg} />
          )}

          {tab === 'students' && <StudentsSection users={users} />}

          {tab === 'courses' && <CoursesSection colleges={filteredColleges} />}

          {tab === 'followups' && (
            <FollowupsSection leads={filteredLeads} onNotify={setMsg} />
          )}
        </main>
      </div>
    </div>
  );
}