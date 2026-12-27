'use client';
import Link from 'next/link';

const STEPS = [
  { step: '01', side: 'left', color: '#0b2545', cardBg: '#e2e8f0', border: '#94a3b8', icon: 'bi-compass-fill', title: 'Discover Your Goals', desc: 'Share interests, academic profile, budget & course.' },
  { step: '02', side: 'right', color: '#1d4ed8', cardBg: '#dbeafe', border: '#60a5fa', icon: 'bi-people-fill', title: 'Get Expert Guidance', desc: '1-on-1 counseling & verified college shortlist.' },
  { step: '03', side: 'left', color: '#d97706', cardBg: '#fef3c7', border: '#fbbf24', icon: 'bi-columns-gap', title: 'Choose Your College', desc: 'Compare fees, scholarships, cutoffs & placements.' },
  { step: '04', side: 'right', color: '#15803d', cardBg: '#dcfce7', border: '#4ade80', icon: 'bi-patch-check-fill', title: 'Secure Admission', desc: 'Forms, documents & final seat confirmation.' },
];

export default function AdmissionJourneySection() {
  return (
    <section id="admission-journey" className="py-5 aj-sec">
      <div className="container">
        <div className="text-center mb-4">
          <h2 className="h4 fw-bold mb-1" style={{ color: '#0b2545' }}>Your Admission Journey</h2>
          <p className="small text-secondary mb-0">4 clear steps to seat allotment</p>
        </div>

        <div className="aj-tl">
          {STEPS.map((s) => (
            <div key={s.step} className={`aj-row ${s.side}`} style={{ '--c': s.color, '--bg': s.cardBg, '--bd': s.border }}>
              <span className="aj-dot"><i className={`bi ${s.icon}`} /></span>
              <div className="aj-card">
                <span className="aj-tag">STEP {s.step}</span>
                <h3 className="h6 fw-bold mt-2 mb-1" style={{ color: '#0b2545' }}>{s.title}</h3>
                <p className="small text-dark mb-0">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="aj-cta mt-4 d-flex flex-wrap justify-content-between align-items-center gap-2">
          <span className="small text-white fw-semibold">Ready to start Step 01?</span>
          <Link href="/counseling" className="btn btn-sm fw-bold rounded-pill px-3" style={{ backgroundColor: '#f59e0b', color: '#0b2545', border: '1px solid #d97706' }}>
            Start Free Counseling →
          </Link>
        </div>
      </div>

      <style jsx>{`
        .aj-sec { background-color: #ffffff; border-block: 1px solid #e2e8f0; }
        .aj-tl { position: relative; max-width: 860px; margin: 0 auto; display: grid; gap: 18px; }
        .aj-tl::before { content: ''; position: absolute; left: 18px; top: 10px; bottom: 10px; width: 3px; background-color: #cbd5e1; }
        .aj-row { position: relative; display: grid; grid-template-columns: 38px 1fr; gap: 14px; align-items: center; }
        .aj-dot { width: 40px; height: 40px; border-radius: 50%; background-color: var(--c); color: #fff; border: 3px solid #fff; display: grid; place-items: center; z-index: 1; }
        .aj-card { background-color: var(--bg); border: 1px solid var(--bd); border-left: 5px solid var(--c); border-radius: 14px; padding: 14px 16px; }
        .aj-tag { font-size: 0.7rem; font-weight: 800; color: #fff; background-color: var(--c); padding: 3px 9px; border-radius: 999px; }
        .aj-cta { max-width: 860px; margin: 0 auto; background-color: #0b2545; border: 1px solid #1e3a5f; padding: 14px 18px; border-radius: 14px; }
        @media (min-width: 992px) {
          .aj-tl::before { left: 50%; transform: translateX(-50%); }
          .aj-row { grid-template-columns: 1fr 46px 1fr; }
          .aj-dot { grid-column: 2; justify-self: center; }
          .aj-row.left .aj-card { grid-column: 1; grid-row: 1; border-left: 1px solid var(--bd); border-right: 5px solid var(--c); }
          .aj-row.right .aj-card { grid-column: 3; grid-row: 1; }
        }
      `}</style>
    </section>
  );
}