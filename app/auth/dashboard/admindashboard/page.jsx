'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { onAuthStateChanged } from 'firebase/auth';
import { ref, get, onValue } from 'firebase/database';
import { auth, db } from '@/services/firebase';
import { logoutUser } from '@/services/authService';
import { optimizeMediaUrl } from '@/services/cloudinaryUpload';
import {
  getCachedColleges,
  getCachedLeads,
  subscribeColleges,
  subscribeLeads,
} from '@/services/collegesDb';
import { getCachedExams, subscribeExams } from '@/services/examsDb';
import GlobalSearchBar from './GlobalSearchBar';
import OverviewSection from './OverviewSection';
import CollegesSection from './CollegesSection';
import ContactLeadsSection from './ContactLeadsSection';
import AdminCounselingLeadsSection from './AdminCounselingLeadsSection';
import ExamsSection from './ExamsSection';
import StudentsSection from './StudentsSection';
import CoursesSection from './CoursesSection';
import FollowupsSection from './FollowupsSection';
import AdminAdvisorChatSection from './AdminAdvisorChatSection';
import AdminProfileSection from './AdminProfileSection';

import './AdminDashboard.css';

const ADMIN_EMAILS = ['admin@careercounselor.co.in', 'carreecaousel24x7@gmail.com'];

const MENU = [
  { id: 'overview', label: 'Dashboard', short: 'Home', icon: 'bi-grid-1x2-fill' },
  { id: 'colleges', label: 'Universities / Colleges', short: 'Colleges', icon: 'bi-bank2' },
  { id: 'exams', label: 'Entrance Exams', short: 'Exams', icon: 'bi-journal-check' },
  { id: 'counseling', label: 'Counseling Requests', short: 'Counseling', icon: 'bi-calendar2-check-fill' },
  { id: 'leads', label: 'Contact & Enquiries', short: 'Leads', icon: 'bi-chat-left-text-fill' },
  { id: 'chats', label: 'Advisor Chats', short: 'Chats', icon: 'bi-whatsapp' },
  { id: 'students', label: 'Students', short: 'Students', icon: 'bi-people-fill' },
  { id: 'courses', label: 'Courses & Fees', short: 'Courses', icon: 'bi-journal-bookmark-fill' },
  { id: 'followups', label: 'Follow-ups', short: 'Follow-up', icon: 'bi-telephone-outbound-fill' },
  { id: 'profile', label: 'Admin Profile', short: 'Profile', icon: 'bi-person-badge-fill' },
];

const MOBILE_DOCK = [MENU[0], MENU[1], MENU[3], MENU[5], MENU[8]];

