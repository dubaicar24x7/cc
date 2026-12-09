'use client';

export default function AdmissionStatusSection({
  progressSteps,
  upcomingActivities,
  onOpenApplications,
}) {
  return (
    <div className="d-flex flex-column gap-3">
      <div className="ud-glass rounded-4 p-3 p-md-4">
        <h2 className="h6 fw-bold text-dark mb-3">Admission Progress</h2>

        <div className="d-flex flex-column gap-3">
          {progressSteps.map((step, idx) => {
            const isLast = idx === progressSteps.length - 1;
            const badgeClass =
              step.status === 'done'
                ? 'bg-success text-white'
                : step.status === 'active'
                  ? 'bg-primary text-white'
                  : 'bg-white text-muted border';

            return (
              <div key={step.title} className="d-flex gap-3 position-relative">
                {!isLast && <span className="ud-step-line"></span>}
                <span
                  className={`rounded-circle d-inline-flex align-items-center justify-content-center flex-shrink-0 position-relative z-1 ${badgeClass}`}
                  style={{ width: 26, height: 26 }}
                >
                  <i className={`bi ${step.status === 'done' ? 'bi-check-lg' : 'bi-dot fs-4'}`}></i>
                </span>
                <div className="min-w-0">
                  <div className="small fw-semibold text-dark">{step.title}</div>
                  {step.date && <div className="small text-muted">{step.date}</div>}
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
            <button type="button" onClick={onOpenApplications} className="btn btn-link p-0 small fw-semibold text-decoration-none">
              View All
            </button>
          )}
        </div>

        {upcomingActivities.length === 0 ? (
          <div className="small text-muted">No records found.</div>
        ) : (
          <div className="d-flex flex-column gap-2">
            {upcomingActivities.map((act) => (
              <div key={act.id} className="d-flex align-items-center justify-content-between gap-2 p-2 rounded-3 bg-white bg-opacity-75">
                <div className="min-w-0">
                  <div className="small fw-semibold text-dark text-truncate">{act.title}</div>
                  <div className="text-muted text-truncate" style={{ fontSize: '0.75rem' }}>{act.subtitle}</div>
                </div>
                <span className={`badge rounded-pill flex-shrink-0 ${act.dueClass}`}>{act.dueLabel}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}