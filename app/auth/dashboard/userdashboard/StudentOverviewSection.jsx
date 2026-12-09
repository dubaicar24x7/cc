'use client';

import Link from 'next/link';
import { optimizeMediaUrl } from '@/services/cloudinaryUpload';

const QUICK_ACTIONS = [
  { label: 'Eligibility Checker', icon: 'bi-patch-check-fill', tone: 'success', type: 'link', href: '/predictor' },
  { label: 'Scholarship Finder', icon: 'bi-trophy-fill', tone: 'warning', type: 'link', href: '/predictor' },
  { label: 'University Comparison', icon: 'bi-diagram-3-fill', tone: 'info', type: 'link', href: '/compare' },
  { label: 'Apply Online', icon: 'bi-send-fill', tone: 'primary', type: 'link', href: '/colleges' },
  { label: 'Fee Payment', icon: 'bi-credit-card-fill', tone: 'primary', type: 'tab', tab: 'payments' },
  { label: 'Chat Support', icon: 'bi-headset', tone: 'info', type: 'tab', tab: 'chat' },
];

export default function StudentOverviewSection({
  profile,
  collegesCount,
  applicationsCount,
  docsPercent,
  latestStatus,
  recommendedColleges,
  progressSteps = [],
  upcomingActivities = [],
  alertsEnabled,
  savingAlerts,
  onToggleAlerts,
  onSelectTab,
}) {
  const formattedAppsCount = String(applicationsCount).padStart(2, '0');
  const counsellingText = profile?.counsellingLabel || (profile?.counsellingBooked ? 'Booked' : 'Not Booked');

  const kpiCards = [
    {
      key: 'apps',
      title: 'Applications',
      value: formattedAppsCount,
      icon: 'bi-file-earmark-text-fill',
      gradient: 'ud-kpi-indigo',
      actionLabel: 'View Details →',
      onAction: () => onSelectTab('applications'),
    },
    {
      key: 'docs',
      title: 'Documents',
      value: `${docsPercent}%`,
      icon: 'bi-folder-check',
      gradient: 'ud-kpi-teal',
      progress: docsPercent,
    },
    {
      key: 'counselling',
      title: 'Counselling',
      value: counsellingText,
      icon: 'bi-calendar2-check-fill',
      gradient: 'ud-kpi-amber',
      href: '/counseling',
      actionLabel: 'View Schedule →',
    },
    {
      key: 'status',
      title: 'Admission Status',
      value: latestStatus,
      icon: 'bi-check-circle-fill',
      gradient: 'ud-kpi-rose',
      actionLabel: 'Track Now →',
      onAction: () => onSelectTab('status'),
    },
  ];

  return (
    <div className="d-flex flex-column gap-3">
      <div className="ud-hero rounded-4 p-4 text-white shadow-sm d-flex align-items-center justify-content-between gap-3">
        <div className="position-relative z-1">
          <h2 className="h4 fw-bold mb-1">Welcome, {profile?.name}!</h2>
          <p className="small text-white-75 mb-3">
            {profile?.email || ''}
            {profile?.phone ? ` • ${profile.phone}` : ''}
          </p>
          <div className="d-flex flex-wrap gap-2">
            <Link href="/colleges" className="btn btn-warning text-dark fw-semibold rounded-3 px-3 py-2 small">
              Explore Your Options →
            </Link>
            <Link href="/counseling" className="btn btn-light text-dark fw-semibold rounded-3 px-3 py-2 small">
              Book Counselling
            </Link>
          </div>
        </div>

        {profile?.photoURL && (
          <img
            src={optimizeMediaUrl(profile.photoURL, 320)}
            alt={profile.name}
            width={112}
            height={112}
            className="rounded-4 object-fit-cover border border-white border-opacity-50 d-none d-sm-block flex-shrink-0 position-relative z-1"
          />
        )}
      </div>

      <div className="row g-2 g-sm-3">
        {kpiCards.map((card) => (
          <div key={card.key} className="col-6 col-md-3">
            <div className={`ud-kpi ${card.gradient} rounded-4 h-100 p-3 d-flex flex-column justify-content-between gap-2`}>
              <div className="d-flex align-items-center gap-2">
                <span
                  className="rounded-3 bg-white bg-opacity-25 text-white d-inline-flex align-items-center justify-content-center flex-shrink-0"
                  style={{ width: 38, height: 38 }}
                >
                  <i className={`bi ${card.icon}`}></i>
                </span>
                <div className="min-w-0">
                  <div className="small text-white-75 text-truncate">{card.title}</div>
                  <div className="fw-bold text-white fs-5 lh-1 mt-1 text-truncate">{card.value}</div>
                </div>
              </div>

              {typeof card.progress === 'number' && (
                <div className="progress bg-white bg-opacity-25" style={{ height: 6 }}>
                  <div className="progress-bar bg-white" style={{ width: `${card.progress}%` }}></div>
                </div>
              )}

              {card.href && (
                <Link href={card.href} className="small fw-semibold text-white text-decoration-none">
                  {card.actionLabel}
                </Link>
              )}

              {card.onAction && (
                <button
                  type="button"
                  onClick={card.onAction}
                  className="btn btn-link p-0 text-start small fw-semibold text-white text-decoration-none"
                >
                  {card.actionLabel}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="row g-3">
        <div className="col-12 col-xl-8 d-flex flex-column gap-3">
          <div className="ud-glass rounded-4 p-3 p-md-4">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <span className="ud-section-pill rounded-pill px-3 py-1.5 small fw-bold d-inline-flex align-items-center gap-2">
                <i className="bi bi-star-fill text-warning"></i>
                Recommended for You ({collegesCount})
              </span>
              <Link href="/colleges" className="small fw-semibold text-decoration-none">
                View All →
              </Link>
            </div>

            {recommendedColleges.length === 0 ? (
              <div className="text-center py-4 text-muted small">No colleges found in database.</div>
            ) : (
              <div className="row g-3">
                {recommendedColleges.map((c, idx) => (
                  <div key={c.id} className="col-12 col-md-4">
                    <div className="card h-100 border rounded-4 overflow-hidden bg-white bg-opacity-90">
                      <div className="position-relative">
                        {c.image && (
                          <img
                            src={optimizeMediaUrl(c.image, 600)}
                            alt={c.name}
                            className="w-100 object-fit-cover"
                            style={{ height: 124 }}
                          />
                        )}
                        {(c.badge || idx < 3) && (
                          <span
                            className={`badge position-absolute top-0 start-0 m-2 ${
                              idx === 0 ? 'bg-success' : idx === 1 ? 'bg-primary' : 'bg-warning text-dark'
                            }`}
                          >
                            {c.badge || (idx === 0 ? 'Top Rated' : idx === 1 ? 'Popular' : 'Featured')}
                          </span>
                        )}
                      </div>

                      <div className="card-body p-3 d-flex flex-column justify-content-between gap-2">
                        <div>
                          <div className="fw-bold small text-dark">{c.name}</div>
                          {c.location && (
                            <div className="text-muted small mt-1">
                              <i className="bi bi-geo-alt-fill text-danger me-1"></i>
                              {c.location}
                            </div>
                          )}
                          {c.rating && <div className="small text-warning fw-semibold mt-1">★ {c.rating}</div>}
                          <div className="text-muted small mt-1">
                            {[c.stream, c.fees].filter(Boolean).join(' • ')}
                          </div>
                        </div>

                        <Link
                          href={`/colleges/${c.slug || c.id}`}
                          className="btn btn-sm btn-primary rounded-3 w-100 fw-semibold"
                        >
                          View Details →
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="row g-2 g-sm-3">
            {QUICK_ACTIONS.map((item) => {
              const content = (
                <>
                  <span
                    className={`rounded-3 bg-${item.tone}-subtle text-${item.tone} d-inline-flex align-items-center justify-content-center`}
                    style={{ width: 38, height: 38 }}
                  >
                    <i className={`bi ${item.icon}`}></i>
                  </span>
                  <span className="small fw-semibold text-dark lh-sm">{item.label}</span>
                </>
              );

              return (
                <div key={item.label} className="col-6 col-sm-4 col-md-2">
                  {item.type === 'tab' ? (
                    <button
                      type="button"
                      onClick={() => onSelectTab(item.tab)}
                      className="ud-glass rounded-4 h-100 w-100 p-2 p-sm-3 border-0 text-center d-flex flex-column align-items-center justify-content-center gap-2"
                    >
                      {content}
                    </button>
                  ) : (
                    <Link
                      href={item.href}
                      className="ud-glass rounded-4 h-100 p-2 p-sm-3 text-decoration-none text-center d-flex flex-column align-items-center justify-content-center gap-2"
                    >
                      {content}
                    </Link>
                  )}
                </div>
              );
            })}
          </div>

          <div className="ud-glass rounded-4 p-3 px-md-4 d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-2">
            <div>
              <div className="fw-bold small text-dark">Stay Updated!</div>
              <div className="small text-muted">Get the latest admission alerts, deadlines and career tips.</div>
            </div>
            <button
              type="button"
              disabled={savingAlerts}
              onClick={onToggleAlerts}
              className={`btn btn-sm rounded-3 px-3 py-2 fw-semibold text-nowrap ${
                alertsEnabled ? 'btn-success' : 'btn-primary'
              }`}
            >
              {alertsEnabled ? 'Notifications Enabled' : 'Enable Notifications →'}
            </button>
          </div>
        </div>

        <div className="col-12 col-xl-4 d-flex flex-column gap-3">
          <div className="ud-glass rounded-4 p-3 p-md-4">
            <span className="ud-section-pill rounded-pill px-3 py-1.5 small fw-bold d-inline-block mb-3">
              Your Admission Progress
            </span>
            <div className="d-flex flex-column gap-3">
              {progressSteps.map((step, index) => {
                const isLast = index === progressSteps.length - 1;
                return (
                  <div key={step.title} className="position-relative d-flex align-items-start gap-3">
                    {!isLast && <span className="ud-step-line"></span>}
                    <span
                      className={`rounded-circle d-inline-flex align-items-center justify-content-center flex-shrink-0 mt-1 ${
                        step.status === 'done'
                          ? 'bg-success text-white'
                          : step.status === 'active'
                          ? 'bg-primary text-white'
                          : 'bg-light border text-muted'
                      }`}
                      style={{ width: 24, height: 24, zIndex: 1 }}
                    >
                      <i
                        className={`bi ${
                          step.status === 'done'
                            ? 'bi-check-lg small'
                            : step.status === 'active'
                            ? 'bi-dot fs-4'
                            : 'bi-circle small'
                        }`}
                      ></i>
                    </span>
                    <div className="min-w-0">
                      <div className="small fw-bold text-dark">{step.title}</div>
                      {step.date && (
                        <div className={`small ${step.status === 'active' ? 'text-primary fw-semibold' : 'text-muted'}`}>
                          {step.date}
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
              <span className="ud-section-pill rounded-pill px-3 py-1.5 small fw-bold d-inline-block">
                Upcoming Activities
              </span>
              <button
                type="button"
                onClick={() => onSelectTab('applications')}
                className="btn btn-link p-0 small fw-semibold text-decoration-none"
              >
                View All →
              </button>
            </div>

            {upcomingActivities.length === 0 ? (
              <div className="small text-muted py-2">No activities available yet.</div>
            ) : (
              <div className="d-flex flex-column gap-3">
                {upcomingActivities.map((act) => (
                  <div key={act.id} className="d-flex align-items-start justify-content-between gap-2">
                    <div className="d-flex align-items-start gap-2 min-w-0">
                      {act.icon && <i className={`bi ${act.icon} mt-1 flex-shrink-0`}></i>}
                      <div className="min-w-0">
                        <div className="small fw-bold text-dark text-truncate">{act.title}</div>
                        {act.subtitle && <div className="small text-muted text-truncate">{act.subtitle}</div>}
                      </div>
                    </div>
                    {act.dueLabel && (
                      <span className={`badge rounded-pill px-2 py-1 flex-shrink-0 ${act.dueClass}`}>
                        {act.dueLabel}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}