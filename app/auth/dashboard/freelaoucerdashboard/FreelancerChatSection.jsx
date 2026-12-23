'use client';

import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import {
  subscribeFreelancerChatThreads,
  sendChatMessage,
  markThreadRead,
} from '@/services/advisorChatDb';

export default function FreelancerChatSection({
  userEmail = '',
  userName = '',
  assignedStudents = [],
}) {
  const [threads, setThreads] = useState([]);
  const [activeUserId, setActiveUserId] = useState('');
  const [reply, setReply] = useState('');
  const [sending, setSending] = useState(false);

  const assignedIds = useMemo(
    () =>
      (assignedStudents || [])
        .map((s) => s.uid || s.userId || '')
        .filter(Boolean),
    [assignedStudents]
  );

  useEffect(() => {
    if (!userEmail) return;
    return subscribeFreelancerChatThreads(userEmail, (list) => {
      setThreads(list);
      if (list.length && !activeUserId) {
        setActiveUserId(list[0].userId);
      }
    }, assignedIds);
  }, [userEmail, assignedIds, activeUserId]);

  const activeThread = useMemo(
    () => threads.find((t) => t.userId === activeUserId) || threads[0] || null,
    [threads, activeUserId]
  );

  useEffect(() => {
    if (!activeThread?.userId) return;
    markThreadRead(activeThread.userId, 'freelancer').catch(() => {});
  }, [activeThread?.userId, activeThread?.messages?.length]);

  async function handleSend(e) {
    e.preventDefault();
    if (!activeThread?.userId || !reply.trim() || sending) return;
    setSending(true);
    try {
      await sendChatMessage({
        userId: activeThread.userId,
        senderRole: 'freelancer',
        senderName: userName || userEmail || 'Counselor',
        senderEmail: userEmail,
        text: reply,
      });
      setReply('');
    } catch (err) {
      toast.error(err?.message || 'Message send failed');
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="bg-white border rounded-4 p-3 p-md-4 shadow-sm">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3 className="h6 fw-bold mb-0" style={{ color: '#0b2545' }}>
          Assigned Student Chats ({threads.length})
        </h3>
        <span className="small text-muted">Live Advisor Thread Sync</span>
      </div>

      {threads.length === 0 ? (
        <div className="text-center py-5 text-muted small">
          Aapke assigned students ki koi active chat nahi mili.
        </div>
      ) : (
        <div className="row g-3">
          <div className="col-md-4">
            <div className="list-group rounded-3 overflow-auto" style={{ maxHeight: 420 }}>
              {threads.map((t) => {
                const selected = t.userId === activeThread?.userId;
                return (
                  <button
                    key={t.userId}
                    type="button"
                    onClick={() => setActiveUserId(t.userId)}
                    className={`list-group-item list-group-item-action d-flex justify-content-between align-items-start ${
                      selected ? 'active' : ''
                    }`}
                  >
                    <div className="min-w-0 me-2">
                      <div className="fw-semibold small text-truncate">{t.studentName}</div>
                      <div className="small opacity-75 text-truncate">
                        {t.lastMessage || 'No messages yet'}
                      </div>
                    </div>
                    {t.unreadByFreelancer > 0 && (
                      <span className="badge rounded-pill bg-warning text-dark">
                        {t.unreadByFreelancer}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="col-md-8 d-flex flex-column border rounded-3 p-3" style={{ minHeight: 420 }}>
            <div className="border-bottom pb-2 mb-3">
              <div className="fw-bold small text-dark">{activeThread?.studentName}</div>
              <div className="text-muted small">
                {activeThread?.studentEmail || ''} {activeThread?.studentPhone ? `• ${activeThread.studentPhone}` : ''}
              </div>
            </div>

            <div className="flex-grow-1 overflow-auto d-flex flex-column gap-2 mb-3" style={{ maxHeight: 280 }}>
              {(activeThread?.messages || []).map((msg) => {
                const mine = msg.senderRole === 'freelancer';
                return (
                  <div
                    key={msg.id}
                    className={`p-2.5 rounded-3 small ${
                      mine ? 'bg-primary text-white align-self-end' : 'bg-light border align-self-start'
                    }`}
                    style={{ maxWidth: '80%' }}
                  >
                    <div className="fw-semibold" style={{ fontSize: '0.72rem', opacity: 0.85 }}>
                      {msg.senderName} ({msg.senderRole})
                    </div>
                    <div>{msg.text}</div>
                  </div>
                );
              })}
            </div>

            <form onSubmit={handleSend} className="d-flex gap-2">
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Write reply to student..."
                value={reply}
                onChange={(e) => setReply(e.target.value)}
              />
              <button type="submit" disabled={sending} className="btn btn-sm btn-primary px-3 fw-semibold">
                {sending ? 'Sending...' : 'Send'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}