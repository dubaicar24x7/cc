'use client';

import { useEffect, useState } from 'react';
import { ref, update } from 'firebase/database';
import { db } from '@/services/firebase';

const DOC_ITEMS = [
  { key: 'marksheet10', label: 'Class 10th Marksheet' },
  { key: 'marksheet12', label: 'Class 12th Marksheet' },
  { key: 'idProof', label: 'Photo ID Proof' },
  { key: 'entranceScore', label: 'Entrance Scorecard' },
  { key: 'photo', label: 'Passport Photograph' },
];

export default function StudentDocumentsSection({ userId, initialDocs = {}, onUpdateDocs, onNotify }) {
  const [docs, setDocs] = useState(initialDocs || {});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDocs(initialDocs || {});
  }, [initialDocs]);

  const doneCount = DOC_ITEMS.filter((d) => Boolean(docs[d.key])).length;
  const percent = Math.round((doneCount / DOC_ITEMS.length) * 100);

  async function toggleDoc(key) {
    const nextDocs = { ...docs, [key]: !docs[key] };
    const nextDone = DOC_ITEMS.filter((d) => Boolean(nextDocs[d.key])).length;
    const nextPercent = Math.round((nextDone / DOC_ITEMS.length) * 100);

    setDocs(nextDocs);
    onUpdateDocs?.(nextDocs, nextPercent);

    if (!db || !userId) return;
    setSaving(true);
    try {
      await update(ref(db, `users/${userId}`), {
        documents: nextDocs,
        documentsPercent: nextPercent,
        updatedAt: Date.now(),
      });
      onNotify?.('Documents saved.');
    } catch (err) {
      onNotify?.(err.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="ud-glass rounded-4 p-3 p-md-4">
      <div className="d-flex justify-content-between align-items-center mb-2">
        <h2 className="h6 fw-bold mb-0">My Documents</h2>
        <span className="badge bg-success-subtle text-success">{percent}%</span>
      </div>

      <div className="progress mb-3" style={{ height: 7 }}>
        <div className="progress-bar bg-success" style={{ width: `${percent}%` }}></div>
      </div>

      <div className="d-flex flex-column gap-2">
        {DOC_ITEMS.map((item) => {
          const checked = Boolean(docs[item.key]);
          return (
            <label
              key={item.key}
              className="d-flex align-items-center justify-content-between gap-2 p-2.5 rounded-3 bg-white bg-opacity-75"
              style={{ cursor: 'pointer' }}
            >
              <div className="d-flex align-items-center gap-2">
                <input
                  type="checkbox"
                  className="form-check-input mt-0"
                  checked={checked}
                  disabled={saving}
                  onChange={() => toggleDoc(item.key)}
                />
                <span className="small fw-semibold text-dark">{item.label}</span>
              </div>
              <span className={`badge ${checked ? 'text-bg-success' : 'text-bg-secondary'}`}>
                {checked ? 'Uploaded' : 'Pending'}
              </span>
            </label>
          );
        })}
      </div>
    </div>
  );
}