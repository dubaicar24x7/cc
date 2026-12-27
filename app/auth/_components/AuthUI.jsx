'use client';

import { useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '@/services/firebase';
import { loginUser, signupUser } from '@/services/authService';
import '../auth.css';

const MIN_PASS_LEN = 12;

// Is order se swipe ki direction tay hoti hai
const MODES = ['login', 'signup', 'forgot'];

const HERO_META = {
  login: {
    title: 'WELCOME',
    subtitle: 'CAREER COUNSELOR PORTAL',
    desc: 'Student, Counselor ya Admin account se sign in karein aur apna dashboard kholein.',
  },
  signup: {
    title: 'WELCOME',
    subtitle: 'JOIN US TODAY',
    desc: 'Naya account banayein aur expert counselors ke saath apna career plan start karein.',
  },
  forgot: {
    title: 'RECOVERY',
    subtitle: "DON'T WORRY",
    desc: 'Registered email dalein, hum password reset karne ka secure link bhej denge.',
  },
};

export function AuthInput({
  icon,
  type = 'text',
  name,
  value,
  onChange,
  placeholder,
  minLength,
  maxLength,
  autoComplete,
  showToggle,
  className = 'mb-3',
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className={`cc-input-wrap ${className}`}>
      {icon && <i className={`bi ${icon} cc-input-icon`} aria-hidden="true" />}
      <input
        name={name}
        type={showToggle ? (visible ? 'text' : 'password') : type}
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
        <button
          type="button"
          className="cc-show-btn"
          aria-pressed={visible}
          onClick={() => setVisible((v) => !v)}
        >
          {visible ? 'HIDE' : 'SHOW'}
        </button>
      )}
    </div>
  );
}

function getDashboardRoute(role) {
  if (role === 'admin') return '/auth/dashboard/admindashboard';
  if (role === 'counselor') return '/auth/dashboard/freelaoucerdashboard';
  return '/auth/dashboard/userdashboard';
}

function getMode(pathname, fallback) {
  if (pathname?.includes('signup')) return 'signup';
  if (pathname?.includes('forgot')) return 'forgot';
  if (pathname?.includes('login')) return 'login';
  return fallback || 'login';
}

