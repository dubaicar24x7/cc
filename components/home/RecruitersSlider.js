import './RecruitersSlider.css';

const RECRUITERS = [
  { name: 'Google', sector: 'Cloud & AI', icon: 'bi-google', color: '#2563eb' },
  { name: 'Microsoft', sector: 'Enterprise & Cloud', icon: 'bi-microsoft', color: '#0284c7' },
  { name: 'Apple', sector: 'Systems & Design', icon: 'bi-apple', color: '#334155' },
  { name: 'Amazon', sector: 'AWS & Commerce', icon: 'bi-box-seam-fill', color: '#ea580c' },
  { name: 'Meta', sector: 'Social & AI Labs', icon: 'bi-meta', color: '#4f46e5' },
  { name: 'Goldman Sachs', sector: 'Investment Banking', icon: 'bi-bank2', color: '#0d9488' },
  { name: 'McKinsey & Co.', sector: 'Strategy Consulting', icon: 'bi-briefcase-fill', color: '#7c3aed' },
  { name: 'BCG', sector: 'Business Advisory', icon: 'bi-bar-chart-line-fill', color: '#16a34a' },
  { name: 'Qualcomm', sector: '5G & Chipsets', icon: 'bi-cpu-fill', color: '#1d4ed8' },
  { name: 'NVIDIA', sector: 'GPU & AI Computing', icon: 'bi-gpu-card', color: '#15803d' },
  { name: 'Morgan Stanley', sector: 'Global Wealth & Markets', icon: 'bi-graph-up-arrow', color: '#0369a1' },
  { name: 'Uber', sector: 'Tech & Operations', icon: 'bi-car-front-fill', color: '#0f172a' },
  { name: 'Atlassian', sector: 'Product & Cloud', icon: 'bi-kanban-fill', color: '#2563eb' },
  { name: 'Tata Sons', sector: 'Enterprise & Core', icon: 'bi-buildings-fill', color: '#1e40af' },
  { name: 'Deloitte', sector: 'Consulting & Risk', icon: 'bi-shield-check', color: '#16a34a' },
  { name: 'Bain & Co.', sector: 'Management Consulting', icon: 'bi-award-fill', color: '#dc2626' },
];

export default function RecruitersSlider() {
  const doubledList = [...RECRUITERS, ...RECRUITERS];

  return (
    <section className="recruiters-slider-section">
      <div className="container-fluid px-0">
        <div className="recruiters-fluid-shell">
          <div className="container-fluid px-3 px-md-5">
            <div className="recruiters-header-row">
              <span className="recruiters-kicker">
                <i className="bi bi-star-fill text-warning"></i>
                Top Fortune 500 Recruiters Hiring from Partner Colleges
              </span>
              <span className="recruiters-stat-pill">900+ Annual Corporate Drives</span>
            </div>

            <div className="recruiters-viewport">
              <div className="recruiters-track">
                {doubledList.map((item, idx) => (
                  <div
                    key={`${item.name}-${idx}`}
                    className="recruiter-color-card"
                    style={{ '--card-color': item.color }}
                  >
                    <div className="recruiter-card-inner">
                      <span className="recruiter-icon-box">
                        <i className={`bi ${item.icon}`}></i>
                      </span>
                      <div className="min-w-0">
                        <div className="recruiter-title" title={item.name}>
                          {item.name}
                        </div>
                        <div className="recruiter-tag">{item.sector}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}