'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { loginUser } from '@/services/authService';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  async function handleLogin(e) {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const profile = await loginUser({
        email: email.trim(),
        password,
      });

      if (profile.role === 'admin') {
        router.push('/auth/dashboard/admindashboard');
      } else if (profile.role === 'counselor') {
        router.push('/auth/dashboard/freelaoucerdashboard');
      } else {
        router.push('/auth/dashboard/userdashboard');
      }
    } catch (err) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="py-5" style={{ backgroundColor: '#f8fafc', minHeight: '78vh' }}>
      <div className="container" style={{ maxWidth: '450px' }}>
        <div className="card border-0 shadow-sm rounded-4 p-4 p-md-5 bg-white">
          <div className="text-center mb-4">
            <h1 className="h4 fw-bold mb-1" style={{ color: '#0b2545' }}>
              Welcome Back
            </h1>
            <p className="text-muted small mb-0">
              Sign in as Student, Counselor, or Admin
            </p>
          </div>

          {error && (
            <div className="alert alert-danger small py-2 mb-3" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin}>
            <div className="mb-3">
              <label htmlFor="loginEmail" className="form-label fw-semibold small">
                Email Address *
              </label>
              <input
                id="loginEmail"
                type="email"
                className="form-control"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="mb-4">
              <label htmlFor="loginPassword" className="form-label fw-semibold small">
                Password *
              </label>
              <input
                id="loginPassword"
                type="password"
                className="form-control"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn w-100 py-2 fw-bold"
              style={{ backgroundColor: '#0b2545', color: '#ffffff' }}
            >
              {loading ? 'Signing in...' : 'Login'}
            </button>
          </form>

          <p className="text-center small text-muted mt-4 mb-0">
            Don&apos;t have an account?{' '}
            <Link href="/auth/signup" className="fw-bold text-decoration-none" style={{ color: '#0b2545' }}>
              Create Account
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}