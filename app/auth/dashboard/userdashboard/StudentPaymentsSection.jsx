'use client';

import { useState } from 'react';
import { ref, update } from 'firebase/database';
import { db } from '@/services/firebase';

export default function StudentPaymentsSection({
  userId,
  payments = [],
  onUpdatePayments,
  onNotify,
}) {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleAddPayment(e) {
    e.preventDefault();
    if (!title.trim() || !amount.trim() || !db || !userId) return;
    setSaving(true);
    try {
      const next = [
        {
          id: Date.now(),
          title: title.trim(),
          amount: amount.trim(),
          status: 'Recorded',
          createdAt: Date.now(),
        },
        ...payments,
      ];
      await update(ref(db, `users/${userId}`), {
        payments: next,
        updatedAt: Date.now(),
      });
      onUpdatePayments?.(next);
      setTitle('');
      setAmount('');
      onNotify?.('Payment record saved.');
    } catch (err) {
      onNotify?.(err.message || 'Could not save payment');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="ud-glass rounded-4 p-3 p-md-4 d-flex flex-column gap-3">
      <div className="d-flex justify-content-between align-items-center">
        <h2 className="h6 fw-bold mb-0">Fee & Payments</h2>
        <span className="badge bg-primary-subtle text-primary">{payments.length} Records</span>
      </div>

      <form onSubmit={handleAddPayment} className="row g-2">
        <div className="col-sm-6">
          <input
            type="text"
            className="form-control form-control-sm"
            placeholder="College / Fee Head *"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>
        <div className="col-sm-4">
          <input
            type="text"
            className="form-control form-control-sm"
            placeholder="Amount (e.g. ₹15,000) *"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />
        </div>
        <div className="col-sm-2 d-grid">
          <button type="submit" disabled={saving} className="btn btn-sm btn-primary fw-semibold">
            {saving ? '...' : 'Add'}
          </button>
        </div>
      </form>

      {payments.length === 0 ? (
        <div className="small text-muted py-2">No payment records in database yet.</div>
      ) : (
        <div className="d-flex flex-column gap-2">
          {payments.map((p) => (
            <div
              key={p.id}
              className="d-flex justify-content-between align-items-center p-2.5 rounded-3 bg-white bg-opacity-75 small"
            >
              <div>
                <div className="fw-bold text-dark">{p.title}</div>
                <div className="text-muted">{new Date(p.createdAt).toLocaleDateString('en-IN')}</div>
              </div>
              <div className="text-end">
                <div className="fw-bold text-dark">{p.amount}</div>
                <span className="badge bg-success-subtle text-success">{p.status || 'Recorded'}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}