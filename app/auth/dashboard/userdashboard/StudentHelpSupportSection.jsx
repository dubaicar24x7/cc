'use client';

import { useState } from 'react';
import { push, ref, set } from 'firebase/database';
import { db } from '@/services/firebase';

export default function StudentHelpSupportSection({
  userId,
  profile,
  onNotify,
}) {
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!message.trim() || !db || !userId) return;
    setSending(true);
    try {
      await set(push(ref(db, 'leads')), {
        type: 'support_ticket',
        userId,
        name: profile?.name || '',
        email: profile?.email || '',
        phone: profile?.phone || '',
        subject: subject.trim() || 'Student Support',
        message: message.trim(),
        status: 'Open',
        createdAt: Date.now(),
      });
      setSubject('');
      setMessage('');
      onNotify?.('Support request submitted.');
    } catch (err) {
      onNotify?.(err.message || 'Could not submit request');
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="ud-glass rounded-4 p-3 p-md-4">
      <h2 className="h6 fw-bold mb-3">Help & Support</h2>
      <form onSubmit={handleSubmit} className="row g-2.5">
        <div className="col-12">
          <label className="form-label small fw-semibold text-secondary mb-1">Topic</label>
          <input
            type="text"
            className="form-control form-control-sm"
            placeholder="Admission / Document / Counseling query"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          />
        </div>
        <div className="col-12">
          <label className="form-label small fw-semibold text-secondary mb-1">Message *</label>
          <textarea
            rows={3}
            className="form-control form-control-sm"
            placeholder="Describe your query..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            required
          />
        </div>
        <div className="col-12 d-flex justify-content-end">
          <button type="submit" disabled={sending} className="btn btn-sm btn-primary px-4 rounded-pill fw-semibold">
            {sending ? 'Submitting...' : 'Submit Ticket'}
          </button>
        </div>
      </form>
    </div>
  );
}