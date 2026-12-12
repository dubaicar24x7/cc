'use client';

import { useEffect, useMemo, useState } from 'react';
import { ref, onValue } from 'firebase/database';
import { db } from '@/services/firebase';
import { optimizeMediaUrl } from '@/services/cloudinaryUpload';
import UserInfoModal, { getInitials } from './UserInfoModal';

const FILTERS = ['ALL', 'Admin', 'Student', 'Unknown'];

const getRoleLabel = (u) => {
  const r = String(u?.role || '').trim().toLowerCase();
  if (r === 'admin') return 'Admin';
  if (r === 'user' || r === 'student') return 'Student';
  return 'Unknown';
};

export default function StudentsSection({ users = [] }) {
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [dbUsers, setDbUsers] = useState([]);
  const [deletedIds, setDeletedIds] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);

  useEffect(() => {
    if (!db) return;
    return onValue(ref(db, 'users'), (snap) => {
      setDbUsers(
        snap.exists()
          ? Object.entries(snap.val()).map(([uid, val]) => ({ uid, id: uid, ...(val || {}) }))
          : []
      );
    });
  }, []);

  const records = useMemo(() => {
    const src = Array.isArray(users) && users.length > 0 ? users : dbUsers;
    return src
      .filter((u) => !deletedIds.includes(u.uid || u.id))
      .map((u, i) => ({ ...u, _key: u.uid || u.id || i, _roleLabel: getRoleLabel(u) }));
  }, [users, dbUsers, deletedIds]);

  const counts = useMemo(() => {
    const c = { ALL: records.length, Admin: 0, Student: 0, Unknown: 0 };
    for (const r of records) c[r._roleLabel] += 1;
    return c;
  }, [records]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return records.filter((u) => {
      if (roleFilter !== 'ALL' && u._roleLabel !== roleFilter) return false;
      if (!q) return true;
      return [u.name, u.email, u.phone, u.mobile, u.city, u.stream, u.targetCourse, u._roleLabel]
        .some((v) => String(v || '').toLowerCase().includes(q));
    });
  }, [records, roleFilter, query]);

  return (
    <>
      <div className="cc-card overflow-hidden p-0">
        <div className="px-3 px-md-4 py-3 d-flex flex-wrap align-items-center justify-content-between gap-2 cc-sec-hero">
          <div className="d-flex align-items-center gap-2">
            <span className="cc-brand-icon cc-sec-icon"><i className="bi bi-people-fill" /></span>
            <div>
              <h2 className="h6 fw-bold mb-0 text-dark">Users &amp; Students ({filtered.length})</h2>
              <small className="text-secondary">
                Admin: {counts.Admin} • Student: {counts.Student} • Unknown: {counts.Unknown}
              </small>
            </div>
          </div>

          <div className="d-flex flex-wrap align-items-center gap-2">
            <div className="d-flex flex-wrap gap-1">
              {FILTERS.map((rf) => (
                <button
                  key={rf}
                  type="button"
                  onClick={() => setRoleFilter(rf)}
                  className={`cc-pill-btn ${roleFilter === rf ? 'active' : ''}`}
                >
                  {rf === 'ALL' ? `All (${counts.ALL})` : `${rf} (${counts[rf]})`}
                </button>
              ))}
            </div>

            <div className="d-flex align-items-center bg-white cc-px-sm cc-field-box">
              <i className="bi bi-search me-2 cc-field-icon" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="form-control border-0 bg-transparent p-0 shadow-none text-reset"
                placeholder="Search name, email, role..."
              />
            </div>
          </div>
        </div>

        <div className="p-3 p-md-4">
          <div className="table-responsive bg-white cc-table-wrap">
            <table className="table table-hover align-middle mb-0 small">
              <thead className="cc-table-head">
                <tr>
                  <th>#</th>
                  <th>User</th>
                  <th>Role</th>
                  <th className="d-none d-md-table-cell">Email</th>
                  <th>Phone</th>
                  <th className="d-none d-sm-table-cell">City / Stream</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-4 text-muted">No matching records found.</td>
                  </tr>
                ) : (
                  filtered.map((st, idx) => (
                    <tr key={st._key}>
                      <td>{idx + 1}</td>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedUser(st)}
                            className="btn p-0 border-0 rounded-circle flex-shrink-0"
                            title="View details"
                          >
                            {st.photoURL ? (
                              <img
                                src={optimizeMediaUrl(st.photoURL, 80)}
                                alt={st.name || 'User'}
                                width={34}
                                height={34}
                                className="rounded-circle object-fit-cover border"
                              />
                            ) : (
                              <span className="cc-avatar" style={{ width: 34, height: 34, fontSize: '0.72rem' }}>
                                {getInitials(st.name)}
                              </span>
                            )}
                          </button>
                          <span className="fw-semibold text-dark">{st.name || 'User'}</span>
                        </div>
                      </td>
                      <td><span className="badge rounded-pill px-2 py-1 cc-badge-indigo">{st._roleLabel}</span></td>
                      <td className="d-none d-md-table-cell text-secondary">{st.email || '—'}</td>
                      <td>{st.phone || st.mobile || '—'}</td>
                      <td className="d-none d-sm-table-cell">
                        <span className="badge rounded-pill px-2 py-1 cc-badge-indigo">
                          {[st.city, st.stream || st.targetCourse].filter(Boolean).join(' • ') || '—'}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <UserInfoModal
        user={selectedUser}
        onClose={() => setSelectedUser(null)}
        onDeleted={(id) => setDeletedIds((prev) => [...prev, id])}
      />
    </>
  );
}