export default function AdminDashboardPage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [admin, setAdmin] = useState(null);
  const [tab, setTab] = useState('overview');
  const [menuOpen, setMenuOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [search, setSearch] = useState('');
  const [msg, setMsg] = useState('');

  const [colleges, setColleges] = useState(getCachedColleges);
  const [exams, setExams] = useState(getCachedExams);
  const [leads, setLeads] = useState(getCachedLeads);
  const [users, setUsers] = useState([]);

  useEffect(() => {
    if (!msg) return;
    const timer = setTimeout(() => setMsg(''), 3200);
    return () => clearTimeout(timer);
  }, [msg]);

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
      let profileData = {};

      if (db) {
        try {
          const snap = await get(ref(db, `users/${u.uid}`));
          if (snap.exists()) {
            const p = snap.val();
            profileData = p;
            role = isWhitelisted ? 'admin' : p.role || 'user';
            name = p.name || name;
          }
        } catch {}
      }

      if (role !== 'admin') return router.replace('/auth/dashboard/userdashboard');

      setAdmin({
        uid: u.uid,
        name,
        email: u.email,
        role,
        photoURL: profileData.photoURL || u.photoURL || '',
        ...profileData,
      });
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
            [l.studentName, l.phone, l.notes, l.status, l.city, l.stream].some((v) =>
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
    .filter(Boolean)
    .map((s) => s[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="cc-shell">
      <div className={`cc-backdrop ${menuOpen ? 'show' : ''}`} onClick={() => setMenuOpen(false)} />

      <aside className={`cc-sidebar ${menuOpen ? 'open' : ''} ${collapsed ? 'collapsed' : ''}`}>
        <div>
          <div className="cc-brand d-flex align-items-center justify-content-between gap-2">
            <div className="d-flex align-items-center gap-2 min-w-0">
              <span className="cc-brand-icon flex-shrink-0">
                <i className="bi bi-mortarboard-fill"></i>
              </span>
              <div className="lh-1 cc-brand-text text-truncate">
                <div className="fw-bold text-dark small text-truncate">CareerCounselor</div>
                <small className="fw-semibold" style={{ fontSize: '0.68rem', color: '#2563eb' }}>
                  Admin Portal
                </small>
              </div>
            </div>

            <button
              type="button"
              className="cc-collapse-btn d-none d-lg-inline-flex"
              onClick={() => setCollapsed((prev) => !prev)}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              <i
                className={`bi ${collapsed ? 'bi-chevron-right' : 'bi-chevron-left'}`}
                style={{ fontSize: '0.75rem' }}
              ></i>
            </button>

            <button
              type="button"
              className="btn btn-sm btn-light border d-lg-none rounded-circle p-1"
              style={{ width: 30, height: 30 }}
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
                title={collapsed ? m.label : undefined}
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
          <div className="cc-sidebar-quote">
            &ldquo;Empowering Students. Building Brighter Futures.&rdquo;
          </div>
          <div className="d-grid gap-2">
            <Link href="/" className="btn btn-sm cc-side-action" title="Main Site">
              <i className="bi bi-box-arrow-up-right"></i>
              <span className="cc-btn-label ms-1">Main Site</span>
            </Link>
            <button
              type="button"
              onClick={async () => {
                await logoutUser();
                router.push('/auth/login');
              }}
              className="btn btn-sm cc-side-logout"
              title="Logout"
            >
              <i className="bi bi-box-arrow-right"></i>
              <span className="cc-btn-label ms-1">Logout</span>
            </button>
          </div>
        </div>
      </aside>

      <div className="cc-main">
        <header className="cc-topbar d-flex flex-wrap align-items-center justify-content-between gap-3">
          <div className="d-flex align-items-center gap-2.5 min-w-0">
            <button
              type="button"
              className="btn btn-light border d-lg-none rounded-3 flex-shrink-0"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
            >
              <i className="bi bi-list fs-5"></i>
            </button>

            <h1 className="h5 fw-bold mb-0 text-truncate">
              Welcome Back, {admin?.name?.split(' ')[0]}!
            </h1>
          </div>

          <div className="d-flex align-items-center gap-2 flex-grow-1 justify-content-end">
            <GlobalSearchBar onSelectTab={setTab} onSearchQuery={setSearch} />

            <button
              type="button"
              onClick={() => setTab('profile')}
              className="cc-profile-chip flex-shrink-0 border-0 bg-transparent text-start"
              title="Open Admin Profile"
            >
              {admin?.photoURL ? (
                <img
                  src={optimizeMediaUrl(admin.photoURL, 80)}
                  alt={admin?.name || 'Admin'}
                  width={32}
                  height={32}
                  className="rounded-circle object-fit-cover flex-shrink-0 border border-white"
                />
              ) : (
                <span className="cc-avatar" style={{ width: 32, height: 32, fontSize: '0.75rem' }}>
                  {initials}
                </span>
              )}
              <div className="lh-1 d-none d-md-block pe-1">
                <div className="fw-semibold small text-dark">{admin?.name}</div>
                <small className="text-muted" style={{ fontSize: '0.68rem' }}>
                  Admin
                </small>
              </div>
            </button>
          </div>
        </header>

        {msg && (
          <div
            className="toast-container position-fixed top-0 end-0 p-3"
            style={{ zIndex: 1090 }}
          >
            <div
              className="toast show align-items-center text-bg-success border-0 shadow-lg rounded-3"
              role="status"
              aria-live="polite"
            >
              <div className="d-flex">
                <div className="toast-body small fw-semibold d-flex align-items-center gap-2">
                  <i className="bi bi-check-circle-fill"></i>
                  <span>{msg}</span>
                </div>
                <button
                  type="button"
                  className="btn-close btn-close-white me-2 m-auto"
                  aria-label="Close"
                  onClick={() => setMsg('')}
                />
              </div>
            </div>
          </div>
        )}

        <main className="cc-body d-flex flex-column gap-3">
          {tab === 'overview' && (
            <OverviewSection
              colleges={filteredColleges}
              exams={filteredExams}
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

          {tab === 'counseling' && (
            <AdminCounselingLeadsSection leads={filteredLeads} onNotify={setMsg} />
          )}

          {tab === 'leads' && (
            <ContactLeadsSection leads={filteredLeads} onNotify={setMsg} />
          )}

          {tab === 'chats' && (
            <AdminAdvisorChatSection adminName={admin?.name || 'Admin Counselor'} />
          )}

          {tab === 'students' && <StudentsSection users={users} />}

          {tab === 'courses' && <CoursesSection colleges={filteredColleges} />}

          {tab === 'followups' && (
            <FollowupsSection leads={filteredLeads} onNotify={setMsg} />
          )}

          {tab === 'profile' && (
            <AdminProfileSection
              admin={admin}
              onUpdateAdmin={(updated) =>
                setAdmin((prev) => ({ ...prev, ...updated }))
              }
              onNotify={setMsg}
            />
          )}
        </main>
      </div>

      <nav className="cc-mobile-dock" aria-label="Mobile navigation">
        {MOBILE_DOCK.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`cc-dock-btn ${tab === item.id ? 'active' : ''}`}
            onClick={() => setTab(item.id)}
          >
            <i className={`bi ${item.icon} fs-6`}></i>
            <span>{item.short}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}