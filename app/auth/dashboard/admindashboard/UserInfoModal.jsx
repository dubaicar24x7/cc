'use client';

import { useEffect, useMemo, useState } from 'react';
import { ref, onValue, remove } from 'firebase/database';
import { toast } from 'sonner';
import { db } from '@/services/firebase';

export function getInitials(name = '') {
  return (
    String(name || 'U')
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((s) => s[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'U'
  );
}

function collectDocs(rec) {
  const list = Array.isArray(rec?.documents) ? [...rec.documents] : [];
  if (rec?.marksheet10Url && !list.some((d) => d.title === '10th Marksheet')) {
    list.push({ title: '10th Marksheet', url: rec.marksheet10Url });
  }
  if (rec?.marksheet12Url && !list.some((d) => d.title === '12th Marksheet')) {
    list.push({ title: '12th Marksheet', url: rec.marksheet12Url });
  }
  return list.filter((d) => d?.url);
}

export default function UserInfoModal({ user, onClose, onDeleted }) {
  const [matchedInquiry, setMatchedInquiry] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!user || !db) {
      setMatchedInquiry(null);
      return;
    }

    const targetEmail = String(user.email || '').trim().toLowerCase();
    const targetUid = String(user.uid || user.id || '').trim();

    return onValue(ref(db, 'inquiries'), (snap) => {
      if (!snap.exists()) {
        setMatchedInquiry(null);
        return;
      }
      const entries = Object.entries(snap.val()).map(([id, val]) => ({
        id,
        ...(val || {}),
      }));
      const found = entries.find((inq) => {
        const sameUid = targetUid && inq.uid === targetUid;
        const sameEmail =
          targetEmail && String(inq.email || '').trim().toLowerCase() === targetEmail;
        return sameUid || sameEmail;
      });
      setMatchedInquiry(found || null);
    });
  }, [user]);

  const merged = useMemo(
    () => ({ ...(matchedInquiry || {}), ...(user || {}) }),
    [matchedInquiry, user]
  );

  const documents = useMemo(() => {
    const baseDocs = collectDocs(user);
    const inqDocs = collectDocs(matchedInquiry);
    const seen = new Set();
    return [...baseDocs, ...inqDocs].filter((d) => {
      const k = `${d.title || ''}|${d.url}`;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  }, [user, matchedInquiry]);

  if (!user) return null;

  const uid = user.uid || user.id || '—';
  const roleLabel =
    String(merged.role || '').toLowerCase() === 'admin'
      ? 'Admin'
      : String(merged.role || '').toLowerCase() === 'counselor'
      ? 'Freelancer'
      : 'Student';

  const idRefValue = merged.idReference ? '[ID Omitted]' : '—';

  async function handleDelete() {
    if (!db || !user.uid) return;
    setDeleting(true);
    try {
      await remove(ref(db, `users/${user.uid}`));
      toast.success('User deleted.');
      onDeleted?.(user.uid);
      onClose?.();
    } catch (err) {
      toast.error(err?.message || 'Delete failed');
    } finally {
      setDeleting(false);
    }
  }

  const fields = [
    ['Role', roleLabel],
    ['Email', merged.email || '—'],
    ['Phone', merged.phone || merged.mobile || '—'],
    ['City', merged.city || '—'],
    ['Stream', merged.stream || '—'],
    ['Target Course', merged.targetCourse || merged.interestArea || '—'],
    ['Qualification', merged.qualification || '—'],
    ['Exam / Marks', merged.examScore || '—'],
    ['ID / Enrollment Ref', idRefValue],
    ['User ID', uid],
  ];

  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
      style={{ background: 'rgba(15, 23, 42, 0.55)', zIndex: 2050 }}
      onClick={onClose}
    >
      <div
        className="bg-white rounded-4 shadow-lg w-100 overflow-hidden"
        style={{ maxWidth: 680, maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="px-4 py-3 d-flex align-items-center justify-content-between gap-3"
          style={{ background: '#eef4ff' }}
        >
          <div className="d-flex align-items-center gap-3 min-w-0">
            <span
              className="rounded-circle d-inline-flex align-items-center justify-content-center text-white fw-bold flex-shrink-0"
              style={{ width: 44, height: 44, background: '#0d9488' }}
            >
              {getInitials(merged.name)}
            </span>
            <div className="min-w-0">
              <div className="d-flex align-items-center gap-2">
                <h2 className="h6 fw-bold mb-0 text-truncate">{merged.name || 'User'}</h2>
                <span className="badge rounded-pill bg-primary-subtle text-primary">
                  {roleLabel}
                </span>
              </div>
              <small className="text-muted text-truncate d-block">{merged.email || '—'}</small>
            </div>
          </div>

          <div className="d-flex align-items-center gap-2">
            {user.uid && (
              <button
                type="button"
                disabled={deleting}
                onClick={handleDelete}
                className="btn btn-sm btn-outline-danger rounded-circle"
                title="Delete user"
              >
                <i className="bi bi-trash" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="btn btn-sm btn-light border rounded-circle"
              aria-label="Close"
            >
              <i className="bi bi-x-lg" />
            </button>
          </div>
        </div>

        <div className="p-4 overflow-auto d-flex flex-column gap-3">
          <div className="row g-3 small">
            {fields.map(([label, val]) => (
              <div key={label} className="col-sm-6">
                <div className="border rounded-3 p-3 h-100 bg-white">
                  <div className="text-muted mb-1">{label}</div>
                  <div className="fw-semibold text-dark text-break">{val}</div>
                </div>
              </div>
            ))}

            <div className="col-12">
              <div className="border rounded-3 p-3 bg-white">
                <div className="text-muted small mb-1">Notes / Counseling Details</div>
                <div className="small text-dark">{merged.notes || merged.about || '—'}</div>
              </div>
            </div>
          </div>

          <div className="border rounded-3 p-3 bg-light">
            <div className="small fw-bold text-dark mb-2">
              <i className="bi bi-folder2-open text-primary me-1" />
              Uploaded Documents ({documents.length})
            </div>

            {documents.length === 0 ? (
              <div className="small text-muted">
                No marksheets or documents uploaded for this student yet.
              </div>
            ) : (
              <div className="d-flex flex-column gap-2">
                {documents.map((doc, idx) => (
                  <a
                    key={`${doc.url}-${idx}`}
                    href={doc.url}
                    target="_blank"
                    rel="noreferrer"
                    className="d-flex justify-content-between align-items-center p-2.5 rounded-3 bg-white border text-decoration-none text-dark small"
                  >
                    <span className="fw-semibold">
                      {doc.title || doc.fileName || `Document ${idx + 1}`}
                    </span>
                    <span className="badge text-bg-primary">Open</span>
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="px-4 py-3 border-top d-flex justify-content-end bg-white">
          <button type="button" onClick={onClose} className="btn btn-outline-secondary rounded-pill px-4">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}