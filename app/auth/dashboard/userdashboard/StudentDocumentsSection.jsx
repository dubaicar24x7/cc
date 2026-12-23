'use client';

import { useEffect, useMemo, useState } from 'react';
import { ref, onValue, update } from 'firebase/database';
import { auth, db } from '@/services/firebase';

const DOC_ITEMS = [
  { key: 'marksheet10', label: 'Class 10th Marksheet', aliases: ['marksheet10Url', '10th Marksheet'] },
  { key: 'marksheet12', label: 'Class 12th Marksheet', aliases: ['marksheet12Url', '12th Marksheet'] },
  { key: 'idProof', label: 'Photo ID Proof', aliases: ['idProofUrl', 'Photo ID Proof'] },
  { key: 'entranceScore', label: 'Entrance Scorecard', aliases: ['entranceScoreUrl', 'Entrance Scorecard'] },
  { key: 'photo', label: 'Passport Photograph', aliases: ['photoUrl', 'Passport Photograph'] },
];

function normalizeDocEntry(value, fallbackTitle = '') {
  if (!value) return null;
  if (typeof value === 'string') {
    const isUrl = /^https?:\/\//i.test(value);
    return {
      title: fallbackTitle || 'Document',
      url: isUrl ? value : '',
      fileName: '',
      uploaded: true,
    };
  }
  if (typeof value === 'object') {
    return {
      title: value.title || value.fileName || fallbackTitle || 'Document',
      url: value.url || value.secure_url || '',
      fileName: value.fileName || '',
      uploaded: Boolean(value.url || value.secure_url || value.uploaded || true),
    };
  }
  return null;
}

