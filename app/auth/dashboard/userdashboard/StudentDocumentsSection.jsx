'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ref, onValue, update } from 'firebase/database';
import { auth, db } from '@/services/firebase';
import { uploadMediaFile } from '@/services/cloudinaryUpload';
import { toast } from 'sonner';

const DOC_ITEMS = [
  { key: 'marksheet10', label: 'Class 10th Marksheet', aliases: ['marksheet10Url', '10th Marksheet'] },
  { key: 'marksheet12', label: 'Class 12th Marksheet', aliases: ['marksheet12Url', '12th Marksheet'] },
  { key: 'idProof', label: 'Photo ID Proof', aliases: ['idProofUrl', 'Photo ID Proof'] },
  { key: 'entranceScore', label: 'Entrance Scorecard', aliases: ['entranceScoreUrl', 'Entrance Scorecard'] },
  { key: 'photo', label: 'Passport Photograph', aliases: ['photoUrl', 'Passport Photograph'] },
];

const CORE_KEYS = new Set(DOC_ITEMS.map((d) => d.key));
const CORE_TITLES = new Set(
  DOC_ITEMS.flatMap((d) => [d.label.toLowerCase(), ...d.aliases.map((a) => a.toLowerCase())])
);

const MAX_FILE_BYTES = 5 * 1024 * 1024;

const normEmail = (v = '') => String(v || '').trim().toLowerCase();
const isPdf = (url = '', fileName = '') => /\.pdf(\?|$)/i.test(url) || /\.pdf$/i.test(fileName);
const isDocChecked = (v) =>
  typeof v === 'object' && v !== null ? Boolean(v.uploaded || v.url) : Boolean(v);

function validateFile(file) {
  if (!file) return 'File select karein.';
  if (file.size > MAX_FILE_BYTES) return `${file.name} 5MB se bada hai.`;
  return null;
}

function toDoc(value, fallbackTitle = '') {
  if (!value) return null;
  if (typeof value === 'string') {
    const url = /^https?:\/\//i.test(value) ? value : '';
    return { title: fallbackTitle || 'Document', url, fileName: '', uploaded: true };
  }
  const url = value.url || value.secure_url || '';
  return {
    title: value.title || value.fileName || fallbackTitle || 'Document',
    url,
    fileName: value.fileName || '',
    uploaded: Boolean(url || value.uploaded),
  };
}

function collectFromRecord(rec, uid, email) {
  if (!rec || typeof rec !== 'object') return [];
  const match =
    (uid && rec.uid === uid) ||
    (email && normEmail(rec.email || rec.studentEmail) === email);
  if (!match) return [];

  const list = [];
  if (Array.isArray(rec.documents)) {
    rec.documents.forEach((d) => {
      const norm = toDoc(d);
      if (norm) list.push(norm);
    });
  }
  if (rec.marksheet10Url) {
    list.push({ title: '10th Marksheet', url: rec.marksheet10Url, fileName: '', uploaded: true });
  }
  if (rec.marksheet12Url) {
    list.push({ title: '12th Marksheet', url: rec.marksheet12Url, fileName: '', uploaded: true });
  }
  return list;
}

