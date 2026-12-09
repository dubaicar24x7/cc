'use client';

export default function StudentNotificationsSection({
  applications = [],
  alertsEnabled,
  savingAlerts,
  onToggleAlerts,
}) {
  return (
    <div className="ud-glass rounded-4 p-3 p-md-4 d-flex flex-column gap-3">
      <div className="d-flex justify-content-between align-items-center">
        <h2 className="h6 fw-bold mb-0">Notifications & Alerts</h2>
        <button
          type="button"
          disabled={savingAlerts}
          onClick={onToggleAlerts}
          className={`btn btn-sm rounded-pill px-3 fw-semibold ${alertsEnabled ? 'btn-success' : 'btn-primary'}`}
        >
          {alertsEnabled ? 'Alerts On' : 'Enable Alerts'}
        </button>
      </div>

      {applications.length === 0 ? (
        <div className="small text-muted py-2">
          No application alerts yet. Alerts status: {alertsEnabled ? 'Enabled' : 'Disabled'}.
        </div>
      ) : (
        <div className="d-flex flex-column gap-2">
          {applications.map((app, i) => (
            <div
              key={app.id || i}
              className="p-2.5 rounded-3 bg-white bg-opacity-75 small d-flex justify-content-between align-items-center"
            >
              <div>
                <div className="fw-bold text-dark">{app.collegeName || app.course || 'Application Update'}</div>
                <div className="text-muted">{app.stream || app.course || ''}</div>
              </div>
              <span className="badge bg-primary-subtle text-primary">{app.status || 'Updated'}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}