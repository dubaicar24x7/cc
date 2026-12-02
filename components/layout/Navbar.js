'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { onAuthStateChanged } from 'firebase/auth';
import { ref, get } from 'firebase/database';
import { auth, db } from '@/services/firebase';
import { logoutUser } from '@/services/authService';
import './Navbar.css';

const ADMIN_EMAILS = ['admin@careercounselor.co.in', 'carreecaousel24x7@gmail.com'];

function NavbarInner() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [user, setUser] = useState(null);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!auth) return;
    return onAuthStateChanged(auth, async (u) => {
      if (!u) return setUser(null);
      const isAdmin = ADMIN_EMAILS.includes((u.email || '').toLowerCase());
      let role = isAdmin ? 'admin' : 'user';
      if (db) {
        try {
          const snap = await get(ref(db, `users/${u.uid}`));
          if (snap.exists()) role = isAdmin ? 'admin' : snap.val().role || 'user';
        } catch {}
      }
      setUser({ name: u.displayName || u.email?.split('@')[0] || 'User', role });
    });
  }, []);

  if (pathname?.startsWith('/auth/dashboard')) return null;

  const dashHref =
    user?.role === 'admin'
      ? '/auth/dashboard/admindashboard'
      : '/auth/dashboard/userdashboard';

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <div className="uni-top-bar">
        <div className="container d-flex flex-wrap justify-content-between align-items-center gap-2">
          <div className="d-flex gap-3">
            <span><i className="bi bi-telephone-fill text-warning me-1"></i>+91 75001 00206</span>
            <span><i className="bi bi-envelope-fill text-warning me-1"></i>info@careercounselor.co.in</span>
          </div>
          <div className="d-flex gap-3">
            <Link href="/predictor" className="uni-top-link" onClick={closeMenu}>Cutoff Predictor</Link>
            <Link href="/compare" className="uni-top-link" onClick={closeMenu}>Compare</Link>
            <Link href={user ? dashHref : '/auth/login'} className="uni-top-link" onClick={closeMenu}>Dashboard</Link>
            {user?.role === 'admin' && (
              <Link href="/auth/dashboard/admindashboard" className="uni-top-link text-warning fw-semibold" onClick={closeMenu}>
                Admin
              </Link>
            )}
          </div>
        </div>
      </div>

      <header className="uni-main-nav">
        <nav className="navbar navbar-expand-lg py-2">
          <div className="container">
            <Link href="/" className="navbar-brand d-flex align-items-center gap-2 text-dark" onClick={closeMenu}>
              <span className="uni-crest"><i className="bi bi-mortarboard-fill"></i></span>
              <div className="lh-1">
                <div className="fw-bold fs-6 text-uppercase" style={{ color: '#0b2545' }}>CareerCounselor</div>
                <small className="text-muted fw-semibold" style={{ fontSize: '0.65rem' }}>
                  ADMISSIONS &amp; UNIVERSITY PORTAL
                </small>
              </div>
            </Link>

            <button
              className="navbar-toggler border-0 shadow-none"
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-controls="uniNavCollapse"
              aria-expanded={menuOpen}
              aria-label="Toggle navigation"
            >
              <i className={`bi ${menuOpen ? 'bi-x-lg fs-5 text-dark' : 'navbar-toggler-icon'}`}></i>
            </button>

            <div
              className={`collapse navbar-collapse ${menuOpen ? 'show' : ''}`}
              id="uniNavCollapse"
            >
              <ul className="navbar-nav ms-auto align-items-lg-center gap-lg-1 pt-2 pt-lg-0">
                <li className="nav-item">
                  <Link href="/" onClick={closeMenu} className={`nav-link uni-nav-link ${pathname === '/' ? 'active' : ''}`}>
                    Home
                  </Link>
                </li>
                <li className="nav-item">
                  <Link href="/colleges" onClick={closeMenu} className={`nav-link uni-nav-link ${pathname === '/colleges' ? 'active' : ''}`}>
                    Colleges &amp; Courses
                  </Link>
                </li>
                <li className="nav-item">
                  <Link href="/exams" onClick={closeMenu} className={`nav-link uni-nav-link ${pathname === '/exams' ? 'active' : ''}`}>
                    Exams 2026
                  </Link>
                </li>
                <li className="nav-item">
                  <Link href="/about" onClick={closeMenu} className={`nav-link uni-nav-link ${pathname === '/about' ? 'active' : ''}`}>
                    About Us
                  </Link>
                </li>
                <li className="nav-item">
                  <Link href="/compare" onClick={closeMenu} className={`nav-link uni-nav-link ${pathname === '/compare' ? 'active' : ''}`}>
                    Compare
                  </Link>
                </li>
                <li className="nav-item">
                  <Link href="/counseling" onClick={closeMenu} className={`nav-link uni-nav-link ${pathname === '/counseling' ? 'active' : ''}`}>
                    Counseling
                  </Link>
                </li>
                <li className="nav-item ms-lg-1">
                  <button
                    type="button"
                    onClick={() => setSearchOpen((v) => !v)}
                    className="btn btn-light border-0 text-dark"
                    aria-label="Search"
                  >
                    <i className="bi bi-search fs-6"></i>
                  </button>
                </li>
                {user ? (
                  <li className="nav-item d-flex flex-wrap align-items-center gap-2 ms-lg-2 mt-2 mt-lg-0">
                    <Link href={dashHref} onClick={closeMenu} className="uni-user-pill text-decoration-none">
                      <i className="bi bi-person-check-fill me-1"></i>{user.name}
                    </Link>
                    <button
                      type="button"
                      onClick={async () => {
                        closeMenu();
                        await logoutUser();
                        setUser(null);
                        router.push('/auth/login');
                      }}
                      className="btn btn-sm btn-outline-secondary"
                    >
                      Logout
                    </button>
                  </li>
                ) : (
                  <li className="nav-item d-flex align-items-center gap-2 ms-lg-2 mt-2 mt-lg-0">
                    <Link href="/auth/login" onClick={closeMenu} className="btn uni-login-btn">Login</Link>
                    <Link href="/auth/signup" onClick={closeMenu} className="btn btn-outline-dark btn-sm fw-semibold py-2 px-3">Sign Up</Link>
                  </li>
                )}
              </ul>
            </div>
          </div>
        </nav>

        {searchOpen && (
          <div className="uni-search-drawer">
            <div className="container">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setSearchOpen(false);
                  setMenuOpen(false);
                  router.push(query.trim() ? `/colleges?q=${encodeURIComponent(query.trim())}` : '/colleges');
                }}
                className="d-flex gap-2"
              >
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