'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { signupUser } from '@/services/authService';

export default function SignupPage() {
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSignup(e) {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const profile = await signupUser({
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        password: form.password,
      });

      if (profile.role === 'admin') {
        router.push('/auth/dashboard/admindashboard');
      } else if (profile.role === 'counselor') {
        router.push('/auth/dashboard/freelaoucerdashboard');
      } else {
        router.push('/auth/dashboard/userdashboard');
      }
    } catch (err) {
      setError(err.message || 'Signup failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="py-5" style={{ backgroundColor: '#f8fafc', minHeight: '78vh' }}>
      <div className="container" style={{ maxWidth: '470px' }}>
        <div className="card border-0 shadow-sm rounded-4 p-4 p-md-5 bg-white">
          <div className="text-center mb-4">
            <h1 className="h4 fw-bold mb-1" style={{ color: '#0b2545' }}>
              Create Account
            </h1>
            <p className="text-muted small mb-0">
              Register as a Student or Counselor with your email
            </p>
          </div>

          {error && (
            <div className="alert alert-danger small py-2 mb-3" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSignup}>
            <div className="mb-3">
              <label htmlFor="signupName" className="form-label fw-semibold small">
                Full Name *
              </label>
              <input
                id="signupName"
                name="name"
                type="text"
                className="form-control"
                placeholder="e.g. Aman Sharma"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="mb-3">
              <label htmlFor="signupPhone" className="form-label fw-semibold small">
                Mobile Number *
              </label>
              <input
                id="signupPhone"
                name="phone"
                type="tel"
                className="form-control"
                placeholder="e.g. 9876543210"
                value={form.phone}
                onChange={handleChange}
                required
              />
            </div>

            <div className="mb-3">
              <label htmlFor="signupEmail" className="form-label fw-semibold small">
                Email Address *
              </label>
              <input
                id="signupEmail"
                name="email"
                type="email"
                className="form-control"
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="mb-4">
              <label htmlFor="signupPassword" className="form-label fw-semibold small">
                Password (min 6 characters) *
              </label>
              <input
                id="signupPassword"
                name="password"
                type="password"
                minLength={6}
                className="form-control"
                placeholder="Create a strong password"
                value={form.password}
                onChange={handleChange}
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn w-100 py-2 fw-bold"
              style={{ backgroundColor: '#0b2545', color: '#ffffff' }}
            >
              {loading ? 'Creating Account...' : 'Sign Up'}
            </button>
          </form>

          <p className="text-center small text-muted mt-4 mb-0">
            Already registered?{' '}
            <Link href="/auth/login" className="fw-bold text-decoration-none" style={{ color: '#0b2545' }}>
              Login here
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}