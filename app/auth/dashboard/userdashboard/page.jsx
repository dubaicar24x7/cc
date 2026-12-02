'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { onAuthStateChanged } from 'firebase/auth';
import { ref, get } from 'firebase/database';
import { auth, db } from '@/services/firebase';
import { logoutUser } from '@/services/authService';
import { getCachedColleges, subscribeColleges } from '@/services/collegesDb';

const ADMIN_EMAILS = ['admin@careercounselor.co.in', 'carreecaousel24x7@gmail.com'];

export default function UserDashboardPage() {
  const router = useRouter();
  const [profile, setProfile] = useState(null);
  const [colleges, setColleges] = useState(getCachedColleges);
  const [stream, setStream] = useState('ALL');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth) return router.replace('/auth/login');
    let unsubColleges = () => {};

    const unsubAuth = onAuthStateChanged(auth, async (u) => {
      if (!u) return router.replace('/auth/login');
      const isWhitelisted = ADMIN_EMAILS.includes((u.email || '').toLowerCase());
      let role = isWhitelisted ? 'admin' : 'user';
      let data = null;

      if (db) {
        try {
          const snap = await get(ref(db, `users/${u.uid}`));
          if (snap.exists()) {
            data = snap.val();
            role = isWhitelisted ? 'admin' : data.role || 'user';
          }
        } catch {}
      }

      if (role === 'admin') return router.replace('/auth/dashboard/admindashboard');

      setProfile(
        data || {
          name: u.displayName || u.email?.split('@')[0] || 'Student',
          email: u.email,
        }
      );
      setLoading(false);
      unsubColleges();
      unsubColleges = subscribeColleges(setColleges);
    });

    return () => {
      unsubAuth();
      unsubColleges();
    };
  }, [router]);

  const streams = useMemo(
    () => ['ALL', ...new Set(colleges.map((c) => c.stream).filter(Boolean))],
    [colleges]
  );

  const list = useMemo(
    () => (stream === 'ALL' ? colleges : colleges.filter((c) => c.stream === stream)),
    [colleges, stream]
  );

  if (loading || !profile) {
    return <div className="p-5 text-center text-muted">Loading dashboard...</div>;
  }

  return (
    <section className="py-4 py-md-5 bg-light min-vh-100">
      <div className="container">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
          <div>
            <span className="badge text-bg-warning text-dark mb-1">Student Dashboard</span>
            <h1 className="h3 fw-bold mb-0">Welcome, {profile.name}</h1>
            <small className="text-muted">
              {profile.email} {profile.phone ? `• ${profile.phone}` : ''}
            </small>
          </div>
          <div className="d-flex gap-2">
            <Link href="/" className="btn btn-outline-secondary btn-sm">Home</Link>
            <Link href="/counseling" className="btn btn-warning btn-sm fw-bold text-dark">Counseling</Link>
            <button
              type="button"
              onClick={async () => {
                await logoutUser();
                router.push('/auth/login');
              }}
              className="btn btn-outline-danger btn-sm"
            >
              Logout
            </button>
          </div>
        </div>

        <div className="row g-3 mb-4">
          <div className="col-sm-4">
            <div className="card border-0 shadow-sm p-3">
              <div className="text-muted small">Available Colleges</div>
              <div className="h4 fw-bold mb-0">{colleges.length}</div>
            </div>
          </div>
          <div className="col-sm-4">
            <div className="card border-0 shadow-sm p-3">
              <div className="text-muted small">Fee Policy</div>
              <div className="h4 fw-bold mb-0 text-success">Zero Donation</div>
            </div>
          </div>
          <div className="col-sm-4">
            <div className="card border-0 shadow-sm p-3">
              <div className="text-muted small">Counseling Desk</div>
              <div className="h4 fw-bold mb-0 text-primary">Active</div>
            </div>
          </div>
        </div>

        <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
          <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
            <h2 className="h6 fw-bold mb-0">Colleges ({list.length})</h2>
            <select
              className="form-select form-select-sm"
              style={{ width: 'auto' }}
              value={stream}
              onChange={(e) => setStream(e.target.value)}
            >
              {streams.map((s) => (
                <option key={s} value={s}>
                  {s === 'ALL' ? 'All Streams' : s}
                </option>
              ))}
            </select>
          </div>
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0 small">
              <thead className="table-light">
                <tr>
                  <th>College</th>
                  <th>Location</th>
                  <th>Stream</th>
                  <th>Fees</th>
                  <th>Min %</th>
                </tr>
              </thead>
              <tbody>
                {list.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center py-4 text-muted">
                      No colleges published yet.
                    </td>
                  </tr>
                ) : (
                  list.map((c) => (
                    <tr key={c.id}>
                      <td className="fw-semibold">{c.name}</td>
                      <td>{c.location}</td>
                      <td><span className="badge text-bg-light border text-dark">{c.stream}</span></td>
                      <td>{c.fees || '—'}</td>
                      <td>{c.minScore ?? 50}%</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}