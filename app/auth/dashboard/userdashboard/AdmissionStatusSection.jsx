'use client';

import { useMemo } from 'react';
import { getAdmissionSummary } from '@/services/admissionSteps';

export default function AdmissionStatusSection({
  progressSteps,
  upcomingActivities = [],
  onOpenApplications,
}) {
  const { steps, doneCount, total, percent, isFinalized } = useMemo(
    () => getAdmissionSummary(progressSteps),
    [progressSteps]
  );

  return (
    <div className="d-flex flex-column gap-3">
      <div className="ud-glass rounded-4 p-3 p-md-4">
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
          <div>
            <h2 className="h6 fw-bold text-dark mb-0">Admission Progress</h2>
            <small className="text-muted">
              {doneCount} of {total} steps completed ({percent}%)
            </small>
          </div>

          {isFinalized ? (
            <span className="badge rounded-pill bg-success text-white px-3 py-1.5">
              <i className="bi bi-patch-check-fill me-1" />
              Admission Finalized
            </span>
          ) : (
            <span className="badge rounded-pill bg-primary-subtle text-primary px-3 py-1.5">
              In Progress
            </span>
          )}
        </div>

        <div className="progress rounded-pill mb-3" style={{ height: 8 }}>
          <div
            className={`progress-bar ${isFinalized ? 'bg-success' : 'bg-primary'}`}
            role="progressbar"
            style={{ width: `${percent}%` }}
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
          />
        </div>

        <div className="d-flex flex-column gap-3">
          {steps.map((step, idx) => {
            const isLast = idx === steps.length - 1;
            const isDone = step.status === 'done';
            const isActive = step.status === 'active';

            const badgeClass = isDone
              ? 'bg-success text-white'
              : isActive
                ? 'bg-primary text-white'
                : 'bg-white text-muted border';

            return (
              <div key={step.key} className="d-flex gap-3 position-relative">
                {!isLast && <span className="ud-step-line" />}

                <span
                  className={`rounded-circle d-inline-flex align-items-center justify-content-center flex-shrink-0 position-relative z-1 ${badgeClass}`}
                  style={{ width: 28, height: 28 }}
                >
                  <i
                    className={`bi ${
                      isDone ? 'bi-check-lg' : isActive ? 'bi-dot fs-4' : 'bi-circle small'
                    }`}
                  />
                </span>

                <div className="min-w-0 flex-grow-1">
                  <div className="d-flex align-items-center justify-content-between gap-2">
                    <span
                      className={`small fw-semibold ${
                        step.status === 'pending' ? 'text-muted' : 'text-dark'
                      }`}
                    >
                      {idx + 1}. {step.title}
                    </span>

                    {isDone && (
                      <span className="badge rounded-pill bg-success-subtle text-success border border-success-subtle">
                        <i className="bi bi-check2 me-1" />
                        Done
                      </span>
                    )}
                  </div>

                  {step.date && (
                    <div
                      className={`small ${
                        isActive ? 'text-primary fw-semibold' : 'text-muted'
                      }`}
                    >
                      {isDone ? `Verified • ${step.date}` : step.date}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="ud-glass rounded-4 p-3 p-md-4">
        <div className="d-flex align-items-center justify-content-between mb-3">
          <h2 className="h6 fw-bold text-dark mb-0">Recent Applications</h2>
          {onOpenApplications && (
            <button
              type="button"
              onClick={onOpenApplications}
              className="btn btn-link p-0 small fw-semibold text-decoration-none"
            >
              View All
            </button>
          )}
        </div>

        {upcomingActivities.length === 0 ? (
          <div className="small text-muted">No records found.</div>
        ) : (
          <div className="d-flex flex-column gap-2">
            {upcomingActivities.map((act) => (
              <div
                key={act.id}
                className="d-flex align-items-center justify-content-between gap-2 p-2.5 rounded-3 bg-white bg-opacity-75"
              >
                <div className="min-w-0">
                  <div className="small fw-semibold text-dark text-truncate">{act.title}</div>
                  <div className="text-muted text-truncate" style={{ fontSize: '0.75rem' }}>
                    {act.subtitle}
                  </div>
                </div>
                <span className={`badge rounded-pill flex-shrink-0 ${act.dueClass}`}>
                  {act.dueLabel}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}