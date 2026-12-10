'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  clearAllChatThreads,
  clearChatThread,
  deleteChatMessage,
  editChatMessage,
  markThreadRead,
  sendChatMessage,
  subscribeAllChatThreads,
} from '@/services/advisorChatDb';

const formatTime = (ts) =>
  ts ? new Date(ts).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : '';

export default function AdminAdvisorChatSection({ adminName = 'Admin Counselor' }) {
  const [threads, setThreads] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [search, setSearch] = useState('');
  const [replyText, setReplyText] = useState('');
  const [sending, setSending] = useState(false);
  const [clearingAll, setClearingAll] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');
  const bottomRef = useRef(null);

  useEffect(() => {
    const unsub = subscribeAllChatThreads((list) => {
      setThreads(list);
      setSelectedUserId((prev) =>
        list.some((t) => t.userId === prev) ? prev : list[0]?.userId || null
      );
    });
    return () => unsub();
  }, []);

  const filteredThreads = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return threads;
    return threads.filter((t) =>
      [t.studentName, t.studentEmail, t.lastMessage].some((v) =>
        (v || '').toLowerCase().includes(q)
      )
    );
  }, [threads, search]);

  const activeThread = useMemo(
    () => threads.find((t) => t.userId === selectedUserId) || null,
    [threads, selectedUserId]
  );

  useEffect(() => {
    if (activeThread?.userId && activeThread.unreadByAdmin > 0) {
      markThreadRead(activeThread.userId, 'admin').catch(() => {});
    }
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeThread?.userId, activeThread?.messages?.length, activeThread?.unreadByAdmin]);

  const handleAdminReply = useCallback(
    async (e) => {
      e.preventDefault();
      const clean = replyText.trim();
      if (!clean || !activeThread?.userId || sending) return;
      setSending(true);
      try {
        await sendChatMessage({
          userId: activeThread.userId,
          senderRole: 'admin',
          senderName: adminName,
          text: clean,
        });
        setReplyText('');
      } finally {
        setSending(false);
      }
    },
    [replyText, activeThread?.userId, sending, adminName]
  );

  const handleSaveEdit = useCallback(
    async (messageId) => {
      const clean = editText.trim();
      if (!clean || !activeThread?.userId) return;
      await editChatMessage(activeThread.userId, messageId, clean);
      setEditingId(null);
      setEditText('');
    },
    [editText, activeThread?.userId]
  );

  const handleDeleteMessage = useCallback(
    async (messageId) => {
      if (activeThread?.userId) await deleteChatMessage(activeThread.userId, messageId);
    },
    [activeThread?.userId]
  );

  const handleDeleteThread = useCallback(async () => {
    if (!activeThread?.userId) return;
    if (!window.confirm(`Delete conversation with ${activeThread.studentName} from DB?`)) return;
    await clearChatThread(activeThread.userId);
    setSelectedUserId(null);
  }, [activeThread?.userId, activeThread?.studentName]);

  const handleClearAllChats = useCallback(async () => {
    if (!threads.length || clearingAll) return;
    if (!window.confirm('Clear ALL student chats from the database? This cannot be undone.')) return;
    setClearingAll(true);
    try {
      await clearAllChatThreads();
      setSelectedUserId(null);
      setEditingId(null);
    } finally {
      setClearingAll(false);
    }
  }, [threads.length, clearingAll]);

  return (
    <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
      <div className="row g-0" style={{ minHeight: 500 }}>
        <div className="col-12 col-md-4 border-end bg-white d-flex flex-column">
          <div className="p-3 bg-dark text-white d-flex align-items-center justify-content-between gap-2">
            <span className="fw-bold small text-truncate">Student Chats ({threads.length})</span>
            {threads.length > 0 && (
              <button
                type="button"
                onClick={handleClearAllChats}
                disabled={clearingAll}
                className="btn btn-sm btn-outline-danger rounded-pill px-2.5 py-0.5 flex-shrink-0"
                title="Clear all chats from DB"
              >
                <i className="bi bi-trash3 me-1"></i>
                {clearingAll ? 'Clearing...' : 'Clear All'}
              </button>
            )}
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
              <div className="p-4 text-center small text-muted">No student chats in DB.</div>
            ) : (
              filteredThreads.map((t) => {
                const isSelected = t.userId === activeThread?.userId;
                return (
                  <button
                    key={t.userId}
                    type="button"
                    onClick={() => {
                      setEditingId(null);
                      setSelectedUserId(t.userId);
                    }}
                    className={`list-group-item list-group-item-action text-start py-2 px-3 ${
                      isSelected ? 'active' : ''
                    }`}
                  >
                    <div className="d-flex justify-content-between align-items-center">
                      <span className="fw-bold small text-truncate">{t.studentName}</span>
                      {t.unreadByAdmin > 0 && !isSelected && (
                        <span className="badge rounded-pill bg-success">New</span>
                      )}
                    </div>
                    <div className={`small text-truncate ${isSelected ? 'text-white-50' : 'text-muted'}`}>
                      {t.lastMessage || t.studentEmail}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        <div className="col-12 col-md-8 d-flex flex-column">
          {!activeThread ? (
            <div className="m-auto text-center text-muted p-4 small">
              Select a student conversation to reply.
            </div>
          ) : (
            <>
              <div className="px-3 py-2 bg-success text-white d-flex justify-content-between align-items-center gap-2">
                <div className="lh-sm min-w-0">
                  <div className="fw-bold small text-truncate">{activeThread.studentName}</div>
                  <div className="small text-white-50 text-truncate" style={{ fontSize: '0.72rem' }}>
                    {[activeThread.studentEmail, activeThread.studentPhone].filter(Boolean).join(' • ')}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleDeleteThread}
                  className="btn btn-sm btn-outline-light rounded-pill px-2.5 py-1 flex-shrink-0"
                >
                  <i className="bi bi-trash3 me-1"></i>Delete Chat
                </button>
              </div>

              <div
                className="flex-grow-1 p-3 d-flex flex-column gap-2 overflow-y-auto"
                style={{ maxHeight: 370, backgroundColor: '#efeae2' }}
              >
                {activeThread.messages.map((m) => {
                  const isAdmin = m.senderRole === 'admin';
                  const isEditing = isAdmin && editingId === m.id;

                  return (
                    <div
                      key={m.id}
                      className={`d-flex flex-column ${isAdmin ? 'align-items-end' : 'align-items-start'}`}
                    >
                      <div
                        className={`rounded-4 px-3 py-2 shadow-sm ${
                          isAdmin ? 'bg-success-subtle text-dark' : 'bg-white text-dark'
                        }`}
                        style={{ maxWidth: '80%' }}
                      >
                        <div
                          className={`fw-bold mb-1 ${isAdmin ? 'text-success' : 'text-primary'}`}
                          style={{ fontSize: '0.7rem' }}
                        >
                          {m.senderName}
                        </div>

                        {isEditing ? (
                          <div className="d-flex flex-column gap-1">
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
                                className="btn btn-xs btn-light border py-0 px-2 small"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSaveEdit(m.id)}
                                className="btn btn-xs btn-success py-0 px-2 small"
                              >
                                Save
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <div className="small text-break">{m.text}</div>
                            <div className="d-flex align-items-center justify-content-end gap-2 mt-1">
                              <span className="text-muted" style={{ fontSize: '0.66rem' }}>
                                {m.edited ? 'edited • ' : ''}
                                {formatTime(m.createdAt)}
                              </span>

                              {isAdmin && (
                                <span className="d-inline-flex gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingId(m.id);
                                      setEditText(m.text);
                                    }}
                                    className="btn btn-link p-0 text-secondary"
                                    style={{ fontSize: '0.72rem' }}
                                    title="Edit message"
                                  >
                                    <i className="bi bi-pencil"></i>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteMessage(m.id)}
                                    className="btn btn-link p-0 text-danger"
                                    style={{ fontSize: '0.72rem' }}
                                    title="Delete message"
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
                  );
                })}
                <div ref={bottomRef} />
              </div>

              <form onSubmit={handleAdminReply} className="p-2 bg-light border-top d-flex gap-2">
                <input
                  type="text"
                  className="form-control form-control-sm rounded-pill px-3 py-2"
                  placeholder="Write reply to student..."
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  disabled={sending}
                  required
                />
                <button
                  type="submit"
                  disabled={sending || !replyText.trim()}
                  className="btn btn-success rounded-circle d-inline-flex align-items-center justify-content-center flex-shrink-0"
                  style={{ width: 38, height: 38 }}
                  aria-label="Send reply"
                >
                  <i className="bi bi-send-fill"></i>
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}