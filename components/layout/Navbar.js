'use client';

import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { onAuthStateChanged } from 'firebase/auth';
import { ref, get } from 'firebase/database';
import { auth, db } from '@/services/firebase';
import { logoutUser } from '@/services/authService';
import { optimizeMediaUrl } from '@/services/cloudinaryUpload';
import logo from '../../assets/logo.png';
import './Navbar.css';

const ADMIN_EMAILS = ['hridesh027@gmail.com', 'carreecaousel24x7@gmail.com'];

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/colleges', label: 'Colleges & Courses' },
  { href: '/exams', label: 'Exams 2027' },
  { href: '/about', label: 'About Us' },
  { href: '/compare', label: 'Compare' },
  { href: '/counseling', label: 'Counseling' },
  { href: '/blog', label: 'Blog' },
  { href: '/contact', label: 'Contact Us' },
];

const GLOBAL_ITEMS = [
  { title: 'Colleges & Courses', meta: 'All universities & streams', tag: 'Page', href: '/colleges' },
  { title: 'Exams 2027', meta: 'Entrance exams & dates', tag: 'Page', href: '/exams' },
  { title: 'Admission Blog', meta: 'Guides, cutoffs & checklists', tag: 'Page', href: '/blog' },
  { title: 'Cutoff Predictor', meta: 'Check eligible colleges', tag: 'Tool', href: '/predictor' },
  { title: 'Compare Colleges', meta: 'Side-by-side comparison', tag: 'Tool', href: '/compare' },
  { title: 'Free Counseling', meta: 'Talk to an advisor', tag: 'Page', href: '/counseling' },
  { title: 'Contact Us', meta: 'Send an enquiry or message', tag: 'Page', href: '/contact' },
  { title: 'B.Tech Engineering', meta: 'CSE, ECE, Mechanical', tag: 'Stream', href: '/colleges?q=B.Tech' },
  { title: 'MBA / PGDM', meta: 'Management institutes', tag: 'Stream', href: '/colleges?q=MBA' },
  { title: 'MBBS / Medical', meta: 'Medical & health colleges', tag: 'Stream', href: '/colleges?q=MBBS' },
  { title: 'BCA / MCA', meta: 'IT & software programs', tag: 'Stream', href: '/colleges?q=BCA' },
  { title: 'JEE Main & Advanced', meta: 'Engineering entrance exam', tag: 'Exam', href: '/exams?q=JEE' },
  { title: 'NEET UG', meta: 'Medical entrance exam', tag: 'Exam', href: '/exams?q=NEET' },
  { title: 'CUET UG / PG', meta: 'Central university entrance', tag: 'Exam', href: '/exams?q=CUET' },
  { title: 'CAT / MAT', meta: 'MBA entrance exams', tag: 'Exam', href: '/exams?q=CAT' },
  { title: 'Delhi NCR', meta: 'Top colleges in Delhi NCR', tag: 'City', href: '/colleges?q=Delhi' },
  { title: 'Noida', meta: 'Colleges & universities in Noida', tag: 'City', href: '/colleges?q=Noida' },
  { title: 'Lucknow', meta: 'Colleges in Lucknow', tag: 'City', href: '/colleges?q=Lucknow' },
  { title: 'Bengaluru', meta: 'Colleges in Bengaluru', tag: 'City', href: '/colleges?q=Bengaluru' },
];

