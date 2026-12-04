'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import './Footer.css';

export default function Footer() {
  const pathname = usePathname();
  const [year, setYear] = useState(2026);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  if (pathname?.startsWith('/auth/dashboard')) {
    return null;
  }

  return (
    <footer className="glass-footer pt-5 pb-4 mt-5">
      <div className="container footer-inner">
        <div className="row g-4 pb-4 footer-divider">
          {/* Brand & Contact */}
          <div className="col-lg-4">
            <h4 className="fw-bold mb-2 text-white" style={{ letterSpacing: '-0.4px' }}>
              Career<span className="footer-brand-gradient">Counselor</span>
            </h4>
            <p className="small mb-3" style={{ color: '#94a3b8', lineHeight: 1.65 }}>
              Transparent university counseling, real placement comparisons, scholarship guidance, and direct merit admission support across India.
            </p>
            <div className="d-flex flex-column align-items-start gap-2">
              <a href="tel:+917500100206" className="footer-contact-pill">
                <i className="bi bi-telephone-fill" style={{ color: '#38bdf8' }}></i>
                +91 75001 00206
              </a>
              <a href="mailto:info@careercounselor.co.in" className="footer-contact-pill">
                <i className="bi bi-envelope-fill" style={{ color: '#fb923c' }}></i>
                info@careercounselor.co.in
              </a>
            </div>
          </div>

          {/* Explore Links */}
          <div className="col-6 col-lg-2">
            <h6 className="footer-heading">Explore</h6>
            <ul className="list-unstyled mb-0">
              <li><Link href="/colleges" className="footer-link">All Colleges</Link></li>
              <li><Link href="/exams" className="footer-link">Exams 2026</Link></li>
              <li><Link href="/compare" className="footer-link">Compare Matrix</Link></li>
              <li><Link href="/predictor" className="footer-link">College Predictor</Link></li>
            </ul>
          </div>

          {/* Top Streams */}
          <div className="col-6 col-lg-3">
            <h6 className="footer-heading">Top Streams</h6>
            <ul className="list-unstyled mb-0">
              <li><Link href="/colleges?stream=B.Tech%20%2F%20Engineering" className="footer-link">Engineering (B.Tech)</Link></li>
              <li><Link href="/colleges?stream=MBA%20%2F%20PGDM" className="footer-link">Management (MBA)</Link></li>
              <li><Link href="/colleges?stream=MBBS%20%2F%20Pharmacy" className="footer-link">Medical (MBBS)</Link></li>
              <li><Link href="/colleges?stream=BA%20LLB%20%2F%20Law" className="footer-link">Law (LLB)</Link></li>
            </ul>
          </div>

          {/* Quick Counseling Desk Card */}
          <div className="col-lg-3">
            <div className="footer-desk-box">
              <h6 className="footer-heading mb-2">
                <i className="bi bi-headset me-1" style={{ color: '#fb923c' }}></i>
                Quick Counseling Desk
              </h6>
              <p className="small mb-3" style={{ color: '#cbd5e1', lineHeight: 1.55 }}>
                Need immediate help with course fees or eligibility? Book a free session or chat on WhatsApp.
              </p>
              <div className="d-flex flex-wrap gap-2">
                <Link href="/counseling" className="btn footer-btn-counseling btn-sm rounded-pill px-3 py-2">
                  Free Counseling
                </Link>
                <a
                  href="https://wa.me/917500100206?text=Hello%20CareerCounselor%2C%20I%20need%20admission%20guidance."
                  target="_blank"
                  rel="noreferrer"
                  className="btn footer-btn-whatsapp btn-sm rounded-pill px-3 py-2"
                >
                  <i className="bi bi-whatsapp me-1"></i>WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Compliance Bar */}
        <div
          className="pt-3 d-flex flex-column flex-md-row justify-content-between align-items-center gap-2 small"
          style={{ color: '#94a3b8' }}
        >
          <div>© {year} CareerCounselor India. All rights reserved.</div>
          <div className="footer-security-pill">
            <i className="bi bi-shield-lock-fill me-1" style={{ color: '#34d399' }}></i>
            DPDP Act 2023 Compliant • 256-Bit Encrypted Inquiries
          </div>
        </div>
      </div>
    </footer>
  );
}