'use client';

import { useEffect, useMemo, useState } from 'react';
import { ref, update } from 'firebase/database';
import { toast } from 'sonner';
import { db } from '@/services/firebase';
import {
  formatShortDate,
  getAdmissionSummary,
  normalizeAdmissionSteps,
} from '@/services/admissionSteps';

function resolveTargetPath(record, dbPath) {
  if (dbPath) return dbPath;
  if (record?.dbPath) return record.dbPath;
  if (record?._collection && record?.id) return `${record._collection}/${record.id}`;
  if (record?.uid && !record?.id) return `users/${record.uid}`;
  if (record?.id) return `leads/${record.id}`;
  return '';
}

export default function AdminAdmissionStepsModal({
  record,
  dbPath,
  onClose,
  onSaved,
}) {
  const [steps, setSteps] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!record) return;
    setSteps(normalizeAdmissionSteps(record.admissionSteps));
  }, [record]);

  const { doneCount, total, percent, isFinalized } = useMemo(
    () => getAdmissionSummary(steps),
    [steps]
  );

  if (!record) return null;

  function applyCompletionState(sourceSteps, markAllDone = false) {
    const today = formatShortDate();
    const mapped = sourceSteps.map((s) =>
      markAllDone
        ? { ...s, status: 'done', date: s.date || today }
        : s
    );

    if (markAllDone) return mapped;

    const firstPendingIdx = mapped.findIndex((s) => s.status !== 'done');
    return mapped.map((s, i) =>
      s.status === 'done'
        ? s
        : { ...s, status: i === firstPendingIdx ? 'active' : 'pending' }
    );
  }

  function toggleStep(idx) {
    const today = formatShortDate();
    setSteps((prev) => {
      const toggled = prev.map((s, i) => {
        if (i !== idx) return s;
        const nextDone = s.status !== 'done';
        return {
          ...s,
          status: nextDone ? 'done' : 'pending',
          date: nextDone ? s.date || today : '',
        };
      });
      return applyCompletionState(toggled, false);
    });
  }

  function handleMarkAll() {
    setSteps((prev) => applyCompletionState(prev, true));
  }

  async function handlePersist(finalize = false) {
    if (saving) return;
    setSaving(true);

    const nextSteps = applyCompletionState(steps, finalize);
    const summary = getAdmissionSummary(nextSteps);
    const nextStatus = summary.isFinalized ? 'Admission Finalized' : 'In Progress';
    const targetPath = resolveTargetPath(record, dbPath);

    try {
      if (!db || !targetPath) {
        throw new Error('Missing database reference or target path.');
      }

      const payload = {
        admissionSteps: nextSteps,
        admissionCompleted: summary.isFinalized,
        status: nextStatus,
        updatedAt: Date.now(),
      };

      await update(ref(db, targetPath), payload);

      // Keep student's own profile node in sync if record has uid
      if (record.uid && targetPath !== `users/${record.uid}`) {
        try {
          await update(ref(db, `users/${record.uid}`), {
            admissionSteps: nextSteps,
            admissionCompleted: summary.isFinalized,
            updatedAt: Date.now(),
          });
        } catch {}
      }

      setSteps(nextSteps);
      onSaved?.({ ...record, ...payload });
      toast.success(
        summary.isFinalized
          ? 'All steps verified & admission finalized!'
          : `Saved ${summary.doneCount}/${summary.total} steps.`
      );
      onClose?.();
    } catch (err) {
      toast.error(err?.message || 'Permission denied or save failed');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="modal fade show d-block"
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      style={{
        backgroundColor: 'rgba(15, 23, 42, 0.5)',
        backdropFilter: 'blur(4px)',
        zIndex: 1090,
      }}
      onClick={() => !saving && onClose?.()}
    >
      <div
        className="modal-dialog modal-dialog-centered"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-content border-0 rounded-4 overflow-hidden shadow-lg">
          <div className="px-4 py-3 border-bottom bg-light">
            <div className="d-flex align-items-center justify-content-between gap-2">
              <div>
                <h3 className="h6 fw-bold mb-0 text-dark">
                  Verify &amp; Finalize Admission
                </h3>
                <small className="text-muted">
                  {record.name || 'Student'} {record.email ? `• ${record.email}` : ''}
                </small>
              </div>
              <button
                type="button"
                disabled={saving}
                onClick={onClose}
                className="btn-close"
                aria-label="Close"
              />
            </div>

            <div className="d-flex align-items-center justify-content-between small mt-2">
              <span className="fw-semibold text-secondary">
                Progress: {doneCount}/{total} Steps ({percent}%)
              </span>
              {isFinalized && (
                <span className="badge rounded-pill bg-success text-white">
                  Ready / Finalized
                </span>
              )}
            </div>
            <div className="progress rounded-pill mt-1" style={{ height: 6 }}>
              <div
                className={`progress-bar ${isFinalized ? 'bg-success' : 'bg-primary'}`}
                style={{ width: `${percent}%` }}
              />
            </div>
          </div>

          <div className="modal-body p-3 p-md-4 d-flex flex-column gap-2">
            {steps.map((step, idx) => {
              const checked = step.status === 'done';
              return (
                <label
                  key={step.key}
                  className={`p-3 rounded-3 border d-flex align-items-center justify-content-between gap-3 ${
                    checked ? 'bg-success-subtle border-success-subtle' : 'bg-white'
                  }`}
                  style={{ cursor: 'pointer' }}
                >
                  <div className="d-flex align-items-center gap-3 min-w-0">
                    <input
                      type="checkbox"
                      className="form-check-input mt-0"
                      checked={checked}
                      disabled={saving}
                      onChange={() => toggleStep(idx)}
                    />
                    <div className="min-w-0">
                      <div className="small fw-bold text-dark">
                        {idx + 1}. {step.title}
                      </div>
                      <div className="small text-muted">
                        {checked
                          ? `Verified${step.date ? ` • ${step.date}` : ''}`
                          : step.status === 'active'
                            ? 'Current active step'
                            : 'Pending verification'}
                      </div>
                    </div>
                  </div>

                  <span
                    className={`badge rounded-pill flex-shrink-0 ${
                      checked ? 'bg-success text-white' : 'bg-light text-secondary border'
                    }`}
                  >
                    {checked ? '✓ Done' : 'Pending'}
                  </span>
                </label>
              );
            })}
          </div>

          <div className="modal-footer bg-light border-top px-4 py-2.5 d-flex flex-wrap justify-content-between gap-2">
            <button
              type="button"
              disabled={saving || isFinalized}
              onClick={handleMarkAll}
              className="btn btn-sm btn-outline-success rounded-pill px-3 fw-semibold"
            >
              Tick All Steps
            </button>

            <div className="d-flex gap-2">
              <button
                type="button"
                disabled={saving}
                onClick={() => handlePersist(false)}
                className="btn btn-sm btn-outline-primary rounded-pill px-3 fw-semibold"
              >
                {saving ? 'Saving...' : 'Save Steps'}
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => handlePersist(true)}
                className="btn btn-sm btn-success rounded-pill px-3 fw-semibold text-white"
              >
                {saving ? 'Finalizing...' : 'Final Admission'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}