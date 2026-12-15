'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { onAuthStateChanged } from 'firebase/auth';
import { ref, get, onValue, update } from 'firebase/database';
import { auth, db } from '@/services/firebase';
import { logoutUser } from '@/services/authService';
import {
  getCachedColleges,
  subscribeColleges,
  subscribeStudentApplications,
} from '@/services/collegesDb';
import { optimizeMediaUrl } from '@/services/cloudinaryUpload';
import StudentOverviewSection from './StudentOverviewSection';
import StudentApplicationsSection from './StudentApplicationsSection';
import StudentDocumentsSection from './StudentDocumentsSection';
import AdmissionStatusSection from './AdmissionStatusSection';
import StudentCounselingStatusSection from './StudentCounselingStatusSection';
import StudentProfileSection from './StudentProfileSection';
import StudentPaymentsSection from './StudentPaymentsSection';
import StudentAdvisorChatSection from './StudentAdvisorChatSection';
import StudentNotificationsSection from './StudentNotificationsSection';

import './UserDashboard.css';

const ADMIN_EMAILS = [
  'hridesh027@gmail.com',
  'admin@careercounselor.co.in',
  'carreecaousel24x7@gmail.com',
];

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: 'bi-house-door-fill', type: 'tab' },
  { id: 'universities', label: 'Find Universities', icon: 'bi-mortarboard-fill', type: 'link', href: '/colleges' },
  { id: 'applications', label: 'My Applications', icon: 'bi-file-earmark-text-fill', type: 'tab' },
  { id: 'documents', label: 'My Documents', icon: 'bi-folder-fill', type: 'tab' },
  { id: 'payments', label: 'Fee & Payments', icon: 'bi-credit-card-fill', type: 'tab' },
  { id: 'counselling', label: 'Counselling Booking', icon: 'bi-calendar2-check-fill', type: 'tab' },
  { id: 'chat', label: 'Chat with Advisor', icon: 'bi-chat-dots-fill', type: 'tab' },
  { id: 'notifications', label: 'Notifications', icon: 'bi-bell-fill', type: 'tab' },
  { id: 'status', label: 'Admission Status', icon: 'bi-shield-check', type: 'tab' },
  { id: 'profile', label: 'My Profile', icon: 'bi-person-fill', type: 'tab' },
];

