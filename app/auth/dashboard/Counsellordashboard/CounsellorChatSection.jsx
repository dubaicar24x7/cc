'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import {
  subscribeFreelancerChatThreads,
  sendChatMessage,
  markThreadRead,
} from '@/services/advisorChatDb';

const getInitials = (name = 'S') =>
  String(name)
    .trim()
    .split(/[\s@._-]+/)
    .filter(Boolean)
    .map((s) => s[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'S';

const formatTime = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
};

export default function FreelancerChatSection({
  userEmail = '',
  userName = '',
  assignedStudents = [],
}) {
  const [threads, setThreads] = useState([]);
  const [activeUserId, setActiveUserId] = useState('');
  const [search, setSearch] = useState('');
  const [reply, setReply] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  const assignedIds = useMemo(
    () =>
      (assignedStudents || [])
        .map((s) => s.uid || s.userId || '')
        .filter(Boolean),
    [assignedStudents]
  );

  useEffect(() => {
    if (!userEmail) return;
    return subscribeFreelancerChatThreads(
      userEmail,
      (list) => {
        setThreads(list);
        if (list.length && !activeUserId) {
          setActiveUserId(list[0].userId);
        }
      },
      assignedIds
    );
  }, [userEmail, assignedIds, activeUserId]);

  const filteredThreads = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return threads;
    return threads.filter((t) =>
      [t.studentName, t.studentEmail, t.studentPhone, t.lastMessage]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [threads, search]);

  const totalUnread = useMemo(
    () => threads.reduce((sum, t) => sum + (Number(t.unreadByFreelancer) || 0), 0),
    [threads]
  );

  const activeThread = useMemo(
    () => threads.find((t) => t.userId === activeUserId) || threads[0] || null,
    [threads, activeUserId]
  );

  useEffect(() => {
    if (!activeThread?.userId) return;
    markThreadRead(activeThread.userId, 'freelancer').catch(() => {});
  }, [activeThread?.userId, activeThread?.messages?.length]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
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
        text: reply.trim(),
      });
      setReply('');
    } catch (err) {
      toast.error(err?.message || 'Message send failed');
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="card border-0 shadow-sm rounded-4 overflow-hidden fc-chat-card">
      <div className="row g-0" style={{ minHeight: 500 }}>
        {/* Left Sidebar (Admin-style structure) */}
        <div className="col-12 col-md-4 border-end bg-white d-flex flex-column">
          <div className="p-3 fc-navy-bar text-white d-flex align-items-center justify-content-between gap-2">
            <div className="d-flex align-items-center gap-2 min-w-0">
              <span className="fc-brand-icon flex-shrink-0" style={{ width: 32, height: 32 }}>
                <i className="bi bi-chat-dots-fill small" />
              </span>
              <span className="fw-bold small text-truncate">
                Assigned Chats ({threads.length})
              </span>
            </div>
            <div className="d-flex align-items-center gap-1 flex-shrink-0">
              {totalUnread > 0 && (
                <span className="badge rounded-pill fc-amber-badge">{totalUnread}</span>
              )}
              <span className="badge rounded-pill text-bg-success-subtle text-success border border-success-subtle">
                <i className="bi bi-broadcast me-1" />Live
              </span>
            </div>
          </div>

          <div className="p-2 border-bottom bg-light">
            <input
              type="search"
              className="form-control form-control-sm rounded-pill"
              placeholder="Search student..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="list-group list-group-flush overflow-y-auto flex-grow-1" style={{ maxHeight: 420 }}>
            {filteredThreads.length === 0 ? (
              <div className="p-4 text-center small text-muted">
                <i className="bi bi-chat-square-text fs-4 d-block mb-2 opacity-50" />
                Aapke assigned students ki koi active chat nahi mili.
              </div>
            ) : (
              filteredThreads.map((t) => {
                const isSelected = t.userId === activeThread?.userId;
                return (
                  <button
                    key={t.userId}
                    type="button"
                    onClick={() => setActiveUserId(t.userId)}
                    className={`list-group-item list-group-item-action text-start py-2 px-3 d-flex align-items-center gap-2 ${
                      isSelected ? 'active fc-active-thread' : ''
                    }`}
                  >
                    <span
                      className="fc-avatar flex-shrink-0"
                      style={{ width: 34, height: 34 }}
                    >
                      {getInitials(t.studentName)}
                    </span>
                    <div className="min-w-0 flex-grow-1">
                      <div className="d-flex justify-content-between align-items-center gap-1">
                        <span className="fw-bold small text-truncate">{t.studentName}</span>
                        {t.unreadByFreelancer > 0 && !isSelected && (
                          <span className="badge rounded-pill fc-amber-badge fc-nav-badge">
                            {t.unreadByFreelancer}
                          </span>
                        )}
                      </div>
                      <div className={`small text-truncate ${isSelected ? 'text-white-50' : 'text-muted'}`}>
                        {t.lastMessage || t.studentEmail || 'No messages yet'}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Chat Pane (Admin-style structure) */}
        <div className="col-12 col-md-8 d-flex flex-column">
          {!activeThread ? (
            <div className="m-auto text-center text-muted p-4 small">
              Select an assigned student conversation to reply.
            </div>
          ) : (
            <>
              <div className="px-3 py-2 fc-navy-bar text-white d-flex justify-content-between align-items-center gap-2">
                <div className="d-flex align-items-center gap-2 lh-sm min-w-0">
                  <span
                    className="fc-avatar flex-shrink-0"
                    style={{ width: 34, height: 34 }}
                  >
                    {getInitials(activeThread.studentName)}
                  </span>
                  <div className="min-w-0">
                    <div className="fw-bold small text-truncate">{activeThread.studentName}</div>
                    <div className="small text-white-50 text-truncate" style={{ fontSize: '0.72rem' }}>
                      {[activeThread.studentEmail, activeThread.studentPhone].filter(Boolean).join(' • ')}
                    </div>
                  </div>
                </div>
                <span className="badge rounded-pill text-bg-light text-dark flex-shrink-0">
                  {(activeThread.messages || []).length} msgs
                </span>
              </div>

              <div
                className="flex-grow-1 p-3 d-flex flex-column gap-2 overflow-y-auto fc-messages-bg"
                style={{ maxHeight: 370 }}
              >
                {(activeThread.messages || []).map((msg) => {
                  const mine = msg.senderRole === 'freelancer';
                  const time = formatTime(msg.createdAt || msg.timestamp);
                  return (
                    <div
                      key={msg.id}
                      className={`d-flex flex-column ${mine ? 'align-items-end' : 'align-items-start'}`}
                    >
                      <div
                        className={`rounded-4 px-3 py-2 shadow-sm ${
                          mine ? 'fc-bubble-mine' : 'bg-white text-dark border'
                        }`}
                        style={{ maxWidth: '80%' }}
                      >
                        <div
                          className={`fw-bold mb-1 ${mine ? 'text-warning' : 'text-primary'}`}
                          style={{ fontSize: '0.7rem' }}
                        >
                          {mine ? 'You' : msg.senderName}
                        </div>
                        <div className="small text-break">{msg.text}</div>
                        {time && (
                          <div className="text-end mt-1" style={{ fontSize: '0.66rem', opacity: 0.72 }}>
                            {time}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
                <div ref={bottomRef} />
              </div>

              <form onSubmit={handleSend} className="p-2 bg-light border-top d-flex gap-2">
                <input
                  type="text"
                  className="form-control form-control-sm rounded-pill px-3 py-2"
                  placeholder="Write reply to student..."
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  disabled={sending}
                />
                <button
                  type="submit"
                  disabled={sending || !reply.trim()}
                  className="btn fc-send-btn rounded-circle d-inline-flex align-items-center justify-content-center flex-shrink-0"
                  style={{ width: 38, height: 38 }}
                  aria-label="Send reply"
                >
                  <i className="bi bi-send-fill" />
                </button>
              </form>
            </>
          )}
        </div>
      </div>

      <style jsx>{`
        .fc-chat-card {
          border: 1px solid #cbd5e1 !important;
        }
        .fc-navy-bar {
          background-color: #0b2545;
          border-bottom: 1px solid #1e3a5f;
        }
        .fc-active-thread {
          background-color: #0b2545 !important;
          border-color: #0b2545 !important;
          color: #ffffff !important;
        }
        .fc-amber-badge {
          background-color: #f59e0b;
          color: #0b2545;
          font-weight: 700;
        }
        .fc-messages-bg {
          background-color: #f8fafc;
        }
        .fc-bubble-mine {
          background-color: #0b2545;
          color: #ffffff;
        }
        .fc-send-btn {
          background-color: #f59e0b;
          color: #0b2545;
          border: 1px solid #d97706;
        }
        .fc-send-btn:disabled {
          opacity: 0.6;
        }
      `}</style>
    </div>
  );
}