export default function StudentDocumentsSection({
  userId,
  userEmail = '',
  initialDocs = {},
  onUpdateDocs,
  onNotify,
}) {
  const [docs, setDocs] = useState(initialDocs || {});
  const [userRecord, setUserRecord] = useState({});
  const [inquiryDocs, setInquiryDocs] = useState([]);
  const [savingKey, setSavingKey] = useState('');

  useEffect(() => {
    setDocs(initialDocs || {});
  }, [initialDocs]);

  // Live sync from users/{userId} and matching inquiries/leads documents
  useEffect(() => {
    if (!db) return;

    const uid = userId || auth?.currentUser?.uid || '';
    const email = String(userEmail || auth?.currentUser?.email || '').trim().toLowerCase();

    const unsubs = [];

    if (uid) {
      unsubs.push(
        onValue(ref(db, `users/${uid}`), (snap) => {
          if (!snap.exists()) return;
          const val = snap.val() || {};
          setUserRecord(val);
          if (val.documents && typeof val.documents === 'object' && !Array.isArray(val.documents)) {
            setDocs((prev) => ({ ...prev, ...val.documents }));
          }
        })
      );
    }

    unsubs.push(
      onValue(ref(db, 'inquiries'), (snap) => {
        if (!snap.exists()) {
          setInquiryDocs([]);
          return;
        }
        const matched = [];
        Object.values(snap.val() || {}).forEach((inq) => {
          if (!inq) return;
          const sameUid = uid && inq.uid === uid;
          const sameEmail = email && String(inq.email || '').trim().toLowerCase() === email;
          if (!sameUid && !sameEmail) return;

          if (Array.isArray(inq.documents)) {
            inq.documents.forEach((d) => {
              const norm = normalizeDocEntry(d);
              if (norm) matched.push(norm);
            });
          }
          if (inq.marksheet10Url) {
            matched.push({ title: '10th Marksheet', url: inq.marksheet10Url, uploaded: true });
          }
          if (inq.marksheet12Url) {
            matched.push({ title: '12th Marksheet', url: inq.marksheet12Url, uploaded: true });
          }
        });
        setInquiryDocs(matched);
      })
    );

    return () => unsubs.forEach((u) => u());
  }, [userId, userEmail]);

  const { checklistRows, extraDocs, percent } = useMemo(() => {
    const extraFromObj = [];
    const urlByTitle = new Map();

    // Collect URLs from userRecord & inquiryDocs
    if (userRecord.marksheet10Url) urlByTitle.set('10th marksheet', userRecord.marksheet10Url);
    if (userRecord.marksheet12Url) urlByTitle.set('12th marksheet', userRecord.marksheet12Url);

    if (Array.isArray(userRecord.documents)) {
      userRecord.documents.forEach((d) => {
        const norm = normalizeDocEntry(d);
        if (!norm) return;
        if (norm.url) urlByTitle.set(norm.title.toLowerCase(), norm.url);
        extraFromObj.push(norm);
      });
    }

    inquiryDocs.forEach((d) => {
      if (d.url) urlByTitle.set(String(d.title || '').toLowerCase(), d.url);
    });

    if (docs && typeof docs === 'object' && !Array.isArray(docs)) {
      Object.entries(docs).forEach(([k, v]) => {
        const isCore = DOC_ITEMS.some((item) => item.key === k);
        if (!isCore) {
          const norm = normalizeDocEntry(v, k);
          if (norm) extraFromObj.push(norm);
        }
      });
    }

    const rows = DOC_ITEMS.map((item) => {
      const raw = docs?.[item.key];
      const normObj = normalizeDocEntry(raw, item.label);
      const matchedUrl =
        normObj?.url ||
        item.aliases
          .map((alias) => urlByTitle.get(alias.toLowerCase()))
          .find(Boolean) ||
        '';

      const checked = Boolean(raw) || Boolean(matchedUrl);
      return {
        ...item,
        checked,
        url: matchedUrl,
        fileName: normObj?.fileName || '',
      };
    });

    // Deduplicate extra docs by url/title and exclude items already shown in core checklist
    const coreTitles = new Set(
      DOC_ITEMS.flatMap((d) => [d.label.toLowerCase(), ...d.aliases.map((a) => a.toLowerCase())])
    );
    const seenExtra = new Set();
    const filteredExtra = extraFromObj.filter((d) => {
      const t = String(d.title || '').toLowerCase();
      if (coreTitles.has(t)) return false;
      const dedupKey = d.url || `${t}:${d.fileName}`;
      if (seenExtra.has(dedupKey)) return false;
      seenExtra.add(dedupKey);
      return true;
    });

    const doneCount = rows.filter((r) => r.checked).length;
    const pct = Math.round((doneCount / DOC_ITEMS.length) * 100);

    return { checklistRows: rows, extraDocs: filteredExtra, percent: pct };
  }, [docs, userRecord, inquiryDocs]);

  async function toggleDoc(key) {
    const current = docs?.[key];
    const nextValue = typeof current === 'object' && current !== null ? !current.uploaded : !Boolean(current);
    const nextDocs = {
      ...docs,
      [key]: typeof current === 'object' && current !== null ? { ...current, uploaded: nextValue } : nextValue,
    };

    const nextDone = DOC_ITEMS.filter((d) => {
      const v = nextDocs[d.key];
      return typeof v === 'object' && v !== null ? Boolean(v.uploaded || v.url) : Boolean(v);
    }).length;
    const nextPercent = Math.round((nextDone / DOC_ITEMS.length) * 100);

    setDocs(nextDocs);
    onUpdateDocs?.(nextDocs, nextPercent);

    const uid = userId || auth?.currentUser?.uid || '';
    if (!db || !uid) return;

    setSavingKey(key);
    try {
      await update(ref(db, `users/${uid}`), {
        documents: nextDocs,
        documentsPercent: nextPercent,
        updatedAt: Date.now(),
      });
      onNotify?.('Documents saved.');
    } catch (err) {
      onNotify?.(err.message || 'Save failed');
    } finally {
      setSavingKey('');
    }
  }

  return (
    <div className="ud-glass rounded-4 p-3 p-md-4">
      <div className="d-flex justify-content-between align-items-center mb-2">
        <h2 className="h6 fw-bold mb-0">My Documents</h2>
        <span className="badge bg-success-subtle text-success">{percent}%</span>
      </div>

      <div className="progress mb-3" style={{ height: 7 }}>
        <div className="progress-bar bg-success" style={{ width: `${percent}%` }} />
      </div>

      <div className="d-flex flex-column gap-2">
        {checklistRows.map((item) => (
          <div
            key={item.key}
            className="d-flex align-items-center justify-content-between gap-2 p-2.5 rounded-3 bg-white bg-opacity-75"
          >
            <label
              className="d-flex align-items-center gap-2 mb-0 flex-grow-1"
              style={{ cursor: 'pointer' }}
            >
              <input
                type="checkbox"
                className="form-check-input mt-0"
                checked={item.checked}
                disabled={savingKey === item.key}
                onChange={() => toggleDoc(item.key)}
              />
              <span className="small fw-semibold text-dark">
                {item.label}
                {item.fileName && (
                  <small className="text-muted d-block fw-normal">{item.fileName}</small>
                )}
              </span>
            </label>

            <div className="d-flex align-items-center gap-2">
              {item.url && (
                <a
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-sm btn-outline-primary rounded-pill py-0 px-2"
                >
                  View
                </a>
              )}
              <span className={`badge ${item.checked ? 'text-bg-success' : 'text-bg-secondary'}`}>
                {item.checked ? 'Uploaded' : 'Pending'}
              </span>
            </div>
          </div>
        ))}
      </div>

      {extraDocs.length > 0 && (
        <div className="mt-3 pt-3 border-top">
          <div className="small fw-bold text-dark mb-2">
            Additional Uploaded Documents ({extraDocs.length})
          </div>
          <div className="d-flex flex-column gap-2">
            {extraDocs.map((doc, idx) => (
              <div
                key={`${doc.url || doc.title}-${idx}`}
                className="d-flex align-items-center justify-content-between gap-2 p-2 rounded-3 bg-white border"
              >
                <div className="small fw-semibold text-dark text-truncate">
                  {doc.title}
                  {doc.fileName && <span className="text-muted fw-normal"> ({doc.fileName})</span>}
                </div>
                {doc.url ? (
                  <a
                    href={doc.url}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-sm btn-outline-primary rounded-pill py-0 px-2 flex-shrink-0"
                  >
                    Open
                  </a>
                ) : (
                  <span className="badge text-bg-success flex-shrink-0">Uploaded</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}