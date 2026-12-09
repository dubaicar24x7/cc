'use client';

export default function AdmissionProgressCard({ progressSteps, upcomingActivities }) {
  return (
    <div className="d-flex flex-column gap-3">
      <div id="admission-progress" className="ud-card p-3 p-md-4">
        <h2 className="h6 fw-bold text-dark mb-3">
          <i className="bi bi-bar-chart-fill text-primary me-2"></i>
          Your Admission Progress
        </h2>

        <div className="d-flex flex-column gap-3">
          {progressSteps.map((step, idx) => {
            const isLast = idx === progressSteps.length - 1;
            const badgeClass =
              step.status === 'done'
                ? 'bg-success text-white'
                : step.status === 'active'
                  ? 'bg-primary text-white'
                  : 'bg-light text-muted border';

            return (
              <div key={step.title} className="d-flex gap-3 position-relative">
                {!isLast && <span className="ud-step-line"></span>}

                <span
                  className={`rounded-circle d-inline-flex align-items-center justify-content-center flex-shrink-0 position-relative z-1 ${badgeClass}`}
                  style={{ width: 26, height: 26 }}
                >
                  <i
                    className={`bi ${
                      step.status === 'done'
                        ? 'bi-check-lg'
                        : step.status === 'active'
                          ? 'bi-dot fs-4'
                          : 'bi-circle small'
                    }`}
                  ></i>
                </span>

                <div className="min-w-0">
                  <div
                    className={`small fw-semibold ${
                      step.status === 'pending' ? 'text-muted' : 'text-dark'
                    }`}
                  >
                    {step.title}
                  </div>
                  {step.date && (
                    <div
                      className={`small ${
                        step.status === 'active' ? 'text-primary fw-semibold' : 'text-muted'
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
    </div>
  );
}