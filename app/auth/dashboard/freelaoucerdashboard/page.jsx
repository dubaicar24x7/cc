'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { onAuthStateChanged } from 'firebase/auth';
import { ref, onValue } from 'firebase/database';
import { auth, db } from '@/services/firebase';
import { logoutUser } from '@/services/authService';
import { subscribeLeads } from '@/services/collegesDb';
import { subscribeFreelancerChatThreads } from '@/services/advisorChatDb';
import CounselingRequestsSection from './CounselingRequestsSection';
import FreelancerChatSection from './FreelancerChatSection';
import './FreelancerDashboard.css';

const SIDEBAR_TABS = [
  { id: 'overview', label: 'Dashboard', short: 'Home', icon: 'bi-grid-1x2-fill' },
  { id: 'requests', label: 'New Requests', short: 'Requests', icon: 'bi-inbox-fill' },
  { id: 'followups', label: 'Follow-ups', short: 'Follow-up', icon: 'bi-telephone-outbound-fill' },
  { id: 'confirmed', label: 'Confirmed', short: 'Confirmed', icon: 'bi-patch-check-fill' },
  { id: 'chats', label: 'Student Chats', short: 'Chats', icon: 'bi-chat-dots-fill' },
  { id: 'profile', label: 'My Profile', short: 'Profile', icon: 'bi-person-badge-fill' },
];

