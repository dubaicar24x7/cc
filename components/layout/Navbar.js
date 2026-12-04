'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { onAuthStateChanged } from 'firebase/auth';
import { ref, get } from 'firebase/database';
import { auth, db } from '@/services/firebase';
import { logoutUser } from '@/services/authService';
import { optimizeMediaUrl } from '@/services/cloudinaryUpload';
import './Navbar.css';

const ADMIN_EMAILS = ['hridesh027@gmail.com', 'carreecaousel24x7@gmail.com'];

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/colleges', label: 'Colleges & Courses' },
  { href: '/exams', label: 'Exams 2026' },
  { href: '/about', label: 'About Us' },
  { href: '/compare', label: 'Compare' },
  { href: '/counseling', label: 'Counseling' },
];

function NavbarInner() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [user, setUser] = useState(null);
  const menuRef = useRef(null);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
    setProfileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!profileOpen) return;
    const onDocClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [profileOpen]);

  useEffect(() => {
    if (!auth) return;
    return onAuthStateChanged(auth, async (u) => {
      if (!u) return setUser(null);
      const isAdmin = ADMIN_EMAILS.includes((u.email || '').toLowerCase());
      let role = isAdmin ? 'admin' : 'user';
      let name = u.displayName || u.email?.split('@')[0] || 'User';
      let photoURL = u.photoURL || '';

      if (db) {
        try {
          const snap = await get(ref(db, `users/${u.uid}`));
          if (snap.exists()) {
            const p = snap.val();
            role = isAdmin ? 'admin' : p.role || 'user';
            name = p.name || name;
            photoURL = p.photoURL || photoURL;
          }
        } catch {}
      }

      setUser({ name, role, photoURL });
    });
  }, []);

  if (pathname?.startsWith('/auth/dashboard')) return null;

  const dashHref =
    user?.role === 'admin'
      ? '/auth/dashboard/admindashboard'
      : '/auth/dashboard/userdashboard';

  const closeAll = () => {
    setMenuOpen(false);
    setProfileOpen(false);
  };

  return (
    <>
      <div className="uni-top-bar">
        <div className="container d-flex flex-wrap justify-content-between align-items-center gap-2">
          <div className="d-flex gap-3">
            <span><i className="bi bi-telephone-fill text-warning me-1"></i>+91 75001 00206</span>
            <span><i className="bi bi-envelope-fill text-warning me-1"></i>info@careercounselor.co.in</span>
          </div>
          <div className="d-flex gap-3">
            <Link href="/predictor" className="uni-top-link" onClick={closeAll}>Cutoff Predictor</Link>
            <Link href="/compare" className="uni-top-link" onClick={closeAll}>Compare</Link>
          </div>
        </div>
      </div>

      <header className="uni-main-nav">
        <nav className="navbar navbar-expand-lg py-2">
          <div className="container">
            <Link href="/" className="navbar-brand d-flex align-items-center gap-2 text-dark" onClick={closeAll}>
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

            <div className={`collapse navbar-collapse ${menuOpen ? 'show' : ''}`} id="uniNavCollapse">
              <ul className="navbar-nav ms-auto align-items-lg-center gap-lg-1 pt-2 pt-lg-0">
                {NAV_LINKS.map((item) => (
                  <li key={item.href} className="nav-item">
                    <Link
                      href={item.href}
                      onClick={closeAll}
                      className={`nav-link uni-nav-link ${pathname === item.href ? 'active' : ''}`}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}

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
                  <li ref={menuRef} className="nav-item position-relative ms-lg-2 mt-2 mt-lg-0">
                    <button
                      type="button"
                      onClick={() => setProfileOpen((v) => !v)}
                      className="uni-user-pill d-inline-flex align-items-center gap-2"
                      aria-expanded={profileOpen}
                    >
                      {user.photoURL ? (
                        <img
                          src={optimizeMediaUrl(user.photoURL, 80)}
                          alt={user.name}
                          width={24}
                          height={24}
                          className="rounded-circle object-fit-cover"
                        />
                      ) : (
                        <i className="bi bi-person-check-fill"></i>
                      )}
                      <span>{user.name}</span>
                      <i className="bi bi-chevron-down small"></i>
                    </button>

                    {profileOpen && (
                      <div className="uni-user-menu">
                        <Link
                          href={dashHref}
                          onClick={closeAll}
                          className="dropdown-item rounded py-1.5 px-2 small fw-semibold"
                        >
                          <i className="bi bi-speedometer2 me-2"></i>Dashboard
                        </Link>
                        <button
                          type="button"
                          onClick={async () => {
                            closeAll();
                            await logoutUser();
                            setUser(null);
                            router.push('/auth/login');
                          }}
                          className="dropdown-item rounded py-1.5 px-2 small fw-semibold text-danger"
                        >
                          <i className="bi bi-box-arrow-right me-2"></i>Logout
                        </button>
                      </div>
                    )}
                  </li>
                ) : (
                  <li className="nav-item d-flex align-items-center gap-2 ms-lg-2 mt-2 mt-lg-0">
                    <Link href="/auth/login" onClick={closeAll} className="btn uni-login-btn">Login</Link>
                    <Link href="/auth/signup" onClick={closeAll} className="btn btn-outline-dark btn-sm fw-semibold py-2 px-3">
                      Sign Up
                    </Link>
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
                <button
                  type="submit"
                  className="btn fw-bold px-4"
                  style={{ backgroundColor: '#eab308', color: '#0b2545' }}
                >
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