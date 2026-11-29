import Link from 'next/link';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="glass-footer pt-5 pb-4 mt-5">
      <div className="container">
        <div className="row g-4 pb-4 border-bottom border-secondary-subtle">
          <div className="col-lg-4">
            <h5 className="fw-bold mb-2">
              Career<span className="text-gradient-vivid">Counselor</span>
            </h5>
            <p className="text-muted small mb-3">
              Transparent university counseling, real placement comparisons, scholarship guidance, and direct merit admission support across India.
            </p>
            <div className="small text-secondary">
              <div className="mb-1">
                <i className="bi bi-telephone-fill text-primary me-2"></i>
                +91 75001 00206
              </div>
              <div>
                <i className="bi bi-envelope-fill text-primary me-2"></i>
                info@careercounselor.co.in
              </div>
            </div>
          </div>

          <div className="col-6 col-lg-2">
            <h6 className="fw-bold mb-3 small text-uppercase text-secondary">Explore</h6>
            <ul className="list-unstyled">
              <li><Link href="/colleges" className="footer-link">All Colleges</Link></li>
              <li><Link href="/exams" className="footer-link">Exams 2026</Link></li>
              <li><Link href="/compare" className="footer-link">Compare Matrix</Link></li>
              <li><Link href="/predictor" className="footer-link">College Predictor</Link></li>
            </ul>
          </div>

          <div className="col-6 col-lg-3">
            <h6 className="fw-bold mb-3 small text-uppercase text-secondary">Top Streams</h6>
            <ul className="list-unstyled">
              <li><Link href="/colleges?stream=B.Tech%20%2F%20Engineering" className="footer-link">Engineering (B.Tech)</Link></li>
              <li><Link href="/colleges?stream=MBA%20%2F%20PGDM" className="footer-link">Management (MBA)</Link></li>
              <li><Link href="/colleges?stream=MBBS%20%2F%20Pharmacy" className="footer-link">Medical (MBBS)</Link></li>
              <li><Link href="/colleges?stream=BA%20LLB%20%2F%20Law" className="footer-link">Law (LLB)</Link></li>
            </ul>
          </div>

          <div className="col-lg-3">
            <h6 className="fw-bold mb-3 small text-uppercase text-secondary">Quick Counseling Desk</h6>
            <p className="small text-muted mb-3">
              Need immediate help with course fees or eligibility? Book a free session or chat on WhatsApp.
            </p>
            <div className="d-flex flex-wrap gap-2">
              <Link href="/counseling" className="btn btn-iridescent btn-sm rounded-pill px-3 py-2">
                Free Counseling
              </Link>
              <a
                href="https://wa.me/917500100206?text=Hello%20CareerCounselor%2C%20I%20need%20admission%20guidance."
                target="_blank"
                rel="noreferrer"
                className="btn btn-outline-success btn-sm rounded-pill px-3 py-2"
              >
                <i className="bi bi-whatsapp me-1"></i>WhatsApp
              </a>
            </div>
          </div>
        </div>

        <div className="pt-3 d-flex flex-column flex-md-row justify-content-between align-items-center gap-2 small text-muted">
          <div>© {new Date().getFullYear()} CareerCounselor India. All rights reserved.</div>
          <div>DPDP Act 2023 Compliant • 256-Bit Encrypted Inquiries</div>
        </div>
      </div>
    </footer>
  );
}