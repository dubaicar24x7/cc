'use client';

import { useEffect, useState } from 'react';
import { signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth';
import { auth } from '@/services/firebase';
import { uploadImage } from '@/services/cloudinary';
import {
  addCollegeToDb,
  deleteCollegeFromDb,
  getCollegesFromDb,
  getLeadsFromDb,
} from '@/services/collegesDb';
import { INITIAL_COLLEGES, REGIONS, STREAMS } from '@/data/colleges';

const EMPTY_COLLEGE = {
  name: '',
  city: '',
  state: '',
  region: REGIONS[1],
  stream: STREAMS[0],
  minScore: 60,
  highestPackage: '',
  avgPackage: '',
  annualFee: '',
  accreditation: 'NAAC A+ / UGC Approved',
  scholarship: 'Up to 50% Merit Slab',
  badge: 'Featured',
  image: '',
};

export default function AdminPage() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  const [form, setForm] = useState(EMPTY_COLLEGE);
  const [imageFile, setImageFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');

  const [colleges, setColleges] = useState([]);
  const [leads, setLeads] = useState([]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return () => unsub();
  }, []);

  async function refreshDashboard() {
    try {
      const [cList, lList] = await Promise.all([getCollegesFromDb(), getLeadsFromDb()]);
      setColleges(cList);
      setLeads(lList);
    } catch (err) {
      setFeedback(err.message);
    }
  }

  useEffect(() => {
    if (user) refreshDashboard();
  }, [user]);

  async function handleLogin(e) {
    e.preventDefault();
    setAuthError('');
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err) {
      setAuthError(err.message || 'Login failed');
    }
  }

  async function handleAddCollege(e) {
    e.preventDefault();
    setFeedback('');
    setSaving(true);
    try {
      let imageUrl = form.image;
      if (imageFile) {
        imageUrl = await uploadImage(imageFile);
      }
      await addCollegeToDb({ ...form, image: imageUrl });
      setForm(EMPTY_COLLEGE);
      setImageFile(null);
      setFeedback('College added successfully with Cloudinary image.');
      await refreshDashboard();
    } catch (err) {
      setFeedback(err.message || 'Error saving college');
    } finally {
      setSaving(false);
    }
  }

  async function handleSeedDefaults() {
    setSaving(true);
    setFeedback('');
    try {
      for (const item of INITIAL_COLLEGES) {
        const { id, ...payload } = item;
        await addCollegeToDb(payload);
      }
      setFeedback('Sample colleges seeded into Firebase.');
      await refreshDashboard();
    } catch (err) {
      setFeedback(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    try {
      await deleteCollegeFromDb(id);
      await refreshDashboard();
    } catch (err) {
      setFeedback(err.message);
    }
  }

  if (authLoading) {
    return <div className="container py-5 text-center">Checking session...</div>;
  }

  if (!user) {
    return (
      <div className="container py-5">
        <div className="row justify-content-center">
          <div className="col-md-5">
            <div className="glass-panel rounded-4 p-4 p-md-5">
              <h3 className="fw-bold mb-2">Counselor Admin Login</h3>
              <p className="text-muted small mb-4">
                Sign in with your Firebase Authentication email &amp; password.
              </p>
              <form onSubmit={handleLogin}>
                <div className="mb-3">
                  <label className="form-label small fw-semibold">Admin Email</label>
                  <input
                    type="email"
                    className="form-control rounded-3"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label small fw-semibold">Password</label>
                  <input
                    type="password"
                    className="form-control rounded-3"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
                {authError && <div className="alert alert-danger py-2 small">{authError}</div>}
                <button type="submit" className="btn btn-iridescent rounded-pill w-100 py-2">
                  Sign In
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h2 className="fw-bold mb-0">Admin Dashboard</h2>
          <div className="small text-muted">Signed in as {user.email}</div>
        </div>
        <div className="d-flex gap-2">
          <button
            type="button"
            onClick={handleSeedDefaults}
            disabled={saving}
            className="btn btn-outline-primary btn-sm rounded-pill px-3"
          >
            Seed Sample Colleges
          </button>
          <button
            type="button"
            onClick={() => signOut(auth)}
            className="btn btn-outline-danger btn-sm rounded-pill px-3"
          >
            Logout
          </button>
        </div>
      </div>

      {feedback && (
        <div className="alert alert-info py-2 small">{feedback}</div>
      )}

      <div className="glass-panel rounded-4 p-4 mb-5">
        <h5 className="fw-bold mb-3">Add New University / College</h5>
        <form onSubmit={handleAddCollege} className="row g-3">
          <div className="col-md-6">
            <label className="form-label small fw-semibold">College Name *</label>
            <input
              type="text"
              className="form-control"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-semibold">City *</label>
            <input
              type="text"
              className="form-control"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              required
            />
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-semibold">State *</label>
            <input
              type="text"
              className="form-control"
              value={form.state}
              onChange={(e) => setForm({ ...form, state: e.target.value })}
              required
            />
          </div>

          <div className="col-md-4">
            <label className="form-label small fw-semibold">Stream</label>
            <select
              className="form-select"
              value={form.stream}
              onChange={(e) => setForm({ ...form, stream: e.target.value })}
            >
              {STREAMS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div className="col-md-4">
            <label className="form-label small fw-semibold">Region</label>
            <select
              className="form-select"
              value={form.region}
              onChange={(e) => setForm({ ...form, region: e.target.value })}
            >
              {REGIONS.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>

          <div className="col-md-4">
            <label className="form-label small fw-semibold">Min Cutoff %</label>
            <input
              type="number"
              className="form-control"
              min="35"
              max="100"
              value={form.minScore}
              onChange={(e) => setForm({ ...form, minScore: e.target.value })}
            />
          </div>

          <div className="col-md-4">
            <label className="form-label small fw-semibold">Highest Package</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. 42 LPA"
              value={form.highestPackage}
              onChange={(e) => setForm({ ...form, highestPackage: e.target.value })}
              required
            />
          </div>

          <div className="col-md-4">
            <label className="form-label small fw-semibold">Average Package</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. 6.5 LPA"
              value={form.avgPackage}
              onChange={(e) => setForm({ ...form, avgPackage: e.target.value })}
              required
            />
          </div>

          <div className="col-md-4">
            <label className="form-label small fw-semibold">Annual Fee</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. ₹2.10 Lakh / yr"
              value={form.annualFee}
              onChange={(e) => setForm({ ...form, annualFee: e.target.value })}
              required
            />
          </div>

          <div className="col-md-6">
            <label className="form-label small fw-semibold">Scholarship Slab</label>
            <input
              type="text"
              className="form-control"
              value={form.scholarship}
              onChange={(e) => setForm({ ...form, scholarship: e.target.value })}
            />
          </div>

          <div className="col-md-6">
            <label className="form-label small fw-semibold">Campus Banner (Cloudinary)</label>
            <input
              type="file"
              accept="image/*"
              className="form-control"
              onChange={(e) => setImageFile(e.target.files?.[0] || null)}
            />
          </div>

          <div className="col-12">
            <button type="submit" disabled={saving} className="btn btn-iridescent rounded-pill px-4 py-2">
              {saving ? 'Saving...' : 'Save College'}
            </button>
          </div>
        </form>
      </div>

      <div className="glass-panel rounded-4 p-4 mb-5">
        <h5 className="fw-bold mb-3">Colleges in Database ({colleges.length})</h5>
        <div className="table-responsive">
          <table className="table table-sm align-middle mb-0">
            <thead>
              <tr>
                <th>Name</th>
                <th>Stream</th>
                <th>City</th>
                <th>Avg Pkg</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {colleges.map((c) => (
                <tr key={c.id}>
                  <td className="fw-semibold">{c.name}</td>
                  <td>{c.stream}</td>
                  <td>{c.city}</td>
                  <td>{c.avgPackage}</td>
                  <td>
                    <button
                      type="button"
                      onClick={() => handleDelete(c.id)}
                      className="btn btn-sm btn-outline-danger rounded-pill px-3"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="glass-panel rounded-4 p-4">
        <h5 className="fw-bold mb-3">Student Admission Leads ({leads.length})</h5>
        <div className="table-responsive">
          <table className="table table-sm align-middle mb-0">
            <thead>
              <tr>
                <th>Name</th>
                <th>Phone</th>
                <th>Stream</th>
                <th>City</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {leads.map((l) => (
                <tr key={l.id}>
                  <td className="fw-semibold">{l.fullName}</td>
                  <td>{l.phone}</td>
                  <td>{l.stream}</td>
                  <td>{l.city || '-'}</td>
                  <td>{l.createdAt ? new Date(l.createdAt).toLocaleDateString() : '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}