function formatDate(ts) {
  if (!ts) return '';
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function UserDashboardPage() {
  const router = useRouter();
  const [userId, setUserId] = useState(null);
  const [profile, setProfile] = useState(null);
  const [colleges, setColleges] = useState(getCachedColleges);
  const [applications, setApplications] = useState([]);
  const [adminSteps, setAdminSteps] = useState(null);
  const [stream, setStream] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [tab, setTab] = useState('dashboard');
  const [collapsed, setCollapsed] = useState(false);
  const [alertsEnabled, setAlertsEnabled] = useState(false);
  const [savingAlerts, setSavingAlerts] = useState(false);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    import('bootstrap/dist/js/bootstrap.bundle.min.js').catch(() => {});
  }, []);

  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(''), 3000);
    return () => clearTimeout(t);
  }, [msg]);

  useEffect(() => {
    if (!auth) {
      router.replace('/auth/login');
      return;
    }

    let unsubColleges = () => {};
    let unsubApps = () => {};
    let unsubUser = () => {};

    const unsubAuth = onAuthStateChanged(auth, async (u) => {
      if (!u) {
        router.replace('/auth/login');
        return;
      }

      const isWhitelisted = ADMIN_EMAILS.includes((u.email || '').toLowerCase());
      let role = isWhitelisted ? 'admin' : 'user';
      let userData = null;

      if (db) {
        try {
          const snap = await get(ref(db, `users/${u.uid}`));
          if (snap.exists()) {
            userData = snap.val();
            role = isWhitelisted ? 'admin' : userData.role || 'user';
          }
        } catch {}
      }

      if (role === 'admin') {
        router.replace('/auth/dashboard/admindashboard');
        return;
      }

      const resolvedProfile = {
        uid: u.uid,
        name: userData?.name || u.displayName || u.email?.split('@')[0] || '',
        email: userData?.email || u.email || '',
        phone: userData?.phone || userData?.mobile || '',
        mobile: userData?.mobile || userData?.phone || '',
        about: userData?.about || '',
        experience: userData?.experience || '',
        bio: userData?.bio || '',
        photoURL: userData?.photoURL || u.photoURL || '',
        documents: userData?.documents || {},
        payments: Array.isArray(userData?.payments) ? userData.payments : [],
        advisorMessages: Array.isArray(userData?.advisorMessages) ? userData.advisorMessages : [],
        createdAt: userData?.createdAt || null,
        alertsEnabled: Boolean(userData?.alertsEnabled),
        documentsPercent: Number(userData?.documentsPercent) || 0,
        counsellingBooked: Boolean(userData?.counsellingBooked),
        counsellingLabel: userData?.counsellingLabel || '',
      };

      setUserId(u.uid);
      setProfile(resolvedProfile);
      setAlertsEnabled(resolvedProfile.alertsEnabled);
      if (Array.isArray(userData?.admissionSteps) && userData.admissionSteps.length > 0) {
        setAdminSteps(userData.admissionSteps);
      }
      setLoading(false);

      unsubColleges();
      unsubApps();
      unsubUser();

      unsubColleges = subscribeColleges(setColleges);
      unsubApps = subscribeStudentApplications(u.uid, resolvedProfile.email, setApplications);

      if (db) {
        unsubUser = onValue(ref(db, `users/${u.uid}`), (snap) => {
          if (!snap.exists()) return;
          const val = snap.val();
          setProfile((prev) => (prev ? { ...prev, ...val } : prev));
          if (Array.isArray(val.admissionSteps) && val.admissionSteps.length > 0) {
            setAdminSteps(val.admissionSteps);
          }
        });
      }
    });

    return () => {
      unsubAuth();
      unsubColleges();
      unsubApps();
      unsubUser();
    };
  }, [router]);

  const streams = useMemo(
    () => ['ALL', ...new Set(colleges.map((c) => c.stream).filter(Boolean))],
    [colleges]
  );

  const filteredColleges = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return colleges.filter((c) => {
      const matchesStream = stream === 'ALL' || c.stream === stream;
      if (!matchesStream) return false;
      if (!q) return true;
      return (
        (c.name || '').toLowerCase().includes(q) ||
        (c.location || '').toLowerCase().includes(q) ||
        (c.stream || '').toLowerCase().includes(q)
      );
    });
  }, [colleges, stream, searchQuery]);

  const recommendedColleges = useMemo(() => filteredColleges.slice(0, 3), [filteredColleges]);

  const progressSteps = useMemo(() => {
    if (Array.isArray(adminSteps) && adminSteps.length > 0) {
      return adminSteps;
    }

    const hasApplication = applications.length > 0;
    const isConfirmed = applications.some((a) =>
      /confirm|admitted|approved|final/i.test(String(a.status || ''))
    );

    return [
      {
        title: 'Registration Completed',
        date: formatDate(profile?.createdAt) || 'Completed',
        status: 'done',
      },
      {
        title: 'Application Submitted',
        date: hasApplication ? formatDate(applications[0]?.createdAt) : 'Pending',
        status: hasApplication ? 'done' : 'pending',
      },
      {
        title: 'Document Verification',
        date: hasApplication ? (isConfirmed ? 'Completed' : 'In Progress') : 'Pending',
        status: hasApplication ? (isConfirmed ? 'done' : 'active') : 'pending',
      },
      {
        title: 'Admission Confirmation',
        date: isConfirmed ? 'Confirmed' : '',
        status: isConfirmed ? 'done' : 'pending',
      },
    ];
  }, [adminSteps, applications, profile?.createdAt]);

  const upcomingActivities = useMemo(
    () =>
      applications.slice(0, 3).map((app, idx) => ({
        id: app.id || `app-${idx}`,
        title: app.collegeName || app.course || '',
        subtitle: app.course || app.stream || '',
        dueLabel: app.status || 'Submitted',
        dueClass: idx === 0 ? 'text-bg-primary' : 'bg-primary-subtle text-primary',
        icon: 'bi-file-earmark-check-fill',
      })),
    [applications]
  );

  async function handleToggleAlerts() {
    const next = !alertsEnabled;
    setAlertsEnabled(next);
    if (!db || !userId) return;
    setSavingAlerts(true);
    try {
      await update(ref(db, `users/${userId}`), {
        alertsEnabled: next,
        updatedAt: Date.now(),
      });
      setMsg(next ? 'Alerts enabled.' : 'Alerts disabled.');
    } catch (err) {
      setMsg(err.message || 'Update failed');
    } finally {
      setSavingAlerts(false);
    }
  }

  async function handleLogout() {
    await logoutUser();
    router.push('/auth/login');
  }

  if (loading || !profile) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light">
        <div className="spinner-border spinner-border-sm text-primary" role="status"></div>
      </div>
    );
  }

  const docsPercent = profile.documentsPercent ?? 0;
  const latestStatus = applications[0]?.status || 'Active';
  const isDashboardTab = tab === 'dashboard';
  const notifCount = alertsEnabled ? applications.length : 0;

  function renderNavContent({ compact = false, isOffcanvas = false } = {}) {
    return (
      <div className="d-flex flex-column justify-content-between h-100 p-2 p-sm-3 text-white">
        <div className="d-flex flex-column gap-2">
          {!isOffcanvas && (
            <div className={`d-flex align-items-center ${compact ? 'justify-content-center' : 'justify-content-between'} px-1`}>
              {!compact && <span className="small text-uppercase fw-semibold text-white-50">Menu</span>}
              <button
                type="button"
                onClick={() => setCollapsed((prev) => !prev)}
                className="btn btn-sm btn-outline-light border-opacity-25 rounded-3"
                aria-label={compact ? 'Expand sidebar' : 'Collapse sidebar'}
              >
                <i className={`bi ${compact ? 'bi-chevron-right' : 'bi-chevron-left'}`}></i>
              </button>
            </div>
          )}

          <nav className="nav flex-column gap-1" aria-label="Dashboard Navigation">
            {NAV_ITEMS.map((item) => {
              const active = item.type === 'tab' && tab === item.id;
              const cls = `nav-link d-flex align-items-center ${
                compact ? 'justify-content-center px-2' : 'justify-content-between gap-2 px-3'
              } py-2 rounded-3 small fw-medium ${
                active ? 'bg-primary text-white shadow-sm' : 'text-white-50'
              }`;

              if (item.type === 'link') {
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    data-bs-dismiss={isOffcanvas ? 'offcanvas' : undefined}
                    className={cls}
                  >
                    <span className="d-flex align-items-center gap-2 min-w-0">
                      <i className={`bi ${item.icon} fs-6 flex-shrink-0`}></i>
                      {!compact && <span className="text-truncate">{item.label}</span>}
                    </span>
                  </Link>
                );
              }

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  data-bs-dismiss={isOffcanvas ? 'offcanvas' : undefined}
                  className={`btn text-start border-0 ${cls}`}
                >
                  <span className="d-flex align-items-center gap-2 min-w-0">
                    <i className={`bi ${item.icon} fs-6 flex-shrink-0`}></i>
                    {!compact && <span className="text-truncate">{item.label}</span>}
                  </span>
                  {!compact && item.id === 'notifications' && notifCount > 0 && (
                    <span className="badge rounded-pill bg-danger">{notifCount}</span>
                  )}
                </button>
              );
            })}
          </nav>

          {!compact && (
            <div className="ud-help-box rounded-4 p-3 mt-1">
              <div className="fw-bold small mb-1">Need Help?</div>
              <div className="small text-white-50 mb-2">Our Experts are here!</div>
              <button
                type="button"
                onClick={() => setTab('chat')}
                data-bs-dismiss={isOffcanvas ? 'offcanvas' : undefined}
                className="btn btn-sm btn-primary rounded-3 px-3 fw-semibold"
              >
                Chat Now →
              </button>
            </div>
          )}
        </div>

        <div className="pt-3 mt-3 border-top border-white border-opacity-10 text-center">
          {!compact && (
            <p className="fst-italic small text-white-50 mb-1">
              Invest in yourself for your better tomorrow.
            </p>
          )}
          <div className="small text-white-50 text-truncate">
            {compact ? <i className="bi bi-envelope"></i> : profile.email}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="d-flex flex-column min-vh-100 bg-light">
      <header className="bg-white border-bottom sticky-top z-3 shadow-2xs">
        <div className="container-fluid px-2 px-sm-3 px-lg-4 py-2">
          <div className="d-flex align-items-center justify-content-between gap-2 gap-md-3">
            <div className="d-flex align-items-center gap-2 flex-shrink-0">
              <button
                type="button"
                data-bs-toggle="offcanvas"
                data-bs-target="#studentSidebarOffcanvas"
                aria-controls="studentSidebarOffcanvas"
                className="btn btn-sm btn-outline-secondary d-lg-none"
                aria-label="Open navigation menu"
              >
                <i className="bi bi-list fs-5"></i>
              </button>

              <Link href="/" className="text-decoration-none d-flex align-items-center gap-2">
                <span
                  className="rounded-3 bg-primary text-white d-inline-flex align-items-center justify-content-center shadow-sm"
                  style={{ width: 36, height: 36 }}
                >
                  <i className="bi bi-mortarboard-fill"></i>
                </span>
                <div className="lh-1">
                  <div className="fw-bold text-primary fs-6">
                    Career<span className="text-warning">Counselor</span>
                  </div>
                  <div className="text-muted d-none d-sm-block" style={{ fontSize: '0.68rem' }}>
                    Guiding You to a Brighter Future
                  </div>
                </div>
              </Link>
            </div>

            <div className="flex-grow-1 d-none d-md-block" style={{ maxWidth: 480 }}>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="form-control form-control-sm bg-light rounded-pill px-3 py-2 shadow-2xs"
                placeholder="Search Universities, Courses..."
                aria-label="Search Universities, Courses"
              />
            </div>

            <div className="d-flex align-items-center gap-2 flex-shrink-0">
              <button
                type="button"
                onClick={() => setTab('notifications')}
                className="btn btn-light border rounded-circle position-relative d-inline-flex align-items-center justify-content-center shadow-2xs"
                style={{ width: 34, height: 34 }}
                aria-label="Notifications"
              >
                <i className="bi bi-bell"></i>
                {notifCount > 0 && (
                  <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                    {notifCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setTab('profile')}
                className="btn btn-light border rounded-pill d-inline-flex align-items-center gap-2 px-2 py-1 shadow-2xs"
              >
                {profile.photoURL && (
                  <img
                    src={optimizeMediaUrl(profile.photoURL, 80)}
                    alt={profile.name}
                    width={28}
                    height={28}
                    className="rounded-circle object-fit-cover"
                  />
                )}
                <span className="small fw-semibold d-none d-sm-inline">{profile.name}</span>
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="btn btn-sm btn-outline-danger rounded-pill px-3 fw-semibold"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <div
        className="offcanvas offcanvas-start ud-sidebar text-white d-lg-none"
        tabIndex="-1"
        id="studentSidebarOffcanvas"
        aria-labelledby="studentSidebarOffcanvasLabel"
        style={{ width: 255 }}
      >
        <div className="offcanvas-header border-bottom border-white border-opacity-10 py-2 px-3">
          <span className="offcanvas-title fw-bold small" id="studentSidebarOffcanvasLabel">
            CareerCounselor
          </span>
          <button
            type="button"
            className="btn-close btn-close-white"
            data-bs-dismiss="offcanvas"
            aria-label="Close"
          ></button>
        </div>
        <div className="offcanvas-body p-0">
          {renderNavContent({ compact: false, isOffcanvas: true })}
        </div>
      </div>

      <div className="d-flex flex-grow-1">
        <aside
          className="ud-sidebar d-none d-lg-block flex-shrink-0"
          style={{ width: collapsed ? 76 : 245 }}
        >
          {renderNavContent({ compact: collapsed, isOffcanvas: false })}
        </aside>

        <main
          className={`flex-grow-1 ${
            tab === 'chat' ? 'p-1 p-sm-3 p-lg-4' : 'p-2 p-sm-3 p-lg-4'
          }`}
        >
          {msg && <div className="alert alert-info py-2 px-3 small rounded-3 mb-3 shadow-sm">{msg}</div>}

          {isDashboardTab ? (
            <StudentOverviewSection
              profile={profile}
              collegesCount={filteredColleges.length}
              applications={applications}
              applicationsCount={applications.length}
              docsPercent={docsPercent}
              latestStatus={latestStatus}
              recommendedColleges={recommendedColleges}
              progressSteps={progressSteps}
              upcomingActivities={upcomingActivities}
              alertsEnabled={alertsEnabled}
              savingAlerts={savingAlerts}
              onToggleAlerts={handleToggleAlerts}
              onSelectTab={setTab}
            />
          ) : tab === 'chat' ? (
            <StudentAdvisorChatSection
              userId={userId}
              profile={profile}
              onUpdateMessages={(nextMsgs) =>
                setProfile((prev) => ({ ...prev, advisorMessages: nextMsgs }))
              }
              onNotify={setMsg}
            />
          ) : tab === 'status' ? (
            <AdmissionStatusSection
              progressSteps={progressSteps}
              upcomingActivities={upcomingActivities}
              onOpenApplications={() => setTab('applications')}
            />
          ) : (
            <div className="row g-3">
              <div
                className={
                  tab === 'counselling' ||
                  tab === 'notifications' ||
                  tab === 'payments' ||
                  tab === 'documents' ||
                  tab === 'applications' ||
                  tab === 'help' ||
                  tab === 'profile'
                    ? 'col-12'
                    : 'col-12 col-xl-8'
                }
              >
                {tab === 'applications' && (
                  <StudentApplicationsSection
                    applications={applications}
                    colleges={filteredColleges}
                    streams={streams}
                    stream={stream}
                    onStreamChange={setStream}
                  />
                )}

                {tab === 'documents' && (
                  <StudentDocumentsSection
                    userId={userId}
                    initialDocs={profile.documents}
                    onUpdateDocs={(nextDocs, nextPercent) =>
                      setProfile((prev) => ({
                        ...prev,
                        documents: nextDocs,
                        documentsPercent: nextPercent,
                      }))
                    }
                    onNotify={setMsg}
                  />
                )}

                {tab === 'payments' && (
                  <StudentPaymentsSection
                    userId={userId}
                    payments={profile.payments}
                    onUpdatePayments={(nextPayments) =>
                      setProfile((prev) => ({ ...prev, payments: nextPayments }))
                    }
                    onNotify={setMsg}
                  />
                )}

                {tab === 'counselling' && (
                  <StudentCounselingStatusSection
                    items={applications}
                    onSubmitted={() => setMsg('Counseling request booked!')}
                  />
                )}

                {tab === 'notifications' && (
                  <StudentNotificationsSection
                    applications={applications}
                    alertsEnabled={alertsEnabled}
                    savingAlerts={savingAlerts}
                    onToggleAlerts={handleToggleAlerts}
                  />
                )}

                {tab === 'profile' && (
                  <StudentProfileSection
                    student={profile}
                    onUpdateStudent={(updated) => setProfile((prev) => ({ ...prev, ...updated }))}
                    onNotify={setMsg}
                  />
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}