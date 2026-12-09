'use client';

import { useEffect, useState } from 'react';
import { push, ref, set, update } from 'firebase/database';
import { db } from '@/services/firebase';

export default function StudentAdvisorChatSection({
  userId,
  profile,
  onUpdateMessages,
  onNotify,
}) {
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    setMessages(Array.isArray(profile?.advisorMessages) ? profile.advisorMessages : []);
  }, [profile?.advisorMessages]);

  async function handleSend(e) {
    e.preventDefault();
    if (!text.trim() || !db || !userId) return;
    setSending(true);
    try {
      const cleanText = text.trim();
      const nextMsgs = [
        ...messages,
        {
          id: Date.now(),
          sender: profile?.name || 'Student',
          text: cleanText,
          createdAt: Date.now(),
        },
      ];
      await Promise.all([
        update(ref(db, `users/${userId}`), {
          advisorMessages: nextMsgs,
          updatedAt: Date.now(),
        }),
        set(push(ref(db, 'leads')), {
          type: 'advisor_chat',
          userId,
          name: profile?.name || '',
          email: profile?.email || '',
          phone: profile?.phone || '',
          message: cleanText,
          status: 'New',
          createdAt: Date.now(),
        }),
      ]);
      setMessages(nextMsgs);
      onUpdateMessages?.(nextMsgs);
      setText('');
      onNotify?.('Message sent to advisor.');
    } catch (err) {
      onNotify?.(err.message || 'Could not send message');
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="ud-glass rounded-4 p-3 p-md-4 d-flex flex-column gap-3">
      <div className="d-flex justify-content-between align-items-center">
        <h2 className="h6 fw-bold mb-0">Chat with Advisor</h2>
        <span className="badge bg-success-subtle text-success">Live Desk</span>
      </div>

      <div className="d-flex flex-column gap-2" style={{ maxHeight: 280, overflowY: 'auto' }}>
        {messages.length === 0 ? (
          <div className="small text-muted py-3">Start a conversation with your admission advisor.</div>
        ) : (
          messages.map((m) => (
            <div key={m.id} className="p-2.5 rounded-3 bg-white bg-opacity-85 small">
              <div className="fw-bold text-dark">{m.sender}</div>
              <div className="text-secondary mt-0.5">{m.text}</div>
            </div>
          ))
        )}
      </div>

      <form onSubmit={handleSend} className="d-flex gap-2">
        <input
          type="text"
          className="form-control form-control-sm"
          placeholder="Ask about colleges, fees, eligibility..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          required
        />
        <button type="submit" disabled={sending} className="btn btn-sm btn-primary px-3 fw-semibold">
          {sending ? 'Sending...' : 'Send'}
        </button>
      </form>
    </div>
  );
}