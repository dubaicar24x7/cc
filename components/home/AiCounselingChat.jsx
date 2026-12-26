'use client';

import { useEffect, useRef, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { toast } from 'sonner';
import { auth } from '@/services/firebase';
import { createCounselingRequest } from '@/services/counselingSyncDb';
import { sendChatMessage } from '@/services/advisorChatDb';

const INITIAL_MESSAGES = [
  {
    id: 'welcome',
    sender: 'ai',
    text: 'Hi! Main CareerCounselor AI Advisor hoon. College shortlist ya admission guidance ke liye aapka Naam kya hai?',
  },
];

const QUICK_STREAMS = ['B.Tech / Engineering', 'MBA / PGDM', 'MBBS / Medical', 'BCA / MCA'];

export default function AiCounselingChat({ colleges = [] }) {
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [input, setInput] = useState('');
  const [step, setStep] = useState(0); // 0: name, 1: phone, 2: course, 3: done/free chat
  const [saving, setSaving] = useState(false);
  const [leadData, setLeadData] = useState({
    name: '',
    phone: '',
    stream: '',
    city: '',
  });

  const endRef = useRef(null);

  useEffect(() => {
    if (!auth) return;
    return onAuthStateChanged(auth, (u) => setUser(u || null));
  }, []);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open]);

  const addMessage = (sender, text) => {
    setMessages((prev) => [...prev, { id: `${Date.now()}-${Math.random()}`, sender, text }]);
  };

  async function submitLeadToDb(finalLead) {
    setSaving(true);
    try {
      const payload = {
        uid: user?.uid || '',
        name: finalLead.name || user?.displayName || 'Student',
        studentName: finalLead.name || user?.displayName || 'Student',
        email: user?.email || '',
        phone: finalLead.phone,
        stream: finalLead.stream,
        interestArea: finalLead.stream,
        city: finalLead.city || '',
        notes: 'Submitted via AI Counseling Chat Widget',
        status: 'New Inquiry',
      };

      await createCounselingRequest(payload);

      if (user?.uid) {
        await sendChatMessage({
          userId: user.uid,
          senderRole: 'student',
          senderName: payload.name,
          senderEmail: payload.email,
          text: `Hi, I am interested in ${payload.stream}. Please call me at ${payload.phone}.`,
          studentMeta: {
            studentName: payload.name,
            studentEmail: payload.email,
            studentPhone: payload.phone,
          },
        }).catch(() => {});
      }

      toast.success('Counseling request submitted! Advisor will contact you soon.');
      addMessage(
        'ai',
        `Thank you, ${payload.name}! Aapki request ${payload.stream} ke liye Admin & Counselor dashboard mein save ho gayi hai. Hamare advisor jald hi ${payload.phone} par call karenge. Ab aap koi bhi sawal pooch sakte hain.`
      );
    } catch (err) {
      addMessage('ai', 'Sorry, request save karne mein dikkat aayi. Please dobara try karein.');
      toast.error(err?.message || 'Submission failed');
    } finally {
      setSaving(false);
    }
  }

  async function processReply(rawText) {
    const text = rawText.trim();
    if (!text || saving) return;

    addMessage('student', text);
    setInput('');

    if (step === 0) {
      setLeadData((p) => ({ ...p, name: text }));
      setStep(1);
      setTimeout(() => {
        addMessage(
          'ai',
          `Nice to meet you, ${text}! Aapka 10-digit Phone Number kya hai taaki advisor connect kar sakein?`
        );
      }, 300);
      return;
    }

    if (step === 1) {
      const digits = text.replace(/\D/g, '');
      if (digits.length < 10) {
        setTimeout(() => {
          addMessage('ai', 'Please valid 10-digit mobile number enter karein.');
        }, 250);
        return;
      }
      setLeadData((p) => ({ ...p, phone: digits.slice(-10) }));
      setStep(2);
      setTimeout(() => {
        addMessage(
          'ai',
          'Great! Aap kis Course / Stream mein admission dekh rahe hain? (Neeche se select karein ya type karein)'
        );
      }, 300);
      return;
    }

    if (step === 2) {
      const finalLead = { ...leadData, stream: text };
      setLeadData(finalLead);
      setStep(3);
      await submitLeadToDb(finalLead);
      return;
    }

    // Free follow-up chat after lead is saved
    setSaving(true);
    try {
      const res = await fetch('/api/ai-counselor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          colleges,
          studentName: leadData.name || user?.displayName || '',
        }),
      });
      const data = await res.json();
      addMessage('ai', data.reply || 'Message received! Advisor will reply soon.');
    } catch {
      addMessage('ai', 'Message sent! Hamare counselor jald reply karenge.');
    } finally {
      setSaving(false);
    }

    // Logged-in user hai toh Firebase chat thread mein bhi sync rahe
    if (user?.uid) {
      await sendChatMessage({
        userId: user.uid,
        senderRole: 'student',
        senderName: leadData.name || user.displayName || 'Student',
        senderEmail: user.email || '',
        text,
      }).catch(() => {});
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="ai-chat-fab btn rounded-pill shadow d-flex align-items-center gap-2 px-3 py-2 fw-semibold"
        aria-label="Open AI Counseling Chat"
      >
        <i className={`bi ${open ? 'bi-x-lg' : 'bi-chat-dots-fill'} fs-5`} />
        <span className="d-none d-sm-inline">{open ? 'Close' : 'AI Advisor'}</span>
      </button>

      {open && (
        <div className="ai-chat-box rounded-4 overflow-hidden d-flex flex-column">
          <div className="ai-chat-header p-3 text-white d-flex justify-content-between align-items-center">
            <div className="d-flex align-items-center gap-2">
              <span className="ai-avatar rounded-circle d-inline-flex align-items-center justify-content-center">
                <i className="bi bi-stars" />
              </span>
              <div className="lh-1">
                <div className="fw-bold small">CareerCounselor AI</div>
                <small className="opacity-75" style={{ fontSize: '0.72rem' }}>
                  Live Admission Helpdesk
                </small>
              </div>
            </div>
            <button
              type="button"
              className="btn-close btn-close-white btn-sm"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
            />
          </div>

          <div className="ai-chat-body flex-grow-1 p-3 d-flex flex-column gap-2 overflow-auto">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`ai-msg p-2.5 rounded-3 small ${
                  m.sender === 'student' ? 'ai-msg-user align-self-end' : 'ai-msg-bot align-self-start'
                }`}
              >
                {m.text}
              </div>
            ))}

            {step === 2 && !saving && (
              <div className="d-flex flex-wrap gap-1 mt-1">
                {QUICK_STREAMS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => processReply(s)}
                    className="btn btn-sm btn-outline-primary rounded-pill py-0 px-2"
                    style={{ fontSize: '0.75rem' }}
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}

            {saving && (
              <div className="small text-muted align-self-start">
                <span className="spinner-border spinner-border-sm me-1" />
                {step === 3 ? 'Advisor AI thinking...' : 'Saving request to Admin & Counselor...'}
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              processReply(input);
            }}
            className="p-2 bg-white border-top d-flex gap-2"
          >
            <input
              type="text"
              className="form-control form-control-sm rounded-pill px-3"
              placeholder={
                step === 0
                  ? 'Apna naam likhein...'
                  : step === 1
                  ? '10-digit phone number...'
                  : step === 2
                  ? 'Course/Stream likhein...'
                  : 'Ask about colleges, fees, cutoffs...'
              }
              value={input}
              disabled={saving}
              onChange={(e) => setInput(e.target.value)}
            />
            <button
              type="submit"
              disabled={saving || !input.trim()}
              className="btn btn-sm btn-primary rounded-circle d-inline-flex align-items-center justify-content-center flex-shrink-0"
              style={{ width: 34, height: 34 }}
              aria-label="Send message"
            >
              <i className="bi bi-send-fill" style={{ fontSize: '0.8rem' }} />
            </button>
          </form>
        </div>
      )}

      <style>{`
        .ai-chat-fab {
          position: fixed;
          right: 20px;
          bottom: 20px;
          z-index: 2040;
          background: linear-gradient(135deg, #2563eb 0%, #4f46e5 100%);
          color: #fff;
          border: none;
          transition: transform 0.2s ease;
        }
        .ai-chat-fab:hover {
          transform: translateY(-2px);
          color: #fff;
        }

        .ai-chat-box {
          position: fixed;
          right: 20px;
          bottom: 76px;
          width: min(350px, calc(100vw - 32px));
          height: 440px;
          z-index: 2040;
          background: rgba(255, 255, 255, 0.94);
          border: 1px solid rgba(203, 213, 225, 0.8);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
          box-shadow: 0 18px 40px -16px rgba(15, 23, 42, 0.4);
        }

        .ai-chat-header {
          background: linear-gradient(135deg, #0b2545 0%, #2563eb 100%);
        }

        .ai-avatar {
          width: 34px;
          height: 34px;
          background: rgba(255, 255, 255, 0.18);
        }

        .ai-chat-body {
          background: #f8fafc;
        }

        .ai-msg {
          max-width: 85%;
          line-height: 1.4;
          white-space: pre-line;
        }
        .ai-msg-bot {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          color: #0b2545;
        }
        .ai-msg-user {
          background: linear-gradient(135deg, #2563eb 0%, #4f46e5 100%);
          color: #ffffff;
        }
      `}</style>
    </>
  );
}