export function AuthSuite({ mode: propMode }) {
  const pathname = usePathname();
  const router = useRouter();

  // URL aur history state ke saath local mode sync
  const [mode, setMode] = useState(() => getMode(pathname, propMode));
  const activeIndex = MODES.indexOf(mode);
  const isSwapped = mode === 'signup';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [form, setForm] = useState({ name: '', phone: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const checks = useMemo(() => {
    const p = form.password || '';
    return {
      minLen: p.length >= MIN_PASS_LEN,
      noSpace: p.length > 0 && !/\s/.test(p),
    };
  }, [form.password]);

  useEffect(() => {
    setMode(getMode(pathname, propMode));
  }, [pathname, propMode]);

  useEffect(() => {
    const onPopState = () => {
      setMode(getMode(window.location.pathname, propMode));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [propMode]);

  useEffect(() => {
    setError('');
    setSuccess('');
  }, [mode]);

  // URL badalta hai, par page reload/remount nahi hota
  const go = (target) => {
    if (typeof window !== 'undefined' && window.location.pathname !== target) {
      window.history.pushState(null, '', target);
    }
    setMode(getMode(target, propMode));
  };

  const paneClass = (name) => {
    const i = MODES.indexOf(name);
    if (i === activeIndex) return 'cc-pane is-active';
    return `cc-pane ${i < activeIndex ? 'is-left' : 'is-right'}`;
  };

  async function onLogin(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const profile = await loginUser({ email: email.trim(), password });
      router.push(getDashboardRoute(profile.role));
    } catch (err) {
      setError(err?.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  }

  async function onSignup(e) {
    e.preventDefault();
    if (!checks.minLen) {
      return setError(`Password kam se kam ${MIN_PASS_LEN} characters ka hona chahiye.`);
    }
    setLoading(true);
    setError('');
    try {
      const profile = await signupUser({
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      router.push(getDashboardRoute(profile.role));
    } catch (err) {
      setError(
        err?.code === 'auth/password-does-not-meet-requirements'
          ? `Password kam se kam ${MIN_PASS_LEN} characters ka hona chahiye.`
          : err?.message || 'Signup failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }

  async function onReset(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      if (!auth) throw new Error('Authentication service is unavailable.');
      await sendPasswordResetEmail(auth, email.trim());
      setSuccess('Password reset link aapke email par bhej diya gaya hai. Inbox ya Spam check karein.');
      setEmail('');
    } catch (err) {
      const map = {
        'auth/user-not-found': 'Is email se koi account registered nahi hai.',
        'auth/invalid-email': 'Please valid email address enter karein.',
        'auth/too-many-requests': 'Bahut zyada attempts ho gaye. Thodi der baad try karein.',
      };
      setError(map[err?.code] || err?.message || 'Reset link bhejne mein error aayi.');
    } finally {
      setLoading(false);
    }
  }

  const errorBox = error && (
    <div className="alert alert-danger small py-2 mb-3 rounded-3" role="alert">
      {error}
    </div>
  );

  return (
    <section className="cc-auth-page">
      <div className={`cc-auth-card ${isSwapped ? 'is-swapped' : ''}`}>
        {/* Blue Panel */}
        <div className="cc-auth-hero">
          <div className="cc-slider cc-auth-hero-content">
            {MODES.map((name) => (
              <div key={name} className={paneClass(name)} aria-hidden={mode !== name}>
                <h2 className="cc-auth-hero-title">{HERO_META[name].title}</h2>
                <p className="cc-auth-hero-subtitle">{HERO_META[name].subtitle}</p>
                <p className="cc-auth-hero-desc">{HERO_META[name].desc}</p>
              </div>
            ))}
          </div>
          <div className="cc-sphere cc-sphere-hero-1" aria-hidden="true" />
          <div className="cc-sphere cc-sphere-hero-2" aria-hidden="true" />
        </div>

        {/* Form Panel */}
        <div className="cc-auth-form-panel">
          <div className="cc-slider">
            {/* LOGIN */}
            <div className={paneClass('login')} aria-hidden={mode !== 'login'}>
              <h1 className="cc-auth-form-title">Sign in</h1>
              <p className="cc-auth-form-subtitle">Student, Counselor ya Admin account se sign in karein</p>
              {mode === 'login' && errorBox}
              <form onSubmit={onLogin}>
                <AuthInput
                  icon="bi-person-fill"
                  type="email"
                  name="email"
                  placeholder="Email Address"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <AuthInput
                  icon="bi-lock-fill"
                  name="password"
                  placeholder="Password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  showToggle
                  className="mb-2"
                />
                <div className="d-flex align-items-center justify-content-between mb-4 mt-2">
                  <label className="d-flex align-items-center gap-2 small text-muted mb-0">
                    <input
                      type="checkbox"
                      className="form-check-input mt-0"
                      checked={remember}
                      onChange={(e) => setRemember(e.target.checked)}
                    />
                    Remember me
                  </label>
                  <button
                    type="button"
                    onClick={() => go('/auth/forgot-password')}
                    className="btn btn-link p-0 small fw-semibold text-decoration-none"
                    style={{ color: '#0056c2' }}
                  >
                    Forgot Password?
                  </button>
                </div>
                <button type="submit" disabled={loading} className="btn cc-auth-btn w-100">
                  {loading ? 'Signing in...' : 'Sign in'}
                </button>
                <div className="cc-divider">
                  <span>Or</span>
                </div>
                <button
                  type="button"
                  onClick={() => go('/auth/signup')}
                  className="btn cc-auth-btn-outline w-100"
                >
                  Create a new account
                </button>
              </form>
              <p className="text-center small text-muted mt-4 mb-0">
                Don&apos;t have an account?{' '}
                <button
                  type="button"
                  onClick={() => go('/auth/signup')}
                  className="btn btn-link p-0 fw-bold text-decoration-none align-baseline"
                  style={{ color: '#0047ab' }}
                >
                  Sign Up
                </button>
              </p>
            </div>

            {/* SIGNUP */}
            <div className={paneClass('signup')} aria-hidden={mode !== 'signup'}>
              <h1 className="cc-auth-form-title">Create Account</h1>
              <p className="cc-auth-form-subtitle">Student ya Counselor account register karein</p>
              {mode === 'signup' && errorBox}
              <form onSubmit={onSignup}>
                <AuthInput
                  icon="bi-person-fill"
                  name="name"
                  placeholder="Full Name (e.g. Aman Sharma)"
                  autoComplete="name"
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                />
                <AuthInput
                  icon="bi-telephone-fill"
                  type="tel"
                  name="phone"
                  placeholder="Mobile Number (e.g. 9876543210)"
                  autoComplete="tel"
                  value={form.phone}
                  onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                />
                <AuthInput
                  icon="bi-envelope-fill"
                  type="email"
                  name="email"
                  placeholder="Email Address"
                  autoComplete="email"
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                />
                <AuthInput
                  icon="bi-lock-fill"
                  name="password"
                  placeholder="Create a strong password"
                  autoComplete="new-password"
                  value={form.password}
                  onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                  minLength={MIN_PASS_LEN}
                  maxLength={4096}
                  showToggle
                  className="mb-2"
                />
                <div className="cc-req-list mb-4">
                  <div className="small fw-semibold mb-1" style={{ color: '#003e7e' }}>
                    Password mein yeh hona chahiye:
                  </div>
                  <div className={`cc-req-item ${checks.minLen ? 'is-met' : ''}`}>
                    <i className={`bi ${checks.minLen ? 'bi-check-circle-fill' : 'bi-circle'}`} aria-hidden="true" />
                    Kam se kam {MIN_PASS_LEN} characters
                  </div>
                  <div className={`cc-req-item mt-1 ${checks.noSpace ? 'is-met' : ''}`}>
                    <i className={`bi ${checks.noSpace ? 'bi-check-circle-fill' : 'bi-circle'}`} aria-hidden="true" />
                    Spaces ke bina (aasaan phrase use kar sakte hain)
                  </div>
                </div>
                <button type="submit" disabled={loading} className="btn cc-auth-btn w-100">
                  {loading ? 'Creating Account...' : 'Sign Up'}
                </button>
              </form>
              <p className="text-center small text-muted mt-4 mb-0">
                Already registered?{' '}
                <button
                  type="button"
                  onClick={() => go('/auth/login')}
                  className="btn btn-link p-0 fw-bold text-decoration-none align-baseline"
                  style={{ color: '#0047ab' }}
                >
                  Sign in
                </button>
              </p>
            </div>

            {/* FORGOT */}
            <div className={paneClass('forgot')} aria-hidden={mode !== 'forgot'}>
              <h1 className="cc-auth-form-title">Forgot Password</h1>
              <p className="cc-auth-form-subtitle">Registered email address enter karein</p>
              {mode === 'forgot' && errorBox}
              {success && (
                <div className="alert alert-success small py-2 mb-3 rounded-3" role="status">
                  {success}
                </div>
              )}
              <form onSubmit={onReset}>
                <AuthInput
                  icon="bi-envelope-fill"
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mb-4"
                />
                <button type="submit" disabled={loading} className="btn cc-auth-btn w-100">
                  {loading ? 'Sending Link...' : 'Send Reset Link'}
                </button>
              </form>
              <p className="text-center small text-muted mt-4 mb-0">
                Remember your password?{' '}
                <button
                  type="button"
                  onClick={() => go('/auth/login')}
                  className="btn btn-link p-0 fw-bold text-decoration-none align-baseline"
                  style={{ color: '#0047ab' }}
                >
                  Back to Login
                </button>
              </p>
            </div>
          </div>
        </div>

        <div className="cc-sphere cc-sphere-card-corner" aria-hidden="true" />
      </div>
    </section>
  );
}