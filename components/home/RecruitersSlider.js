import './RecruitersSlider.css';

const RECRUITERS = [
  {
    name: 'Google',
    sector: 'Cloud & AI',
    icon: 'bi-google',
    accent: 'linear-gradient(135deg, #2563eb 0%, #06b6d4 100%)',
    tint: 'linear-gradient(135deg, rgba(37, 99, 235, 0.14) 0%, rgba(6, 182, 212, 0.08) 100%)',
  },
  {
    name: 'Microsoft',
    sector: 'Enterprise & Cloud',
    icon: 'bi-microsoft',
    accent: 'linear-gradient(135deg, #0284c7 0%, #2563eb 100%)',
    tint: 'linear-gradient(135deg, rgba(2, 132, 199, 0.14) 0%, rgba(37, 99, 235, 0.07) 100%)',
  },
  {
    name: 'Apple',
    sector: 'Systems & Design',
    icon: 'bi-apple',
    accent: 'linear-gradient(135deg, #475569 0%, #0f172a 100%)',
    tint: 'linear-gradient(135deg, rgba(100, 116, 139, 0.14) 0%, rgba(15, 23, 42, 0.06) 100%)',
  },
  {
    name: 'Amazon',
    sector: 'AWS & Commerce',
    icon: 'bi-box-seam-fill',
    accent: 'linear-gradient(135deg, #f97316 0%, #eab308 100%)',
    tint: 'linear-gradient(135deg, rgba(249, 115, 22, 0.15) 0%, rgba(234, 179, 8, 0.08) 100%)',
  },
  {
    name: 'Meta',
    sector: 'Social & AI Labs',
    icon: 'bi-meta',
    accent: 'linear-gradient(135deg, #4f46e5 0%, #ec4899 100%)',
    tint: 'linear-gradient(135deg, rgba(79, 70, 229, 0.14) 0%, rgba(236, 72, 153, 0.08) 100%)',
  },
  {
    name: 'Goldman Sachs',
    sector: 'Investment Banking',
    icon: 'bi-bank2',
    accent: 'linear-gradient(135deg, #0d9488 0%, #2563eb 100%)',
    tint: 'linear-gradient(135deg, rgba(13, 148, 136, 0.14) 0%, rgba(37, 99, 235, 0.08) 100%)',
  },
  {
    name: 'McKinsey & Co.',
    sector: 'Strategy Consulting',
    icon: 'bi-briefcase-fill',
    accent: 'linear-gradient(135deg, #7c3aed 0%, #2563eb 100%)',
    tint: 'linear-gradient(135deg, rgba(124, 58, 237, 0.14) 0%, rgba(37, 99, 235, 0.08) 100%)',
  },
  {
    name: 'BCG',
    sector: 'Business Advisory',
    icon: 'bi-bar-chart-line-fill',
    accent: 'linear-gradient(135deg, #16a34a 0%, #0d9488 100%)',
    tint: 'linear-gradient(135deg, rgba(22, 163, 74, 0.15) 0%, rgba(13, 148, 136, 0.08) 100%)',
  },
  {
    name: 'Qualcomm',
    sector: '5G & Chipsets',
    icon: 'bi-cpu-fill',
    accent: 'linear-gradient(135deg, #2563eb 0%, #6366f1 100%)',
    tint: 'linear-gradient(135deg, rgba(37, 99, 235, 0.14) 0%, rgba(99, 102, 241, 0.08) 100%)',
  },
  {
    name: 'NVIDIA',
    sector: 'GPU & AI Computing',
    icon: 'bi-gpu-card',
    accent: 'linear-gradient(135deg, #15803d 0%, #65a30d 100%)',
    tint: 'linear-gradient(135deg, rgba(21, 128, 61, 0.16) 0%, rgba(101, 163, 13, 0.08) 100%)',
  },
  {
    name: 'Morgan Stanley',
    sector: 'Global Wealth & Markets',
    icon: 'bi-graph-up-arrow',
    accent: 'linear-gradient(135deg, #0369a1 0%, #7c3aed 100%)',
    tint: 'linear-gradient(135deg, rgba(3, 105, 161, 0.14) 0%, rgba(124, 58, 237, 0.08) 100%)',
  },
  {
    name: 'Uber',
    sector: 'Tech & Operations',
    icon: 'bi-car-front-fill',
    accent: 'linear-gradient(135deg, #0f172a 0%, #f97316 100%)',
    tint: 'linear-gradient(135deg, rgba(15, 23, 42, 0.12) 0%, rgba(249, 115, 22, 0.09) 100%)',
  },
  {
    name: 'Atlassian',
    sector: 'Product & Cloud',
    icon: 'bi-kanban-fill',
    accent: 'linear-gradient(135deg, #2563eb 0%, #38bdf8 100%)',
    tint: 'linear-gradient(135deg, rgba(37, 99, 235, 0.14) 0%, rgba(56, 189, 248, 0.08) 100%)',
  },
  {
    name: 'Tata Sons',
    sector: 'Enterprise & Core',
    icon: 'bi-buildings-fill',
    accent: 'linear-gradient(135deg, #1d4ed8 0%, #0ea5e9 100%)',
    tint: 'linear-gradient(135deg, rgba(29, 78, 216, 0.14) 0%, rgba(14, 165, 233, 0.08) 100%)',
  },
  {
    name: 'Deloitte',
    sector: 'Consulting & Risk',
    icon: 'bi-shield-check',
    accent: 'linear-gradient(135deg, #16a34a 0%, #22c55e 100%)',
    tint: 'linear-gradient(135deg, rgba(22, 163, 74, 0.15) 0%, rgba(34, 197, 94, 0.08) 100%)',
  },
  {
    name: 'Bain & Co.',
    sector: 'Management Consulting',
    icon: 'bi-award-fill',
    accent: 'linear-gradient(135deg, #dc2626 0%, #f97316 100%)',
    tint: 'linear-gradient(135deg, rgba(220, 38, 38, 0.14) 0%, rgba(249, 115, 22, 0.08) 100%)',
  },
];

export default function RecruitersSlider() {
  const doubledList = [...RECRUITERS, ...RECRUITERS];

  return (
    <section className="recruiters-slider-section" data-anim="fade-up">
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
                    style={{
                      '--card-accent': item.accent,
                      '--card-tint': item.tint,
                    }}
                  >
                    <div className="recruiter-card-inner">
                      <span
                        className="recruiter-icon-box"
                        style={{ background: item.accent }}
                      >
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