'use client';

import { useState } from 'react';
import { STREAMS } from '@/data/colleges';
import { submitAdmissionLead } from '@/services/collegesDb';

const INITIAL_FORM = {
  fullName: '',
  phone: '',
  email: '',
  stream: STREAMS[0],
  city: '',
  consent: true,
};

export default function LeadHelpdesk() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus({ type: '', message: '' });

    const cleanPhone = form.phone.replace(/\D/g, '');
    if (!form.fullName.trim() || cleanPhone.length < 10) {
      setStatus({
        type: 'danger',
        message: 'Please enter your full name and a valid 10-digit mobile number.',
      });
      return;
    }

    if (!form.consent) {
      setStatus({
        type: 'warning',
        message: 'Please accept the privacy notice so our counselor can contact you.',
      });
      return;
    }

    try {
      setSubmitting(true);
      await submitAdmissionLead({
        fullName: form.fullName.trim(),
        phone: cleanPhone,
        email: form.email.trim(),
        stream: form.stream,
        city: form.city.trim(),
      });
      setForm(INITIAL_FORM);
      setStatus({
        type: 'success',
        message: 'Inquiry submitted! Our admission counselor will call or message you shortly.',
      });
    } catch (err) {
      setStatus({
        type: 'danger',
        message: err.message || 'Could not submit inquiry. Please try again.',
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="helpdesk" className="section-spacing">
      <div className="container">
        <div className="glass-panel rounded-5 p-4 p-md-5">
          <div className="row g-4 align-items-center">
            <div className="col-lg-5">
              <span className="badge badge-soft-pink rounded-pill px-3 py-2 mb-2">
                <i className="bi bi-headset me-1"></i>Direct Admissions Helpdesk
              </span>
              <h2 className="fw-bold mb-3">Need Free College &amp; Scholarship Guidance?</h2>
              <p className="text-muted mb-4">
                Share your details and preferred stream. Get honest options matching your marks, budget, and location.
              </p>

              <div className="p-3 rounded-4 bg-white bg-opacity-75 border mb-3">
                <div className="small text-muted">Counseling Helpline</div>
                <div className="fw-bold fs-5 text-primary">+91 75001 00206</div>
                <div className="small text-muted">Mon–Sat • 10:00 AM – 7:00 PM</div>
              </div>

              <a
                href="https://wa.me/917500100206?text=Hi%2C%20I%20want%20free%20admission%20counseling."
                target="_blank"
                rel="noreferrer"
                className="btn btn-outline-success rounded-pill px-4 py-2 fw-semibold"
              >
                <i className="bi bi-whatsapp me-2"></i>Chat on WhatsApp
              </a>
            </div>

            <div className="col-lg-7">
              <form onSubmit={handleSubmit} className="p-4 rounded-4 bg-white bg-opacity-90 border shadow-sm">
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Full Name *</label>
                    <input
                      type="text"
                      className="form-control rounded-3"
                      placeholder="Enter student name"
                      value={form.fullName}
                      onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Mobile Number *</label>
                    <input
                      type="tel"
                      className="form-control rounded-3"
                      placeholder="10-digit mobile number"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Interested Stream</label>
                    <select
                      className="form-select rounded-3"
                      value={form.stream}
                      onChange={(e) => setForm({ ...form, stream: e.target.value })}
                    >
                      {STREAMS.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>

                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Preferred City / State</label>
                    <input
                      type="text"
                      className="form-control rounded-3"
                      placeholder="e.g. Greater Noida, Mohali, Jaipur"
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                    />
                  </div>

                  <div className="col-12">
                    <label className="form-label small fw-semibold">Email (Optional)</label>
                    <input
                      type="email"
                      className="form-control rounded-3"
                      placeholder="student@example.com"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                    />
                  </div>

                  <div className="col-12">
                    <div className="form-check small">
                      <input
                        id="dpdpCheck"
                        type="checkbox"
                        className="form-check-input"
                        checked={form.consent}
                        onChange={(e) => setForm({ ...form, consent: e.target.checked })}
                      />
                      <label htmlFor="dpdpCheck" className="form-check-label text-muted">
                        I agree to receive admission guidance &amp; callback under DPDP privacy terms.
                      </label>
                    </div>
                  </div>

                  {status.message && (
                    <div className="col-12">
                      <div className={`alert alert-${status.type} py-2 small mb-0`}>
                        {status.message}
                      </div>
                    </div>
                  )}

                  <div className="col-12">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="btn btn-iridescent rounded-pill w-100 py-3"
                    >
                      {submitting ? 'Submitting Inquiry...' : 'Request Free Callback'}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}