export default function FreelancerDashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState('overview');
  const [menuOpen, setMenuOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [leads, setLeads] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [users, setUsers] = useState([]);
  const [chatThreads, setChatThreads] = useState([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!auth) {
      router.replace('/auth/login');
      return;
    }
    return onAuthStateChanged(auth, (u) => {
      if (!u) {
        router.replace('/auth/login');
        return;
      }
      setUser(u);
      setReady(true);
    });
  }, [router]);

  useEffect(() => {
    if (!user?.email) return;

    const unsubLeads = subscribeLeads(setLeads);
    let unsubInquiries = () => {};
    let unsubUsers = () => {};

    if (db) {
      unsubInquiries = onValue(ref(db, 'inquiries'), (snap) => {
        setInquiries(
          snap.exists()
            ? Object.entries(snap.val()).map(([id, v]) => ({ id, ...(v || {}) }))
            : []
        );
      });

      unsubUsers = onValue(ref(db, 'users'), (snap) => {
        setUsers(
          snap.exists()
            ? Object.entries(snap.val()).map(([uid, v]) => ({ uid, ...(v || {}) }))
            : []
        );
      });
    }

    return () => {
      unsubLeads();
      unsubInquiries();
      unsubUsers();
    };
  }, [user]);

  const myEmail = String(user?.email || '').trim().toLowerCase();

  const assignedStudents = useMemo(() => {
    if (!myEmail) return [];

    const inquiryById = new Map((inquiries || []).map((inq) => [inq.id, inq]));
    const seenIds = new Set();

    const fromInquiries = (inquiries || [])
      .filter((inq) => String(inq.assignedTo || '').trim().toLowerCase() === myEmail)
      .map((inq) => {
        seenIds.add(inq.id);
        return {
          ...inq,
          key: `inquiries/${inq.id}`,
          dbPath: `inquiries/${inq.id}`,
          name: inq.studentName || inq.name || 'Student',
          sourceLabel: 'Counseling Request',
        };
      });

    const fromLeads = (leads || [])
      .filter((l) => String(l.assignedTo || '').trim().toLowerCase() === myEmail)
      .map((l) => {
        const linkedInquiry = inquiryById.get(l.id) || {};
        const dbPath = seenIds.has(l.id) ? `inquiries/${l.id}` : `leads/${l.id}`;
        return {
          ...linkedInquiry,
          ...l,
          key: `req/${l.id}`,
          dbPath,
          name: l.studentName || l.name || linkedInquiry.name || 'Student',
          sourceLabel: 'Inquiry / Lead',
        };
      });

    const fromUsers = (users || [])
      .filter((u) => String(u.assignedTo || '').trim().toLowerCase() === myEmail)
      .map((u) => ({
        ...u,
        key: `users/${u.uid || u.id}`,
        dbPath: `users/${u.uid || u.id}`,
        name: u.name || 'Student',
        sourceLabel: 'Student Profile',
      }));

    // Deduplicate same request across inquiries / leads / users
    const combined = [...fromInquiries, ...fromLeads, ...fromUsers];
    const deduped = [];
    const seenKeys = new Set();

    for (const row of combined) {
      const cleanPhone = String(row.phone || '').replace(/\D/g, '');
      const cleanEmail = String(row.email || '').trim().toLowerCase();
      const cleanName = String(row.name || '').trim().toLowerCase();
      const dedupKey = row.id
        ? `id:${row.id}`
        : `fallback:${cleanEmail}:${cleanPhone}:${cleanName}`;

      if (seenKeys.has(dedupKey)) continue;
      seenKeys.add(dedupKey);
      deduped.push(row);
    }

    const q = search.trim().toLowerCase();
    if (!q) return deduped;

    return deduped.filter((item) =>
      [
        item.name,
        item.phone,
        item.email,
        item.city,
        item.qualification,
        item.stream,
        item.interestArea,
        item.targetCourse,
        item.examScore,
        item.mode,
        item.notes,
        item.status,
        item.confirmedCollege,
        item.counselorRemark,
      ].some((v) => String(v || '').toLowerCase().includes(q))
    );
  }, [leads, inquiries, users, myEmail, search]);

  const assignedStudentIds = useMemo(
    () =>
      assignedStudents
        .map((s) => s.uid || s.userId || '')
        .filter(Boolean),
    [assignedStudents]
  );

  // Live unread chat badge sync for assigned students
  useEffect(() => {
    if (!myEmail) return;
    return subscribeFreelancerChatThreads(myEmail, setChatThreads, assignedStudentIds);
  }, [myEmail, assignedStudentIds]);

  const unreadChatCount = useMemo(
    () => chatThreads.reduce((sum, t) => sum + (Number(t.unreadByFreelancer) || 0), 0),
    [chatThreads]
  );

  const confirmedStudents = useMemo(
    () =>
      assignedStudents.filter(
        (item) =>
          Boolean(item.admissionCompleted) ||
          /admission done|confirm|admit|enrolled/i.test(String(item.status || ''))
      ),
    [assignedStudents]
  );

  const followupStudents = useMemo(
    () =>
      assignedStudents.filter(
        (item) =>
          !item.admissionCompleted &&
          /follow|no answer|interested|call/i.test(String(item.status || ''))
      ),
    [assignedStudents]
  );

  const newRequests = useMemo(
    () =>
      assignedStudents.filter(
        (item) =>
          !item.admissionCompleted &&
          !/admission done|confirm|admit|enrolled/i.test(String(item.status || ''))
      ),
    [assignedStudents]
  );

  async function handleLogout() {
    await logoutUser();
    router.push('/auth/login');
  }

  if (!ready) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100 text-muted">
        <div className="spinner-border spinner-border-sm text-primary me-2" role="status" />
        Loading freelancer dashboard...
      </div>
    );
  }

  const displayName = user?.displayName || user?.email?.split('@')[0] || 'Counselor';
  const initials = displayName
    .split(/[\s@._-]/)
    .filter(Boolean)
    .map((s) => s[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const listToRender =
    tab === 'confirmed'
      ? confirmedStudents
      : tab === 'followups'
      ? followupStudents
      : newRequests;

  const kpiCards = [
    {
      label: 'Total Assigned',
      value: assignedStudents.length,
      icon: 'bi-people-fill',
      grad: 'linear-gradient(135deg, #2563eb 0%, #3b82f6 100%)',
      action: () => setTab('requests'),
    },
    {
      label: 'New Requests',
      value: newRequests.length,
      icon: 'bi-inbox-fill',
      grad: 'linear-gradient(135deg, #06b6d4 0%, #0284c7 100%)',
      action: () => setTab('requests'),
    },
    {
      label: 'Follow-ups',
      value: followupStudents.length,
      icon: 'bi-telephone-outbound-fill',
      grad: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
      action: () => setTab('followups'),
    },
    {
      label: 'Confirmed Admissions',
      value: confirmedStudents.length,
      icon: 'bi-patch-check-fill',
      grad: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
      action: () => setTab('confirmed'),
    },
  ];

  const getBadgeCount = (id) => {
    if (id === 'requests') return newRequests.length;
    if (id === 'followups') return followupStudents.length;
    if (id === 'confirmed') return confirmedStudents.length;
    if (id === 'chats') return unreadChatCount;
    return null;
  };

  const progressPct = assignedStudents.length
    ? Math.round((confirmedStudents.length / assignedStudents.length) * 100)
    : 0;

  return (
    <div className="fc-shell">
      <div
        className={`fc-backdrop ${menuOpen ? 'show' : ''}`}
        onClick={() => setMenuOpen(false)}
      />

      {/* Sidebar */}
      <aside className={`fc-sidebar ${menuOpen ? 'open' : ''} ${collapsed ? 'collapsed' : ''}`}>
        <div>
          <div className="d-flex align-items-center justify-content-between gap-2 mb-4 px-1">
            <div className="d-flex align-items-center gap-2 min-w-0">
              <span className="fc-brand-icon flex-shrink-0">
                <i className="bi bi-mortarboard-fill" />
              </span>
              <div className="lh-1 fc-brand-text text-truncate">
                <div className="fw-bold text-white small text-truncate">CareerCounselor</div>
                <small className="fw-semibold" style={{ color: '#60a5fa' }}>
                  Freelancer Portal
                </small>
              </div>
            </div>

            <button
              type="button"
              className="fc-collapse-btn d-none d-lg-inline-flex"
              onClick={() => setCollapsed((p) => !p)}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              <i className={`bi ${collapsed ? 'bi-chevron-right' : 'bi-chevron-left'} small`} />
            </button>

            <button
              type="button"
              className="btn btn-sm btn-outline-light d-lg-none rounded-circle p-1"
              onClick={() => setMenuOpen(false)}
              aria-label="Close sidebar"
            >
              <i className="bi bi-x-lg" />
            </button>
          </div>

          <div className="fc-menu-heading">Menu</div>

          <nav className="fc-nav">
            {SIDEBAR_TABS.map((item) => {
              const active = tab === item.id;
              const count = getBadgeCount(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  title={collapsed ? item.label : undefined}
                  onClick={() => {
                    setTab(item.id);
                    setMenuOpen(false);
                  }}
                  className={`fc-nav-btn ${active ? 'active' : ''}`}
                >
                  <span className="d-flex align-items-center gap-2">
                    <i className={`bi ${item.icon}`} />
                    <span className="fc-nav-label">{item.label}</span>
                  </span>
                  {count !== null && (
                    <span
                      className={`badge rounded-pill fc-nav-badge ${
                        active ? 'bg-warning text-dark' : 'bg-white bg-opacity-10 text-white'
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="pt-3 border-top border-light border-opacity-10">
          <div className="fc-side-quote">
            <i className="bi bi-stars text-warning me-1" />
            Call leads, log responses, and confirm admissions live with Admin.
          </div>
          <div className="d-grid gap-2">
            <Link href="/" className="btn btn-sm btn-outline-light rounded-3">
              <i className="bi bi-box-arrow-up-right" />
              <span className="fc-btn-label ms-1">Main Site</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="btn btn-sm btn-danger rounded-3"
            >
              <i className="bi bi-box-arrow-right" />
              <span className="fc-btn-label ms-1">Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="fc-main">
        {/* Topbar */}
        <header className="fc-topbar d-flex flex-wrap align-items-center justify-content-between gap-2">
          <div className="d-flex align-items-center gap-2 min-w-0">
            <button
              type="button"
              className="btn btn-light border d-lg-none rounded-3 flex-shrink-0"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
            >
              <i className="bi bi-list fs-5" />
            </button>
            <div className="min-w-0">
              <h1 className="h6 fw-bold mb-0 text-truncate" style={{ color: '#0b2545' }}>
                {SIDEBAR_TABS.find((t) => t.id === tab)?.label || 'Dashboard'}
              </h1>
              <small className="text-muted text-truncate d-block">{user?.email}</small>
            </div>
          </div>

          <div className="d-flex align-items-center gap-2">
            <div className="position-relative d-none d-sm-block">
              <i className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-3 text-muted small" />
              <input
                type="search"
                className="form-control form-control-sm rounded-pill ps-5 pe-3"
                style={{ width: 240 }}
                placeholder="Search student, phone..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <button
              type="button"
              onClick={() => setTab('profile')}
              className="btn btn-light border rounded-pill d-flex align-items-center gap-2 py-1 px-2"
            >
              <span className="fc-avatar" style={{ width: 30, height: 30 }}>
                {initials}
              </span>
              <span className="small fw-semibold text-dark d-none d-md-inline pe-1">
                {displayName}
              </span>
            </button>
          </div>
        </header>

        <main className="fc-body d-flex flex-column gap-4">
          {/* Mobile Search */}
          <div className="d-sm-none">
            <input
              type="search"
              className="form-control form-control-sm rounded-pill px-3"
              placeholder="Search student, phone, email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Welcome Banner */}
          <div className="fc-banner d-flex flex-wrap justify-content-between align-items-center gap-3">
            <div>
              <span className="badge rounded-pill bg-white bg-opacity-25 text-white mb-2">
                Live Admin Sync Active
              </span>
              <h2 className="h4 fw-bold mb-1">Welcome back, {displayName}!</h2>
              <p className="small mb-0 opacity-75">
                You have <strong>{newRequests.length}</strong> active request(s) and{' '}
                <strong>{confirmedStudents.length}</strong> confirmed admission(s).
              </p>
            </div>
            <div className="d-flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setTab('requests')}
                className="btn btn-warning btn-sm fw-bold rounded-pill px-3"
              >
                New Requests ({newRequests.length})
              </button>
              <button
                type="button"
                onClick={() => setTab('chats')}
                className="btn btn-outline-light btn-sm fw-bold rounded-pill px-3"
              >
                Chats ({chatThreads.length})
              </button>
              <button
                type="button"
                onClick={() => setTab('confirmed')}
                className="btn btn-light btn-sm fw-bold rounded-pill px-3"
              >
                Confirmed ({confirmedStudents.length})
              </button>
            </div>
          </div>

          {/* KPI Cards */}
          <div className="row g-3">
            {kpiCards.map((card) => (
              <div key={card.label} className="col-6 col-xl-3">
                <button
                  type="button"
                  onClick={card.action}
                  className="fc-kpi-card w-100 text-start d-flex justify-content-between align-items-center"
                  style={{ background: card.grad }}
                >
                  <div>
                    <div className="small opacity-75 fw-semibold">{card.label}</div>
                    <div className="h2 fw-bold mb-0">{card.value}</div>
                  </div>
                  <span
                    className="rounded-3 d-inline-flex align-items-center justify-content-center bg-white bg-opacity-25 flex-shrink-0"
                    style={{ width: 44, height: 44 }}
                  >
                    <i className={`bi ${card.icon} fs-5 text-white`} />
                  </span>
                </button>
              </div>
            ))}
          </div>

          {/* Conversion Progress Strip (Overview only) */}
          {tab === 'overview' && (
            <div className="bg-white border rounded-4 p-3 p-md-4 shadow-sm">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <div>
                  <h3 className="h6 fw-bold mb-0" style={{ color: '#0b2545' }}>
                    Admission Conversion Progress
                  </h3>
                  <small className="text-muted">
                    {confirmedStudents.length} of {assignedStudents.length} assigned students confirmed
                  </small>
                </div>
                <span className="badge rounded-pill text-bg-success px-3 py-2">
                  {progressPct}%
                </span>
              </div>
              <div className="progress rounded-pill" style={{ height: 10 }}>
                <div
                  className="progress-bar bg-success rounded-pill"
                  role="progressbar"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          )}

          {/* Profile Tab vs Chats vs Counseling Requests */}
          {tab === 'profile' ? (
            <div className="bg-white border rounded-4 p-4 shadow-sm" style={{ maxWidth: 620 }}>
              <div className="d-flex align-items-center gap-3 mb-4">
                <span className="fc-avatar" style={{ width: 64, height: 64, fontSize: '1.35rem' }}>
                  {initials}
                </span>
                <div>
                  <h3 className="h5 fw-bold mb-0" style={{ color: '#0b2545' }}>
                    {displayName}
                  </h3>
                  <div className="text-muted small">{user?.email}</div>
                  <span className="badge rounded-pill bg-primary-subtle text-primary mt-1">
                    Verified Freelancer / Counselor
                  </span>
                </div>
              </div>

              <div className="row g-3 small">
                <div className="col-6">
                  <div className="p-3 rounded-3 bg-light border">
                    <div className="text-muted">Total Assigned</div>
                    <div className="h5 fw-bold mb-0 text-dark">{assignedStudents.length}</div>
                  </div>
                </div>
                <div className="col-6">
                  <div className="p-3 rounded-3 bg-light border">
                    <div className="text-muted">Confirmed Admissions</div>
                    <div className="h5 fw-bold mb-0 text-success">{confirmedStudents.length}</div>
                  </div>
                </div>
              </div>
            </div>
          ) : tab === 'chats' ? (
            <FreelancerChatSection
              userEmail={user?.email || ''}
              userName={user?.displayName || displayName}
              assignedStudents={assignedStudents}
            />
          ) : (
            <CounselingRequestsSection
              items={listToRender}
              userEmail={user?.email || ''}
              userName={user?.displayName || displayName}
              mode={
                tab === 'confirmed'
                  ? 'confirmed'
                  : tab === 'followups'
                  ? 'followups'
                  : 'requests'
              }
              onConfirmedTab={() => setTab('confirmed')}
            />
          )}
        </main>
      </div>

      {/* Mobile Bottom Dock */}
      <nav className="fc-mobile-dock" aria-label="Mobile navigation">
        {SIDEBAR_TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`fc-dock-btn ${tab === item.id ? 'active' : ''}`}
          >
            <i className={`bi ${item.icon} fs-6`} />
            <span>{item.short}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}