function NavbarInner() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [user, setUser] = useState(null);

  const menuRef = useRef(null);
  const searchWrapRef = useRef(null);
  const searchInputRef = useRef(null);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
    setProfileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!searchOpen) return;
    setMenuOpen(false);
    const t = setTimeout(() => searchInputRef.current?.focus(), 20);
    return () => clearTimeout(t);
  }, [searchOpen]);

  useEffect(() => {
    if (!profileOpen && !searchOpen) return;
    const onDocClick = (e) => {
      if (profileOpen && menuRef.current && !menuRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
      if (searchOpen && searchWrapRef.current && !searchWrapRef.current.contains(e.target)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [profileOpen, searchOpen]);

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

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return GLOBAL_ITEMS.slice(0, 5);
    return GLOBAL_ITEMS.filter((item) =>
      [item.title, item.meta, item.tag].some((v) => v.toLowerCase().includes(q))
    ).slice(0, 6);
  }, [query]);

  if (pathname?.startsWith('/auth/dashboard')) return null;

  const dashHref =
    user?.role === 'admin'
      ? '/auth/dashboard/admindashboard'
      : user?.role === 'counselor' || user?.role === 'freelancer'
      ? '/auth/dashboard/freelaoucerdashboard'
      : '/auth/dashboard/userdashboard';

  const closeAll = () => {
    setMenuOpen(false);
    setSearchOpen(false);
    setProfileOpen(false);
  };

  const goSearch = (term = query) => {
    const q = term.trim();
    closeAll();
    router.push(q ? `/colleges?q=${encodeURIComponent(q)}` : '/colleges');
  };

  const searchBtn = (
    <button
      type="button"
      onClick={() => setSearchOpen((v) => !v)}
      className="uni-search-btn"
      aria-label="Search"
      aria-expanded={searchOpen}
    >
      <i className={`bi ${searchOpen ? 'bi-x-lg' : 'bi-search'}`}></i>
    </button>
  );

  return (
    <>
      <div className="uni-top-bar d-none d-lg-block">
        <div className="container d-flex flex-wrap justify-content-between align-items-center gap-2">
          <div className="d-flex gap-3">
            <span><i className="bi bi-stars text-warning me-1"></i>Admissions 2027-28 Open</span>
            <span><i className="bi bi-clock-fill text-warning me-1"></i>Mon–Sat • 9:30 AM–7:00 PM</span>
          </div>
          <div className="d-flex gap-3">
            <Link href="/predictor" className="uni-top-link" onClick={closeAll}>Cutoff Predictor</Link>
            <Link href="/compare" className="uni-top-link" onClick={closeAll}>Compare</Link>
          </div>
        </div>
      </div>

      <header className="uni-main-nav" ref={searchWrapRef}>
        <nav className="navbar navbar-expand-lg py-2">
          <div className="container">
            <Link href="/" className="navbar-brand uni-brand-logo" onClick={closeAll}>
              <img src={logo.src} alt="CareerCounselor" className="uni-logo-img" />
            </Link>

            <div className="d-flex align-items-center gap-1 d-lg-none">
              {searchBtn}
              <button
                className="navbar-toggler border-0 shadow-none"
                type="button"
                onClick={() => {
                  setSearchOpen(false);
                  setMenuOpen((prev) => !prev);
                }}
                aria-controls="uniNavCollapse"
                aria-expanded={menuOpen}
                aria-label="Toggle navigation"
              >
                <i className={`bi ${menuOpen ? 'bi-x-lg fs-5 text-dark' : 'navbar-toggler-icon'}`}></i>
              </button>
            </div>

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

                <li className="nav-item ms-lg-1 d-none d-lg-block">{searchBtn}</li>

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
            <div className="container position-relative">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  goSearch();
                }}
                className="d-flex gap-2"
              >
                <input
                  ref={searchInputRef}
                  type="search"
                  className="form-control uni-search-input"
                  placeholder="Search college, B.Tech, MBA, city, exam..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Escape' && setSearchOpen(false)}
                />
                <button type="submit" className="btn fw-bold px-4 uni-search-go">
                  Search
                </button>
              </form>

              <div className="uni-search-pop small">
                {matches.length === 0 ? (
                  <button
                    type="button"
                    onClick={() => goSearch()}
                    className="uni-search-row w-100 border-0 bg-transparent text-start"
                  >
                    <span>Search &ldquo;{query.trim()}&rdquo; in Colleges</span>
                    <span className="badge bg-light text-dark border">Go</span>
                  </button>
                ) : (
                  matches.map((item) => (
                    <Link
                      key={item.title}
                      href={item.href}
                      onClick={closeAll}
                      className="uni-search-row"
                    >
                      <span className="text-truncate">
                        <strong className="d-block text-truncate">{item.title}</strong>
                        <span className="text-muted small text-truncate d-block">{item.meta}</span>
                      </span>
                      <span className="badge bg-light text-dark border flex-shrink-0">{item.tag}</span>
                    </Link>
                  ))
                )}
              </div>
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