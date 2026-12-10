'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  clearChatThread,
  deleteChatMessage,
  editChatMessage,
  markThreadRead,
  sendChatMessage,
  subscribeStudentChat,
} from '@/services/advisorChatDb';

const formatTime = (ts) =>
  ts ? new Date(ts).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : '';

const formatDayLabel = (ts) => {
  if (!ts) return '';
  const d = new Date(ts);
  const now = new Date();
  const isToday =
    d.getDate() === now.getDate() &&
    d.getMonth() === now.getMonth() &&
    d.getFullYear() === now.getFullYear();
  return isToday
    ? 'Today'
    : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

export default function StudentAdvisorChatSection({ userId, profile, onNotify }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');
  const bottomRef = useRef(null);
  const notifyRef = useRef(onNotify);
  notifyRef.current = onNotify;

  useEffect(() => {
    if (!userId) return;
    markThreadRead(userId, 'student').catch(() => {});
    const unsub = subscribeStudentChat(userId, (list) => {
      setMessages(list);
      markThreadRead(userId, 'student').catch(() => {});
    });
    return () => unsub();
  }, [userId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length]);

  const groupedMessages = useMemo(() => {
    let prevDay = '';
    return messages.map((m) => {
      const dayKey = m.createdAt ? new Date(m.createdAt).toDateString() : '';
      const showDayBadge = Boolean(dayKey && dayKey !== prevDay);
      if (dayKey) prevDay = dayKey;
      return { ...m, showDayBadge };
    });
  }, [messages]);

  const runAction = useCallback(async (fn, successMsg, fallbackMsg) => {
    try {
      await fn();
      if (successMsg) notifyRef.current?.(successMsg);
    } catch (err) {
      notifyRef.current?.(err?.message || fallbackMsg);
    }
  }, []);

  const handleSend = useCallback(
    async (e) => {
      e.preventDefault();
      const clean = text.trim();
      if (!clean || !userId || sending) return;
      setSending(true);
      try {
        await sendChatMessage({
          userId,
          senderRole: 'student',
          senderName: profile?.name || 'Student',
          text: clean,
          studentMeta: {
            studentName: profile?.name || '',
            studentEmail: profile?.email || '',
            studentPhone: profile?.phone || '',
          },
        });
        setText('');
      } catch (err) {
        notifyRef.current?.(err?.message || 'Failed to send message');
      } finally {
        setSending(false);
      }
    },
    [text, userId, sending, profile]
  );

  const handleSaveEdit = useCallback(
    (messageId) => {
      const clean = editText.trim();
      if (!clean || !userId) return;
      return runAction(
        async () => {
          await editChatMessage(userId, messageId, clean);
          setEditingId(null);
          setEditText('');
        },
        'Message updated',
        'Update failed'
      );
    },
    [editText, userId, runAction]
  );

  const handleDelete = useCallback(
    (messageId) =>
      userId
        ? runAction(() => deleteChatMessage(userId, messageId), 'Message deleted', 'Delete failed')
        : null,
    [userId, runAction]
  );

  const handleClearAll = useCallback(
    () =>
      userId && window.confirm('Clear entire chat history?')
        ? runAction(() => clearChatThread(userId), 'Chat cleared', 'Clear failed')
        : null,
    [userId, runAction]
  );

  return (
    <div
      className="ud-glass rounded-3 rounded-md-4 overflow-hidden d-flex flex-column w-100"
      style={{ height: 'calc(100dvh - 82px)', minHeight: 0 }}
    >
      <div className="px-2.5 px-sm-3 px-md-4 py-2 bg-success text-white d-flex align-items-center justify-content-between gap-2 flex-shrink-0">
        <div className="d-flex align-items-center gap-2 min-w-0">
          <span
            className="rounded-circle bg-white text-success d-inline-flex align-items-center justify-content-center flex-shrink-0"
            style={{ width: 32, height: 32 }}
          >
            <i className="bi bi-headset"></i>
          </span>
          <div className="lh-sm min-w-0">
            <div className="fw-bold small text-truncate">Advisor Desk</div>
            <div className="text-white-75 text-truncate" style={{ fontSize: '0.7rem' }}>
              Online • Direct Chat
            </div>
          </div>
        </div>

        <div className="d-flex align-items-center gap-1 flex-shrink-0">
          <span className="badge bg-white bg-opacity-20 text-dark fw-normal d-none d-sm-inline">
            {messages.length}
          </span>
          {messages.length > 0 && (
            <button
              type="button"
              onClick={handleClearAll}
              className="btn btn-sm btn-light text-danger rounded-pill px-2.5 py-1 fw-semibold"
              style={{ fontSize: '0.75rem' }}
            >
              <i className="bi bi-trash3 me-1"></i>Clear
            </button>
          )}
        </div>
      </div>

      <div
        className="flex-grow-1 p-2.5 p-sm-3 p-md-4 d-flex flex-column gap-2 overflow-y-auto"
        style={{ backgroundColor: '#efeae2', minHeight: 0 }}
      >
        {groupedMessages.length === 0 ? (
          <div className="m-auto text-center px-2">
            <div className="bg-white rounded-4 shadow-sm p-3 p-sm-4 d-inline-block" style={{ maxWidth: 360 }}>
              <i className="bi bi-chat-dots text-success fs-3 d-block mb-1.5"></i>
              <div className="fw-bold small text-dark mb-1">Chat with Your Advisor</div>
              <div className="small text-muted">Ask about colleges, fees, cutoffs, or admissions.</div>
            </div>
          </div>
        ) : (
          groupedMessages.map((m) => {
            const isMine = m.senderRole === 'student';
            const isEditing = editingId === m.id;

            return (
              <div key={m.id} className="d-flex flex-column gap-1.5">
                {m.showDayBadge && (
                  <div className="text-center my-1">
                    <span className="badge bg-white text-secondary shadow-sm px-2.5 py-1 rounded-pill fw-normal">
                      {formatDayLabel(m.createdAt)}
                    </span>
                  </div>
                )}

                <div className={`d-flex flex-column ${isMine ? 'align-items-end' : 'align-items-start'}`}>
                  <div
                    className={`rounded-4 px-3 py-2 shadow-sm ${
                      isMine ? 'bg-success-subtle text-dark' : 'bg-white text-dark'
                    }`}
                    style={{ maxWidth: '88%' }}
                  >
                    {!isMine && (
                      <div className="fw-bold text-success mb-0.5" style={{ fontSize: '0.7rem' }}>
                        {m.senderName || 'Advisor'}
                      </div>
                    )}

                    {isEditing ? (
                      <div className="d-flex flex-column gap-1.5" style={{ minWidth: 190 }}>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          value={editText}
                          onChange={(e) => setEditText(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleSaveEdit(m.id);
                            } else if (e.key === 'Escape') {
                              setEditingId(null);
                            }
                          }}
                          autoFocus
                        />
                        <div className="d-flex justify-content-end gap-1">
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="btn btn-sm btn-light border py-0 px-2"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSaveEdit(m.id)}
                            className="btn btn-sm btn-success py-0 px-2"
                          >
                            Save
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="small text-break" style={{ lineHeight: 1.4 }}>
                          {m.text}
                        </div>
                        <div className="d-flex align-items-center justify-content-end gap-2 mt-1">
                          <span className="text-muted" style={{ fontSize: '0.66rem' }}>
                            {m.edited ? 'edited • ' : ''}
                            {formatTime(m.createdAt)}
                          </span>

                          {isMine && (
                            <span className="d-inline-flex align-items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingId(m.id);
                                  setEditText(m.text);
                                }}
                                className="btn btn-link p-0 text-secondary text-decoration-none"
                                style={{ fontSize: '0.75rem' }}
                                title="Edit"
                                aria-label="Edit message"
                              >
                                <i className="bi bi-pencil"></i>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDelete(m.id)}
                                className="btn btn-link p-0 text-danger text-decoration-none"
                                style={{ fontSize: '0.75rem' }}
                                title="Delete"
                                aria-label="Delete message"
                              >
                                <i className="bi bi-trash"></i>
                              </button>
                            </span>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      <form
        onSubmit={handleSend}
        className="p-2 px-sm-3 bg-white border-top d-flex align-items-center gap-2 flex-shrink-0"
      >
        <input
          type="text"
          className="form-control rounded-pill bg-light border-0 px-3 py-2 small"
          placeholder="Type a message..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={sending}
        />
        <button
          type="submit"
          disabled={sending || !text.trim()}
          className="btn btn-success rounded-circle d-inline-flex align-items-center justify-content-center flex-shrink-0"
          style={{ width: 38, height: 38 }}
          aria-label="Send message"
        >
          <i className="bi bi-send-fill"></i>
        </button>
      </form>
    </div>
  );
}