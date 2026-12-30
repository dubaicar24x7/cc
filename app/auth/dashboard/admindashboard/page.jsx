'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { onAuthStateChanged } from 'firebase/auth';
import { ref, get, onValue } from 'firebase/database';
import { toast } from 'sonner';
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
import Createfreelancer from './Createfreelancer';
import AdminAdvisorChatSection from './AdminAdvisorChatSection';
import AdminProfileSection from './AdminProfileSection';
import AdminAdmissionStepsModal from './AdminAdmissionStepsModal';

import './AdminDashboard.css';

const ADMIN_EMAILS = ['admin@careercounselor.co.in', 'carreecaousel24x7@gmail.com'];
const EXPORT_NODES = ['colleges', 'exams', 'inquiries', 'leads', 'users'];
const FORMULA_PREFIX = /^[=+\-@\t\r]/;

const MENU = [
  { id: 'overview', label: 'Dashboard', short: 'Home', icon: 'bi-grid-1x2-fill' },
  { id: 'colleges', label: 'Universities / Colleges', short: 'Colleges', icon: 'bi-bank2' },
  { id: 'exams', label: 'Entrance Exams', short: 'Exams', icon: 'bi-journal-check' },
  { id: 'counseling', label: 'Counseling Requests', short: 'Counseling', icon: 'bi-calendar2-check-fill' },
  { id: 'admissions', label: 'Admission Finalize', short: 'Admissions', icon: 'bi-patch-check-fill' },
  { id: 'leads', label: 'Contact & Enquiries', short: 'Leads', icon: 'bi-chat-left-text-fill' },
  { id: 'freelancers', label: 'Counselors', short: 'Counselors', icon: 'bi-person-workspace' },
  { id: 'chats', label: 'Advisor Chats', short: 'Chats', icon: 'bi-whatsapp' },
  { id: 'students', label: 'Users List', short: 'Students', icon: 'bi-people-fill' },
  { id: 'courses', label: 'Courses & Fees', short: 'Courses', icon: 'bi-journal-bookmark-fill' },
  { id: 'followups', label: 'Follow-ups', short: 'Follow-up', icon: 'bi-telephone-outbound-fill' },
  { id: 'profile', label: 'Admin Profile', short: 'Profile', icon: 'bi-person-badge-fill' },
];

const MOBILE_DOCK = [MENU[0], MENU[1], MENU[3], MENU[6], MENU[10]];

function formatIsoTimestamp(value) {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) return '';
  const ms = num < 1e12 ? num * 1000 : num;
  const date = new Date(ms);
  return Number.isNaN(date.getTime()) ? '' : date.toISOString();
}

