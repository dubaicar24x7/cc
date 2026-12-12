'use client';

import { useEffect, useState } from 'react';
import { ref, remove } from 'firebase/database';
import { toast } from 'sonner';
import { db } from '@/services/firebase';
import { optimizeMediaUrl } from '@/services/cloudinaryUpload';

export const getInitials = (name) =>
  String(name || 'US').trim().split(/\s+/).map((s) => s[0]).join('').slice(0, 2).toUpperCase() || 'US';

export default function UserInfoModal({ user, onClose, onDeleted }) {
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!user) return;
    const onKey = (e) => e.key === 'Escape' && !deleting && onClose?.();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [user, deleting, onClose]);

  if (!user) return null;

  const isAdmin = user._roleLabel === 'Admin';
  const id = user.uid || user.id;

  const fields = [
    ['Role', user._roleLabel || 'Unknown'],
    ['Email', user.email || '—'],
    ['Phone', user.phone || user.mobile || '—'],
    ['City', user.city || '—'],
    ['Stream', user.stream || '—'],
    ['Target Course', user.targetCourse || '—'],
    ['Experience', user.experience || '—'],
    ['User ID', id || '—'],
    ['About', user.about || user.designation || '—', true],
    ['Bio', user.bio || '—', true],
  ];

  async function handleDelete() {
    if (isAdmin || !id || !db || deleting) return;
    setDeleting(true);
    try {
      await remove(ref(db, `users/${id}`));
      toast.success('Deleted.');
      onDeleted?.(id);
      onClose?.();
    } catch (err) {
      toast.error(err?.message || 'Delete failed');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div
      className="modal fade show d-block"
      tabIndex={-1}
      style={{ background: 'rgba(15,23,42,0.45)', backdropFilter: 'blur(4px)', zIndex: 1085 }}
      onClick={() => !deleting && onClose?.()}
    >
      <div className="modal-dialog modal-dialog-centered modal-lg" onClick={(e) => e.stopPropagation()}>
        <div className="modal-content border-0 rounded-4 overflow-hidden shadow-lg">
          <div className="px-3 px-md-4 py-3 d-flex align-items-center justify-content-between gap-3 cc-sec-hero">
            <div className="d-flex align-items-center gap-3 min-w-0">
              {user.photoURL ? (
                <img
                  src={optimizeMediaUrl(user.photoURL, 160)}
                  alt={user.name || 'User'}
                  width={52}
                  height={52}
                  className="rounded-circle object-fit-cover flex-shrink-0 border border-2 border-white"
                />
              ) : (
                <span className="cc-avatar flex-shrink-0 border border-2 border-white" style={{ width: 52, height: 52 }}>
                  {getInitials(user.name)}
                </span>
              )}
              <div className="min-w-0">
                <div className="d-flex align-items-center gap-2 flex-wrap">
                  <h3 className="h6 fw-bold mb-0 text-dark text-truncate">{user.name || 'User'}</h3>
                  <span className="badge rounded-pill px-2 py-1 cc-badge-indigo">{user._roleLabel || 'Unknown'}</span>
                </div>
                <small className="text-secondary d-block text-truncate">{user.email || '—'}</small>
              </div>
            </div>

            <div className="d-flex align-items-center gap-2 flex-shrink-0">
              {!isAdmin && id && (
                <button
                  type="button"
                  disabled={deleting}
                  onClick={handleDelete}
                  className="btn btn-sm btn-outline-danger rounded-circle d-inline-flex align-items-center justify-content-center bg-white"
                  style={{ width: 34, height: 34 }}
                  title="Delete"
                >
                  {deleting ? <span className="spinner-border spinner-border-sm" /> : <i className="bi bi-trash3-fill small" />}
                </button>
              )}
              <button
                type="button"
                disabled={deleting}
                onClick={onClose}
                className="btn btn-sm bg-white border rounded-circle d-inline-flex align-items-center justify-content-center text-dark"
                style={{ width: 34, height: 34 }}
                aria-label="Close"
              >
                <i className="bi bi-x-lg small" />
              </button>
            </div>
          </div>

          <div className="modal-body p-3 p-md-4 bg-white bg-opacity-75">
            <div className="row g-3 small">
              {fields.map(([label, value, full]) => (
                <div key={label} className={full ? 'col-12' : 'col-12 col-sm-6'}>
                  <div className="p-3 rounded-4 bg-white border h-100">
                    <div className="text-muted small fw-semibold">{label}</div>
                    <div className="fw-semibold text-dark mt-1 text-break">{value}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="modal-footer bg-white border-top px-3 px-md-4 py-2">
            <button type="button" disabled={deleting} onClick={onClose} className="cc-pill-btn px-3">
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}