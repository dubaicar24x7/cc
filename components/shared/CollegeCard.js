import Link from 'next/link';
import './CollegeCard.css';

export default function CollegeCard({ college }) {
  return (
    <div className="college-glass-card h-100 d-flex flex-column">
      <div className="college-banner-box d-flex align-items-end p-3">
        {college.image ? (
          <img
            src={college.image}
            alt={college.name}
            className="college-banner-img position-absolute top-0 start-0"
          />
        ) : (
          <div className="position-relative z-1 text-white">
            <div className="small opacity-75">{college.stream}</div>
            <div className="fw-bold fs-5">{college.city}, {college.state}</div>
          </div>
        )}
        <span className="glass-chip position-relative z-1 ms-auto">
          {college.badge || 'UGC Approved'}
        </span>
      </div>

      <div className="p-4 d-flex flex-column flex-grow-1">
        <h5 className="fw-bold mb-1 text-dark">{college.name}</h5>
        <p className="small text-muted mb-3">
          <i className="bi bi-geo-alt-fill text-primary me-1"></i>
          {college.city}, {college.state} • <span className="fw-medium">{college.stream}</span>
        </p>

        <div className="row g-2 text-center mb-3">
          <div className="col-6">
            <div className="p-2 rounded-3 bg-white bg-opacity-75 border">
              <div className="small text-muted">Highest Pkg</div>
              <div className="fw-bold text-primary">{college.highestPackage}</div>
            </div>
          </div>
          <div className="col-6">
            <div className="p-2 rounded-3 bg-white bg-opacity-75 border">
              <div className="small text-muted">Avg Pkg</div>
              <div className="fw-bold text-dark">{college.avgPackage}</div>
            </div>
          </div>
        </div>

        <div className="small mb-3">
          <div className="d-flex justify-content-between py-1 border-bottom">
            <span className="text-muted">Annual Fee:</span>
            <span className="fw-semibold">{college.annualFee}</span>
          </div>
          <div className="d-flex justify-content-between py-1">
            <span className="text-muted">Scholarship:</span>
            <span className="fw-semibold text-success">{college.scholarship}</span>
          </div>
        </div>

        <div className="mt-auto d-flex gap-2 pt-2">
          <Link
            href={`/#helpdesk`}
            className="btn btn-iridescent btn-sm rounded-pill flex-grow-1 py-2"
          >
            Apply / Counseling
          </Link>
          <Link
            href="/compare"
            className="btn btn-outline-secondary btn-sm rounded-pill px-3 py-2"
          >
            Compare
          </Link>
        </div>
      </div>
    </div>
  );
}