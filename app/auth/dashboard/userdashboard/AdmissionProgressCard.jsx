'use client';

import { useMemo } from 'react';

const DEFAULT_STEPS = [
  { key: 'counseling', title: 'Profile & Counseling', date: '' },
  { key: 'documents', title: 'Document Verification', date: '' },
  { key: 'allotment', title: 'College & Seat Allotment', date: '' },
  { key: 'final', title: 'Fee & Final Admission', date: '' },
];

export default function AdmissionProgressCard({
  progressSteps = DEFAULT_STEPS,
  upcomingActivities = [],
  onOpenAdminReview,
}) {
  const steps = useMemo(
    () => (Array.isArray(progressSteps) && progressSteps.length > 0 ? progressSteps : DEFAULT_STEPS),
    [progressSteps]
  );

  const completedCount = useMemo(
    () => steps.filter((s) => s.status === 'done').length,
    [steps]
  );

  const isAdmissionDone = steps.length > 0 && completedCount === steps.length;

  return (
    <div className="d-flex flex-column gap-3">
      <div id="admission-progress" className="ud-card p-3 p-md-4">
        <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
          <h2 className="h6 fw-bold text-dark mb-0">
            <i className="bi bi-bar-chart-fill text-primary me-2"></i>
            Your Admission Progress ({completedCount}/{steps.length})
          </h2>

          <div className="d-flex align-items-center gap-2">
            {isAdmissionDone && (
              <span className="badge rounded-pill bg-success text-white px-2.5 py-1">
                <i className="bi bi-check-circle-fill me-1"></i>
                Admission Done
              </span>
            )}
            {onOpenAdminReview && (
              <button
                type="button"
                onClick={onOpenAdminReview}
                className="btn btn-sm btn-outline-primary rounded-pill px-2.5 py-0.5 small fw-semibold"
              >
                Verify Steps
              </button>
            )}
          </div>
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
                : 'bg-light text-muted border';

            return (
              <div key={step.key || step.title} className="d-flex gap-3 position-relative">
                {!isLast && <span className="ud-step-line"></span>}

                <span
                  className={`rounded-circle d-inline-flex align-items-center justify-content-center flex-shrink-0 position-relative z-1 ${badgeClass}`}
                  style={{ width: 26, height: 26 }}
                >
                  <i
                    className={`bi ${
                      isDone
                        ? 'bi-check-lg'
                        : isActive
                          ? 'bi-dot fs-4'
                          : 'bi-circle small'
                    }`}
                  ></i>
                </span>

                <div className="min-w-0 flex-grow-1">
                  <div className="d-flex align-items-center justify-content-between gap-2">
                    <span
                      className={`small fw-semibold ${
                        step.status === 'pending' ? 'text-muted' : 'text-dark'
                      }`}
                    >
                      {step.title}
                    </span>
                    {isDone && (
                      <span className="badge rounded-pill bg-success-subtle text-success border border-success-subtle">
                        Completed
                      </span>
                    )}
                  </div>

                  {step.date && (
                    <div
                      className={`small ${
                        isActive ? 'text-primary fw-semibold' : 'text-muted'
                      }`}
                    >
                      {step.date}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {upcomingActivities.length > 0 && (
        <div className="ud-card p-3 p-md-4">
          <div className="d-flex align-items-center justify-content-between mb-3">
            <h2 className="h6 fw-bold text-dark mb-0">
              <i className="bi bi-calendar-event-fill text-primary me-2"></i>
              Upcoming Activities
            </h2>
            <a href="#my-applications" className="small fw-semibold text-decoration-none text-primary">
              View All →
            </a>
          </div>

          <div className="d-flex flex-column gap-2">
            {upcomingActivities.map((act) => (
              <div
                key={act.id}
                className="d-flex align-items-center justify-content-between gap-2 p-2 rounded-3 bg-light"
              >
                <div className="d-flex align-items-center gap-2 min-w-0">
                  <span
                    className="rounded-3 bg-white text-primary d-inline-flex align-items-center justify-content-center flex-shrink-0 border"
                    style={{ width: 34, height: 34 }}
                  >
                    <i className={`bi ${act.icon}`}></i>
                  </span>
                  <div className="min-w-0">
                    <div className="small fw-semibold text-dark text-truncate">{act.title}</div>
                    <div className="text-muted text-truncate" style={{ fontSize: '0.75rem' }}>
                      {act.subtitle}
                    </div>
                  </div>
                </div>
                <span className={`badge rounded-pill flex-shrink-0 ${act.dueClass}`}>
                  {act.dueLabel}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}