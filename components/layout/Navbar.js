'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import './Navbar.css';

function NavbarInner() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const pathname = usePathname();
  const router = useRouter();

  function handleSearch(e) {
    e.preventDefault();
    const q = query.trim();
    router.push(q ? `/colleges?q=${encodeURIComponent(q)}` : '/colleges');
  }

  return (
    <>
      <div className="uni-top-bar">
        <div className="container d-flex flex-wrap justify-content-between align-items-center gap-2">
          <div className="d-flex flex-wrap align-items-center gap-3">
            <span>
              <i className="bi bi-telephone-fill text-warning me-1"></i>+91 75001 00206
            </span>
            <span>
              <i className="bi bi-envelope-fill text-warning me-1"></i>info@careercounselor.co.in
            </span>
          </div>
          <div className="d-flex align-items-center gap-3">
            <Link href="/predictor" className="uni-top-link">Cutoff Predictor</Link>
            <Link href="/compare" className="uni-top-link">Compare</Link>
            <Link href="/admin" className="uni-top-link">Admin</Link>
          </div>
        </div>
      </div>

      <header className="uni-main-nav">
        <nav className="navbar navbar-expand-lg py-2">
          <div className="container">
            <Link href="/" className="navbar-brand d-flex align-items-center gap-2 text-dark">
              <span className="uni-crest">
                <i className="bi bi-mortarboard-fill"></i>
              </span>
              <div className="lh-1">
                <div className="fw-bold fs-6 text-uppercase" style={{ color: '#0b2545' }}>
                  CareerCounselor
                </div>
                <small className="text-muted fw-semibold" style={{ fontSize: '0.65rem', letterSpacing: '0.5px' }}>
                  ADMISSIONS &amp; UNIVERSITY PORTAL
                </small>
              </div>
            </Link>

            <button
              className="navbar-toggler border-0 shadow-none"
              type="button"
              data-bs-toggle="collapse"
              data-bs-target="#uniNavCollapse"
              aria-controls="uniNavCollapse"
              aria-expanded="false"
              aria-label="Toggle navigation"
            >
              <span className="navbar-toggler-icon"></span>
            </button>

            <div className="collapse navbar-collapse" id="uniNavCollapse">
              <ul className="navbar-nav ms-auto align-items-lg-center gap-lg-1">
                <li className="nav-item">
                  <Link href="/" className={`nav-link uni-nav-link ${pathname === '/' ? 'active' : ''}`}>
                    Home
                  </Link>
                </li>
                <li className="nav-item">
                  <Link href="/colleges" className={`nav-link uni-nav-link ${pathname === '/colleges' ? 'active' : ''}`}>
                    Colleges &amp; Courses
                  </Link>
                </li>
                <li className="nav-item">
                  <Link href="/exams" className={`nav-link uni-nav-link ${pathname === '/exams' ? 'active' : ''}`}>
                    Exams 2026
                  </Link>
                </li>
                <li className="nav-item">
                  <Link href="/about" className={`nav-link uni-nav-link ${pathname === '/exams' ? 'active' : ''}`}>
                    About Us
                  </Link>
                </li>
                <li className="nav-item">
                  <Link href="/compare" className={`nav-link uni-nav-link ${pathname === '/compare' ? 'active' : ''}`}>
                    Compare
                  </Link>
                </li>
                <li className="nav-item">
                  <Link href="/counseling" className={`nav-link uni-nav-link ${pathname === '/counseling' ? 'active' : ''}`}>
                    Counseling
                  </Link>
                </li>
                <li className="nav-item ms-lg-2">
                  <button
                    type="button"
                    onClick={() => setSearchOpen((prev) => !prev)}
                    className="btn btn-light border-0 text-dark"
                    aria-label="Toggle search"
                  >
                    <i className="bi bi-search fs-6"></i>
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </nav>

        {searchOpen && (
          <div className="uni-search-drawer">
            <div className="container">
              <form onSubmit={handleSearch} className="d-flex gap-2">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search college, B.Tech, MBA, city..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                <button type="submit" className="btn fw-bold px-4" style={{ backgroundColor: '#eab308', color: '#0b2545' }}>
                  Search
                </button>
              </form>
            </div>
          </div>
        )}
      </header>
    </>
  );
}

export default function Navbar() {
  return (
    <Suspense fallback={null}>
      <NavbarInner />
    </Suspense>
  );
}