function escapeCsvCell(value, { neutralizeFormula = true } = {}) {
  let str = String(value ?? '');
  if (neutralizeFormula && FORMULA_PREFIX.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

function flattenForImport(obj, prefix = '', out = {}) {
  if (obj === null || obj === undefined) {
    if (prefix) out[prefix] = '';
    return out;
  }

  if (typeof obj !== 'object') {
    out[prefix || 'value'] = String(obj);
    return out;
  }

  if (Array.isArray(obj)) {
    out[prefix || 'items'] = JSON.stringify(obj);
    return out;
  }

  const keys = Object.keys(obj);
  if (!keys.length && prefix) {
    out[prefix] = '{}';
    return out;
  }

  for (const key of keys) {
    const nextKey = prefix ? `${prefix}.${key}` : key;
    flattenForImport(obj[key], nextKey, out);
  }
  return out;
}

function buildImportReadyCsv(snapshotData) {
  const rows = [];
  const headers = new Set(['node', 'id', 'createdAt_iso', 'updatedAt_iso', '_json']);

  for (const [node, records] of Object.entries(snapshotData)) {
    if (!records || typeof records !== 'object') continue;
    for (const [id, record] of Object.entries(records)) {
      const flat = flattenForImport(record);
      const row = {
        node: String(node),
        id: String(id),
        ...flat,
        createdAt_iso: record?.createdAt ? formatIsoTimestamp(record.createdAt) : '',
        updatedAt_iso: record?.updatedAt ? formatIsoTimestamp(record.updatedAt) : '',
        _json: JSON.stringify(record ?? {}),
      };
      Object.keys(row).forEach((k) => headers.add(k));
      rows.push(row);
    }
  }

  const cols = Array.from(headers);
  const lines = [cols.map((c) => escapeCsvCell(c, { neutralizeFormula: false })).join(',')];

  for (const row of rows) {
    lines.push(
      cols
        .map((col) =>
          escapeCsvCell(row[col], {
            // Keep _json raw so JSON.parse works directly on re-import
            neutralizeFormula: col !== '_json',
          })
        )
        .join(',')
    );
  }

  return lines.join('\n');
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [admin, setAdmin] = useState(null);
  const [tab, setTab] = useState('overview');
  const [menuOpen, setMenuOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [search, setSearch] = useState('');
  const [exportingCsv, setExportingCsv] = useState(false);
  const [activeAdmissionRecord, setActiveAdmissionRecord] = useState(null);

  const [colleges, setColleges] = useState(getCachedColleges);
  const [exams, setExams] = useState(getCachedExams);
  const [leads, setLeads] = useState(getCachedLeads);
  const [users, setUsers] = useState([]);

  const notify = (message) => {
    if (message) toast(message);
  };

  async function handleExportAllCsv() {
    if (!db || exportingCsv) return;
    setExportingCsv(true);

    try {
      const snapshotData = {};
      await Promise.all(
        EXPORT_NODES.map(async (node) => {
          const snap = await get(ref(db, node));
          snapshotData[node] = snap.exists() ? snap.val() : {};
        })
      );

      const csv = buildImportReadyCsv(snapshotData);
      const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const stamp = new Date().toISOString().slice(0, 10);

      const link = document.createElement('a');
      link.href = url;
      link.download = `careercounselor-import-ready-${stamp}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);

      toast.success('Import-ready CSV export ho gaya.');
    } catch (err) {
      toast.error(err?.message || 'CSV export failed.');
    } finally {
      setExportingCsv(false);
    }
  }

  useEffect(() => {
    if (!auth) {
      router.replace('/auth/login');
      return;
    }

    let unsubC = () => {};
    let unsubE = () => {};
    let unsubL = () => {};
    let unsubU = () => {};

    const unsubAuth = onAuthStateChanged(auth, async (u) => {
      if (!u) {
        router.replace('/auth/login');
        return;
      }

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

      if (role !== 'admin') {
        router.replace('/auth/dashboard/userdashboard');
        return;
      }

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
            [l.studentName, l.name, l.phone, l.notes, l.status, l.city, l.stream].some((v) =>
              (v || '').toLowerCase().includes(q)
            )
          )
        : leads,
    [leads, q]
  );

  const admissionCandidates = useMemo(() => {
    const leadRows = filteredLeads.map((l) => ({
      ...l,
      id: l.id,
      name: l.studentName || l.name || 'Student',
      dbPath: `inquiries/${l.id}`,
      _sourceLabel: 'Inquiry / Counseling',
    }));

    const studentRows = users
      .filter((u) => (u.role || '').toLowerCase() !== 'admin')
      .map((u) => ({
        ...u,
        id: u.uid || u.id,
        name: u.name || 'Student',
        dbPath: `users/${u.uid || u.id}`,
        _sourceLabel: 'Student Profile',
      }));

    return [...leadRows, ...studentRows];
  }, [filteredLeads, users]);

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
                <i className="bi bi-mortarboard-fill" />
              </span>
              <div className="lh-1 cc-brand-text text-truncate">
                <div className="fw-bold text-dark small text-truncate">CareerCounselor</div>
                <small className="fw-semibold text-primary">Admin Portal</small>
              </div>
            </div>

            <button
              type="button"
              className="cc-collapse-btn d-none d-lg-inline-flex"
              onClick={() => setCollapsed((prev) => !prev)}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              <i className={`bi ${collapsed ? 'bi-chevron-right' : 'bi-chevron-left'} small`} />
            </button>

            <button
              type="button"
              className="btn btn-sm btn-light border d-lg-none rounded-circle p-1"
              onClick={() => setMenuOpen(false)}
              aria-label="Close menu"
            >
              <i className="bi bi-x-lg" />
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
                <i className={`bi ${m.icon}`} />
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
              <i className="bi bi-box-arrow-up-right" />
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
              <i className="bi bi-box-arrow-right" />
              <span className="cc-btn-label ms-1">Logout</span>
            </button>
          </div>
        </div>
      </aside>

      <div className="cc-main">
        <header className="cc-topbar d-flex flex-wrap align-items-center justify-content-between gap-3">
          <div className="d-flex align-items-center gap-2 min-w-0">
            <button
              type="button"
              className="btn btn-light border d-lg-none rounded-3 flex-shrink-0"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
            >
              <i className="bi bi-list fs-5" />
            </button>

            <h1 className="h5 fw-bold mb-0 text-truncate">
              Welcome Back, {admin?.name?.split(' ')[0]}!
            </h1>
          </div>

          <div className="d-flex align-items-center gap-2 flex-grow-1 justify-content-end">
            <GlobalSearchBar onSelectTab={setTab} onSearchQuery={setSearch} />

            <button
              type="button"
              onClick={handleExportAllCsv}
              disabled={exportingCsv}
              className="btn btn-sm fw-bold rounded-pill px-3 py-2 flex-shrink-0"
              style={{
                backgroundColor: '#0b2545',
                color: '#ffffff',
                border: '1px solid #0b2545',
              }}
              title="Export import-ready CSV backup"
            >
              <i className={`bi ${exportingCsv ? 'bi-arrow-repeat' : 'bi-filetype-csv'} me-1`} />
              <span className="d-none d-sm-inline">
                {exportingCsv ? 'Exporting...' : 'Export All CSV'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setTab('profile')}
              className="cc-profile-chip flex-shrink-0 border-0 text-start"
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
                <span className="cc-avatar">{initials}</span>
              )}
              <div className="lh-1 d-none d-md-block pe-1">
                <div className="fw-semibold small text-dark">{admin?.name}</div>
                <small className="text-muted">Admin</small>
              </div>
            </button>
          </div>
        </header>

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

          {tab === 'colleges' && <CollegesSection colleges={filteredColleges} />}

          {tab === 'exams' && <ExamsSection exams={filteredExams} />}

          {tab === 'counseling' && (
            <AdminCounselingLeadsSection leads={filteredLeads} onNotify={notify} />
          )}

          {tab === 'admissions' && (
            <div className="cc-card p-3 p-md-4 rounded-4 bg-white border shadow-sm">
              <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
                <div>
                  <h2 className="h6 fw-bold mb-0 text-dark">
                    Admission Step Verification &amp; Finalization ({admissionCandidates.length})
                  </h2>
                  <small className="text-muted">
                    Check each admission step for a student and mark final admission
                  </small>
                </div>
              </div>

              {admissionCandidates.length === 0 ? (
                <div className="text-center py-4 text-muted small border rounded-3 bg-light">
                  No student or counseling records available.
                </div>
              ) : (
                <div className="d-flex flex-column gap-2">
                  {admissionCandidates.map((item) => {
                    const doneSteps = Array.isArray(item.admissionSteps)
                      ? item.admissionSteps.filter((s) => s.status === 'done').length
                      : 0;
                    const isFinal = Boolean(item.admissionCompleted || doneSteps === 4);

                    return (
                      <div
                        key={`${item.dbPath}-${item.id}`}
                        className="p-3 rounded-3 border bg-light d-flex flex-wrap align-items-center justify-content-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="fw-bold small text-dark">
                            {item.name} •{' '}
                            <span className="text-secondary fw-normal">{item._sourceLabel}</span>
                          </div>
                          <div className="small text-muted text-truncate">
                            {[item.email, item.phone, item.stream || item.interestArea, item.city]
                              .filter(Boolean)
                              .join(' • ') || '—'}
                          </div>
                        </div>

                        <div className="d-flex align-items-center gap-2">
                          <span
                            className={`badge rounded-pill ${
                              isFinal ? 'bg-success text-white' : 'bg-primary-subtle text-primary'
                            }`}
                          >
                            {isFinal ? '✓ Finalized' : `${doneSteps}/4 Steps Done`}
                          </span>
                          <button
                            type="button"
                            onClick={() => setActiveAdmissionRecord(item)}
                            className="btn btn-sm btn-primary rounded-pill px-3 fw-semibold"
                          >
                            Verify &amp; Finalize
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {tab === 'leads' && (
            <ContactLeadsSection leads={filteredLeads} onNotify={notify} />
          )}

          {tab === 'freelancers' && (
            <Createfreelancer leads={filteredLeads} users={users} />
          )}

          {tab === 'chats' && (
            <AdminAdvisorChatSection adminName={admin?.name || 'Admin Counselor'} />
          )}

          {tab === 'students' && <StudentsSection users={users} />}

          {tab === 'courses' && <CoursesSection colleges={filteredColleges} />}

          {tab === 'followups' && (
            <FollowupsSection leads={filteredLeads} onNotify={notify} />
          )}

          {tab === 'profile' && (
            <AdminProfileSection
              admin={admin}
              onUpdateAdmin={(updated) => setAdmin((prev) => ({ ...prev, ...updated }))}
              onNotify={notify}
            />
          )}
        </main>
      </div>

      <AdminAdmissionStepsModal
        record={activeAdmissionRecord}
        dbPath={activeAdmissionRecord?.dbPath}
        onClose={() => setActiveAdmissionRecord(null)}
        onSaved={(updatedRecord) => {
          if (activeAdmissionRecord?.dbPath?.startsWith('inquiries/')) {
            setLeads((prev) =>
              prev.map((l) => (l.id === updatedRecord.id ? { ...l, ...updatedRecord } : l))
            );
          } else if (activeAdmissionRecord?.dbPath?.startsWith('users/')) {
            setUsers((prev) =>
              prev.map((u) => ((u.uid || u.id) === updatedRecord.id ? { ...u, ...updatedRecord } : u))
            );
          }
        }}
      />

      <nav className="cc-mobile-dock" aria-label="Mobile navigation">
        {MOBILE_DOCK.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`cc-dock-btn ${tab === item.id ? 'active' : ''}`}
            onClick={() => setTab(item.id)}
          >
            <i className={`bi ${item.icon} fs-6`} />
            <span>{item.short}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}