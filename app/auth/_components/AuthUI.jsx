'use client';

import { useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '@/services/firebase';
import { loginUser, signupUser } from '@/services/authService';
import '../auth.css';

const MIN_PASS = 12;
const MODES = ['login', 'signup', 'forgot'];

const ROLES = [
  { id: 'student', label: 'Student', icon: 'bi-mortarboard-fill', route: '/auth/dashboard/userdashboard' },
  { id: 'counselor', label: 'Counselor', icon: 'bi-headset', route: '/auth/dashboard/Counsellordashboard' },
  { id: 'freelancer', label: 'Freelancer', icon: 'bi-briefcase-fill', route: '/auth/dashboard/freelaoucerdashboard' },
  { id: 'superadmin', label: 'SuperAdmin', icon: 'bi-shield-lock-fill', route: '/auth/dashboard/admindashboard' },
];

const ROLE_MAP = Object.fromEntries(ROLES.map((r) => [r.id, r]));

const HERO = {
  login: { pill: 'Portal Access', title: 'WELCOME', sub: 'Career Counselor', desc: 'Sign in to access your role dashboard.' },
  signup: { pill: 'New Member', title: 'JOIN US', sub: 'Create Profile', desc: 'Register once to compare cutoffs and book counseling.' },
  forgot: { pill: 'Recovery', title: 'RECOVERY', sub: 'Reset Access', desc: 'Enter your registered email to get a reset link.' },
};

const normRole = (r) => {
  const v = String(r || 'student').trim().toLowerCase();
  return v === 'admin' ? 'superadmin' : ROLE_MAP[v] ? v : 'student';
};

const getMode = (path, fallback) =>
  path?.includes('signup') ? 'signup' : path?.includes('forgot') ? 'forgot' : path?.includes('login') ? 'login' : fallback || 'login';

const getQueryRole = () => {
  if (typeof window === 'undefined') return null;
  const q = new URLSearchParams(window.location.search).get('role');
  return q ? normRole(q) : null;
};

export function AuthInput({ icon, type = 'text', name, value, onChange, placeholder, minLength, maxLength, autoComplete, showToggle, className = 'mb-3' }) {
  const [show, setShow] = useState(false);
  return (
    <div className={`cc-input-wrap ${className}`}>
      {icon && <i className={`bi ${icon} cc-input-icon`} aria-hidden="true" />}
      <input
        name={name}
        type={showToggle ? (show ? 'text' : 'password') : type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required
        minLength={minLength}
        maxLength={maxLength}
        className="cc-input-field"
      />
      {showToggle && (
        <button type="button" className="cc-show-btn" aria-pressed={show} onClick={() => setShow((v) => !v)}>
          {show ? 'HIDE' : 'SHOW'}
        </button>
      )}
    </div>
  );
}

function RoleSwitcher({ value, onChange, label }) {
  return (
    <div className="mb-3">
      <div className="small fw-semibold text-muted mb-2">{label}</div>
      <div className="row g-2" role="group" aria-label={label}>
        {ROLES.map((r) => (
          <div key={r.id} className="col-6">
            <button
              type="button"
              onClick={() => onChange(r.id)}
              aria-pressed={value === r.id}
              className={`btn btn-sm w-100 rounded-3 d-flex align-items-center justify-content-center gap-1 py-2 fw-semibold ${
                value === r.id ? 'btn-primary text-white shadow-sm' : 'btn-outline-secondary bg-white text-dark'
              }`}
            >
              <i className={`bi ${r.icon}`} aria-hidden="true" />
              <span>{r.label}</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AuthSuite({ mode: propMode }) {
  const pathname = usePathname();
  const router = useRouter();

  const [mode, setMode] = useState(() => getMode(pathname, propMode));
  const [role, setRole] = useState('student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [form, setForm] = useState({ name: '', phone: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const activeIdx = MODES.indexOf(mode);
  const isSignup = mode === 'signup';
  const roleMeta = ROLE_MAP[role] || ROLE_MAP.student;

  const checks = useMemo(() => ({
    len: form.password.length >= MIN_PASS,
    noSpace: form.password.length > 0 && !/\s/.test(form.password),
  }), [form.password]);

  useEffect(() => {
    setMode(getMode(pathname, propMode));
    const q = getQueryRole();
    if (q) setRole(q);
  }, [pathname, propMode]);

  useEffect(() => {
    const onPop = () => {
      setMode(getMode(window.location.pathname, propMode));
      const q = getQueryRole();
      if (q) setRole(q);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [propMode]);

  useEffect(() => { setError(''); setSuccess(''); }, [mode]);

  const go = (target) => {
    if (typeof window !== 'undefined' && window.location.pathname !== target) {
      window.history.pushState(null, '', target);
    }
    setMode(getMode(target, propMode));
  };

  const pane = (name) => {
    const i = MODES.indexOf(name);
    return i === activeIdx ? 'cc-pane is-active' : `cc-pane ${i < activeIdx ? 'is-left' : 'is-right'}`;
  };

  const finishAuth = (profile) => {
    const actual = normRole(profile?.role);
    if (actual !== role) {
      setError(`Resolved as ${actual.toUpperCase()}, not ${role.toUpperCase()}. Opening your dashboard...`);
    }
    router.push(ROLE_MAP[actual]?.route || ROLE_MAP.student.route);
  };

  const onLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      finishAuth(await loginUser({ email: email.trim(), password }));
    } catch (err) {
      setError(err?.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  const onSignup = async (e) => {
    e.preventDefault();
    if (!checks.len) return setError(`Password must be at least ${MIN_PASS} characters.`);
    setLoading(true);
    setError('');
    try {
      finishAuth(await signupUser({
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        password: form.password,
        role,
      }));
    } catch (err) {
      setError(err?.code === 'auth/password-does-not-meet-requirements'
        ? `Password must be at least ${MIN_PASS} characters.`
        : err?.message || 'Signup failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const onReset = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      if (!auth) throw new Error('Authentication service is unavailable.');
      await sendPasswordResetEmail(auth, email.trim());
      setSuccess('Reset link sent. Check inbox or spam.');
      setEmail('');
    } catch (err) {
      const map = {
        'auth/user-not-found': 'No account found with this email.',
        'auth/invalid-email': 'Please enter a valid email address.',
        'auth/too-many-requests': 'Too many requests. Try again later.',
      };
      setError(map[err?.code] || err?.message || 'Could not send reset link.');
    } finally {
      setLoading(false);
    }
  };

  const onRole = (r) => { setRole(r); setError(''); };
  const errEl = error && <div className="alert alert-danger small py-2 mb-3 rounded-3" role="alert">{error}</div>;

  return (
    <section className="cc-auth-page">
      <div className={`cc-auth-card is-${mode} ${isSignup ? 'is-swapped' : ''}`}>
        <div className="cc-auth-hero">
          <div className="cc-slider cc-auth-hero-content">
            {MODES.map((m) => (
              <div key={m} className={pane(m)} aria-hidden={mode !== m}>
                <span className="cc-auth-pill"><i className="bi bi-shield-lock-fill" aria-hidden="true" />{HERO[m].pill}</span>
                <h2 className="cc-auth-hero-title">{HERO[m].title}</h2>
                <p className="cc-auth-hero-subtitle">{HERO[m].sub}</p>
                <p className="cc-auth-hero-desc">{HERO[m].desc}</p>
              </div>
            ))}
          </div>
          <div className="cc-sphere cc-sphere-hero-1" aria-hidden="true" />
          <div className="cc-sphere cc-sphere-hero-2" aria-hidden="true" />
        </div>

        <div className="cc-auth-form-panel">
          {mode !== 'forgot' && (
            <div className={`cc-tabs ${isSignup ? 'is-signup' : ''}`}>
              <button type="button" aria-pressed={mode === 'login'} onClick={() => go('/auth/login')}>Sign in</button>
              <button type="button" aria-pressed={isSignup} onClick={() => go('/auth/signup')}>Sign up</button>
            </div>
          )}

          <div className="cc-slider">
            <div className={pane('login')} aria-hidden={mode !== 'login'}>
              <h1 className="cc-auth-form-title">Sign in</h1>
              <p className="cc-auth-form-subtitle">Student, Counselor, Freelancer, or SuperAdmin</p>
              {mode === 'login' && errEl}
              <RoleSwitcher value={role} onChange={onRole} label="Continue as" />
              <form onSubmit={onLogin}>
                <AuthInput icon="bi-person-fill" type="email" name="email" placeholder="Email address" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                <AuthInput icon="bi-lock-fill" name="password" placeholder="Password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} showToggle className="mb-2" />
                <div className="d-flex align-items-center justify-content-between mb-3 mt-2">
                  <label className="cc-check-label mb-0">
                    <input type="checkbox" className="form-check-input mt-0" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
                    Remember me
                  </label>
                  <button type="button" onClick={() => go('/auth/forgot-password')} className="cc-text-link">Forgot?</button>
                </div>
                <button type="submit" disabled={loading} className="btn cc-auth-btn w-100">
                  {loading ? 'Signing in...' : `Login as ${roleMeta.label}`}
                </button>
                <div className="cc-divider cc-alt"><span>Or</span></div>
                <button type="button" onClick={() => go('/auth/signup')} className="btn cc-auth-btn-outline cc-alt w-100">Create account</button>
              </form>
              <p className="cc-alt text-center small text-muted mt-3 mb-0">
                New here? <button type="button" onClick={() => go('/auth/signup')} className="cc-text-link fw-bold">Sign Up</button>
              </p>
            </div>

            <div className={pane('signup')} aria-hidden={!isSignup}>
              <h1 className="cc-auth-form-title">Create Account</h1>
              <p className="cc-auth-form-subtitle">Student or Freelancer profile</p>
              {isSignup && errEl}
              <RoleSwitcher value={role} onChange={onRole} label="Register as" />
              <form onSubmit={onSignup}>
                <AuthInput icon="bi-person-fill" name="name" placeholder="Full name" autoComplete="name" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} />
                <AuthInput icon="bi-telephone-fill" type="tel" name="phone" placeholder="Mobile number" autoComplete="tel" value={form.phone} onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} />
                <AuthInput icon="bi-envelope-fill" type="email" name="email" placeholder="Email address" autoComplete="email" value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} />
                <AuthInput icon="bi-lock-fill" name="password" placeholder="Create password" autoComplete="new-password" value={form.password} onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))} minLength={MIN_PASS} maxLength={4096} showToggle className="mb-2" />
                <div className="cc-req-inline">
                  <span className={`cc-req-item ${checks.len ? 'is-met' : ''}`}>
                    <i className={`bi ${checks.len ? 'bi-check-circle-fill' : 'bi-circle'}`} aria-hidden="true" /> {MIN_PASS}+ chars
                  </span>
                  <span className={`cc-req-item ${checks.noSpace ? 'is-met' : ''}`}>
                    <i className={`bi ${checks.noSpace ? 'bi-check-circle-fill' : 'bi-circle'}`} aria-hidden="true" /> No spaces
                  </span>
                </div>
                <button type="submit" disabled={loading} className="btn cc-auth-btn w-100">
                  {loading ? 'Creating...' : `Sign Up as ${roleMeta.label}`}
                </button>
              </form>
              <p className="cc-alt text-center small text-muted mt-3 mb-0">
                Have an account? <button type="button" onClick={() => go('/auth/login')} className="cc-text-link fw-bold">Sign in</button>
              </p>
            </div>

            <div className={pane('forgot')} aria-hidden={mode !== 'forgot'}>
              <h1 className="cc-auth-form-title">Reset Password</h1>
              <p className="cc-auth-form-subtitle">Registered email address</p>
              {mode === 'forgot' && errEl}
              {success && <div className="alert alert-success small py-2 mb-3 rounded-3" role="status">{success}</div>}
              <form onSubmit={onReset}>
                <AuthInput icon="bi-envelope-fill" type="email" name="email" placeholder="you@example.com" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                <div className="cc-info-strip">
                  <i className="bi bi-info-circle-fill" aria-hidden="true" />
                  <span>Link expires shortly. Check spam if missing.</span>
                </div>
                <button type="submit" disabled={loading} className="btn cc-auth-btn w-100">
                  {loading ? 'Sending...' : 'Send Reset Link'}
                </button>
                <div className="cc-divider"><span>Or</span></div>
                <button type="button" onClick={() => go('/auth/signup')} className="btn cc-auth-btn-outline w-100">Create account</button>
              </form>
              <p className="cc-alt text-center small text-muted mt-3 mb-0">
                Remembered it? <button type="button" onClick={() => go('/auth/login')} className="cc-text-link fw-bold">Back to Login</button>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}