function DocRow({
  title,
  fileName,
  url,
  checked,
  actionLabel,
  onToggle,
  onOpen,
  onUpload,
  busy,
  uploading,
}) {
  const fileInputRef = useRef(null);
  return (
    <div className="d-flex align-items-center justify-content-between gap-2 p-2.5 rounded-3 bg-white bg-opacity-75 border border-light-subtle">
      <label
        className="d-flex align-items-center gap-2 mb-0 flex-grow-1 min-w-0"
        style={{ cursor: onToggle ? 'pointer' : 'default' }}
      >
        {onToggle && (
          <input
            type="checkbox"
            className="form-check-input mt-0 flex-shrink-0"
            checked={checked}
            disabled={busy || uploading}
            onChange={onToggle}
          />
        )}
        <span className="small fw-semibold text-dark text-truncate">
          {title}
          {fileName && <small className="text-muted d-block fw-normal text-truncate">{fileName}</small>}
        </span>
      </label>

      <div className="d-flex align-items-center gap-2 flex-shrink-0">
        {url && (
          <button
            type="button"
            onClick={() => onOpen({ title, url, fileName })}
            className="btn btn-sm btn-outline-primary rounded-pill py-0 px-2.5"
          >
            {actionLabel}
          </button>
        )}

        {onUpload && (
          <>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,image/*"
              className="d-none"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onUpload(file);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              disabled={busy || uploading}
              onClick={() => fileInputRef.current?.click()}
              className="btn btn-sm btn-outline-success rounded-pill py-0 px-2.5"
            >
              {uploading ? 'Uploading...' : url ? 'Replace' : 'Add'}
            </button>
          </>
        )}

        <span className={`badge ${checked ? 'text-bg-success' : 'text-bg-secondary'}`}>
          {checked ? 'Uploaded' : 'Pending'}
        </span>
      </div>
    </div>
  );
}

export default function StudentDocumentsSection({
  userId,
  userEmail = '',
  initialDocs = {},
  onUpdateDocs,
  onNotify,
}) {
  const [docs, setDocs] = useState(() =>
    initialDocs && typeof initialDocs === 'object' && !Array.isArray(initialDocs) ? initialDocs : {}
  );
  const [userRecord, setUserRecord] = useState({});
  const [syncedDocs, setSyncedDocs] = useState([]);
  const [savingKey, setSavingKey] = useState('');
  const [uploadingKey, setUploadingKey] = useState('');
  const [previewDoc, setPreviewDoc] = useState(null);
  const seededRef = useRef(false);

  useEffect(() => {
    if (seededRef.current) return;
    if (initialDocs && typeof initialDocs === 'object' && !Array.isArray(initialDocs)) {
      seededRef.current = true;
      setDocs((prev) => ({ ...initialDocs, ...prev }));
    }
  }, [initialDocs]);

  useEffect(() => {
    if (!previewDoc) return;
    const onKey = (e) => e.key === 'Escape' && setPreviewDoc(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [previewDoc]);

  useEffect(() => {
    if (!db) return;
    const uid = userId || auth?.currentUser?.uid || '';
    const email = normEmail(userEmail || auth?.currentUser?.email || '');
    const buckets = { inquiries: [], leads: [] };
    const unsubs = [];

    const flush = () => {
      const seen = new Set();
      const unique = [...buckets.inquiries, ...buckets.leads].filter((d) => {
        const k = d.url || `${normEmail(d.title)}:${d.fileName}`;
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
      });
      setSyncedDocs(unique);
    };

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

    for (const node of ['inquiries', 'leads']) {
      unsubs.push(
        onValue(ref(db, node), (snap) => {
          buckets[node] = snap.exists()
            ? Object.values(snap.val() || {}).flatMap((r) => collectFromRecord(r, uid, email))
            : [];
          flush();
        })
      );
    }

    return () => unsubs.forEach((u) => u());
  }, [userId, userEmail]);

  const { rows, extraDocs, percent } = useMemo(() => {
    const urlMap = new Map();
    const extras = [];

    if (userRecord.marksheet10Url) urlMap.set('10th marksheet', userRecord.marksheet10Url);
    if (userRecord.marksheet12Url) urlMap.set('12th marksheet', userRecord.marksheet12Url);

    const pushCandidate = (d) => {
      if (!d) return;
      if (d.url) urlMap.set(normEmail(d.title), d.url);
      extras.push(d);
    };

    (Array.isArray(userRecord.documents) ? userRecord.documents : []).forEach((d) =>
      pushCandidate(toDoc(d))
    );
    syncedDocs.forEach(pushCandidate);

    if (docs && typeof docs === 'object' && !Array.isArray(docs)) {
      Object.entries(docs).forEach(([k, v]) => {
        if (!CORE_KEYS.has(k)) pushCandidate(toDoc(v, k));
      });
    }

    const list = DOC_ITEMS.map((item) => {
      const raw = docs?.[item.key];
      const norm = toDoc(raw, item.label);
      const url =
        norm?.url || item.aliases.map((a) => urlMap.get(normEmail(a))).find(Boolean) || '';
      return {
        ...item,
        url,
        fileName: norm?.fileName || '',
        checked: Boolean(norm?.uploaded) || Boolean(url),
      };
    });

    const seen = new Set();
    const uniqueExtras = extras.filter((d) => {
      const t = normEmail(d.title);
      if (CORE_TITLES.has(t)) return false;
      const k = d.url || `${t}:${d.fileName}`;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });

    const done = list.filter((r) => r.checked).length;
    return {
      rows: list,
      extraDocs: uniqueExtras,
      percent: Math.round((done / DOC_ITEMS.length) * 100),
    };
  }, [docs, userRecord, syncedDocs]);

  async function persistDocs(nextDocs, notifyMsg) {
    const done = DOC_ITEMS.filter((d) => isDocChecked(nextDocs[d.key])).length;
    const nextPercent = Math.round((done / DOC_ITEMS.length) * 100);

    setDocs(nextDocs);
    onUpdateDocs?.(nextDocs, nextPercent);

    const uid = userId || auth?.currentUser?.uid || '';
    if (!db || !uid) return nextPercent;

    await update(ref(db, `users/${uid}`), {
      documents: nextDocs,
      documentsPercent: nextPercent,
      updatedAt: Date.now(),
    });
    if (notifyMsg) onNotify?.(notifyMsg);
    return nextPercent;
  }

  async function toggleDoc(key) {
    const cur = docs?.[key];
    const nextBool = !isDocChecked(cur);
    const nextDocs = {
      ...docs,
      [key]: typeof cur === 'object' && cur !== null ? { ...cur, uploaded: nextBool } : nextBool,
    };

    setSavingKey(key);
    try {
      await persistDocs(nextDocs, 'Documents saved.');
    } catch (err) {
      onNotify?.(err?.message || 'Save failed');
    } finally {
      setSavingKey('');
    }
  }

  async function uploadDocForRow(itemKey, file) {
    const err = validateFile(file);
    if (err) {
      toast.error(err);
      return;
    }

    const uid = userId || auth?.currentUser?.uid || '';
    if (!uid) {
      toast.error('Login required to upload documents.');
      return;
    }

    const item = DOC_ITEMS.find((d) => d.key === itemKey);
    if (!item) return;

    setUploadingKey(itemKey);
    try {
      const uploaded = await uploadMediaFile(file, { folder: `student-docs/${uid}` });
      const url = uploaded?.url || uploaded?.secure_url || '';
      if (!url) throw new Error('Upload failed.');

      const nextDocs = {
        ...docs,
        [itemKey]: {
          title: item.label,
          url,
          fileName: file.name,
          uploaded: true,
          uploadedAt: Date.now(),
        },
      };

      // Also sync legacy marksheet urls
      const legacy = {};
      if (itemKey === 'marksheet10') legacy.marksheet10Url = url;
      if (itemKey === 'marksheet12') legacy.marksheet12Url = url;

      await persistDocs(nextDocs, null);

      if (Object.keys(legacy).length && db && uid) {
        await update(ref(db, `users/${uid}`), { ...legacy, updatedAt: Date.now() });
      }

      toast.success(`${item.label} uploaded.`);
      onNotify?.(`${item.label} uploaded.`);
    } catch (err) {
      toast.error(err?.message || 'Upload failed');
      onNotify?.(err?.message || 'Upload failed');
    } finally {
      setUploadingKey('');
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
        {rows.map((r) => (
          <DocRow
            key={r.key}
            title={r.label}
            fileName={r.fileName}
            url={r.url}
            checked={r.checked}
            actionLabel="View"
            busy={savingKey === r.key}
            uploading={uploadingKey === r.key}
            onToggle={() => toggleDoc(r.key)}
            onUpload={(file) => uploadDocForRow(r.key, file)}
            onOpen={setPreviewDoc}
          />
        ))}
      </div>

      {extraDocs.length > 0 && (
        <div className="mt-3 pt-3 border-top">
          <div className="small fw-bold text-dark mb-2">
            Additional Uploaded Documents ({extraDocs.length})
          </div>
          <div className="d-flex flex-column gap-2">
            {extraDocs.map((d, i) => (
              <DocRow
                key={`${d.url || d.title}-${i}`}
                title={d.title}
                fileName={d.fileName}
                url={d.url}
                checked={true}
                actionLabel="Open"
                onOpen={setPreviewDoc}
              />
            ))}
          </div>
        </div>
      )}

      {previewDoc &&
        typeof document !== 'undefined' &&
        createPortal(
          <>
            <div
              className="modal fade show d-block"
              tabIndex={-1}
              role="dialog"
              aria-modal="true"
              style={{ zIndex: 1085 }}
              onClick={() => setPreviewDoc(null)}
            >
              <div
                className="modal-dialog modal-xl modal-dialog-centered"
                onClick={(e) => e.stopPropagation()}
              >
                <div
                  className="modal-content rounded-4 border-0 shadow-lg d-flex flex-column overflow-hidden"
                  style={{ maxHeight: '88vh' }}
                >
                  <div className="modal-header py-2.5 px-3 px-md-4 flex-shrink-0">
                    <div className="min-w-0">
                      <h5 className="modal-title h6 fw-bold mb-0 text-truncate">
                        {previewDoc.title}
                      </h5>
                      {previewDoc.fileName && (
                        <small className="text-muted text-truncate d-block">
                          {previewDoc.fileName}
                        </small>
                      )}
                    </div>
                    <button
                      type="button"
                      className="btn-close"
                      aria-label="Close"
                      onClick={() => setPreviewDoc(null)}
                    />
                  </div>

                  <div className="modal-body bg-light d-flex align-items-center justify-content-center p-2 p-md-3 flex-grow-1 overflow-auto">
                    {isPdf(previewDoc.url, previewDoc.fileName) ? (
                      <iframe
                        src={previewDoc.url}
                        title={previewDoc.title}
                        className="w-100 rounded-3 border bg-white"
                        style={{ height: '70vh' }}
                      />
                    ) : (
                      <img
                        src={previewDoc.url}
                        alt={previewDoc.title}
                        className="rounded-3 bg-white"
                        style={{
                          maxWidth: '100%',
                          maxHeight: '70vh',
                          width: 'auto',
                          height: 'auto',
                          objectFit: 'contain',
                        }}
                      />
                    )}
                  </div>

                  <div className="modal-footer py-2 px-3 px-md-4 justify-content-between flex-shrink-0 bg-white">
                    <a
                      href={previewDoc.url}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-sm btn-primary rounded-pill px-3"
                    >
                      Open in New Tab
                    </a>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-secondary rounded-pill px-3"
                      onClick={() => setPreviewDoc(null)}
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            </div>
            <div className="modal-backdrop fade show" style={{ zIndex: 1080 }} />
          </>,
          document.body
        )}
    </div>
  );
}