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
    text: 'Hi! 👋 Main CareerCounselor AI Advisor hoon. Pehle apna naam batayein, phir mobile number. Uske baad aap website par available courses aur admission guidance ke baare mein mujhse pooch sakte hain.',
  },
];

const QUICK_QUESTIONS = [
  'B.Tech ki eligibility kya hai?',
  'MBA ke baare mein batao',
  'Medical courses kaun se hain?',
  'CareerCounselor par available courses',
];

function makeId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export default function AiCounselingChat() {
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [input, setInput] = useState('');
  const [step, setStep] = useState(0); // 0=name, 1=phone, 2=website-grounded AI chat
  const [saving, setSaving] = useState(false);
  const [leadData, setLeadData] = useState({
    name: '',
    phone: '',
    stream: '',
    city: '',
  });
  const [leadSaved, setLeadSaved] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    if (!auth) return undefined;
    return onAuthStateChanged(auth, (currentUser) => setUser(currentUser || null));
  }, []);

  useEffect(() => {
    if (open) endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open, saving]);

  const addMessage = (sender, text, sources = []) => {
    setMessages((previous) => [
      ...previous,
      { id: makeId(), sender, text, sources },
    ]);
  };

  async function submitLeadToDb(finalLead) {
    const payload = {
      uid: user?.uid || '',
      name: finalLead.name || user?.displayName || 'Student',
      studentName: finalLead.name || user?.displayName || 'Student',
      email: user?.email || '',
      phone: finalLead.phone,
      stream: finalLead.stream || 'Not selected yet',
      interestArea: finalLead.stream || 'Not selected yet',
      city: finalLead.city || '',
      notes: 'Submitted via AI Counseling Chat Widget',
      status: 'New Inquiry',
    };

    await createCounselingRequest(payload);

    // Keep the existing counselor dashboard chat integration for logged-in students.
    if (user?.uid) {
      await sendChatMessage({
        userId: user.uid,
        senderRole: 'student',
        senderName: payload.name,
        senderEmail: payload.email,
        text: `I requested admission/career guidance. Please contact me at ${payload.phone}.`,
        studentMeta: {
          studentName: payload.name,
          studentEmail: payload.email,
          studentPhone: payload.phone,
        },
      }).catch((error) => console.error('Counselor chat sync failed:', error));
    }

    setLeadSaved(true);
    toast.success('Counseling request submitted successfully.');
    addMessage(
      'ai',
      `Thank you, ${payload.name}! ✅ Aapki enquiry Admin/Counselor dashboard mein save ho gayi hai. Ab aap apna course, fees, eligibility ya admission se related sawal pooch sakte hain. Main pehle CareerCounselor website ka available data check karunga.`
    );
  }

  async function askWebsiteAI(question) {
    const history = messages
      .filter((message) => message.sender === 'student' || message.sender === 'ai')
      .slice(-10)
      .map((message) => ({
        role: message.sender === 'student' ? 'user' : 'model',
        text: message.text,
      }));

    const response = await fetch('/api/ai-counselor', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: question,
        studentName: leadData.name || user?.displayName || 'Student',
        history,
      }),
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(result.error || result.reply || 'AI service request failed.');
    }

    return {
      reply: result.reply || 'Is sawal ka verified jawab abhi nahi mil saka.',
      sources: Array.isArray(result.sources) ? result.sources : [],
      fetchedAt: result.fetchedAt || null,
    };
  }

  async function processReply(rawText) {
    const text = rawText.trim();
    if (!text || saving) return;

    setInput('');
    addMessage('student', text);

    if (step === 0) {
      if (text.length < 2) {
        addMessage('ai', 'Please apna valid naam enter karein.');
        return;
      }

      setLeadData((previous) => ({ ...previous, name: text }));
      setStep(1);
      addMessage('ai', `Nice to meet you, ${text}! 😊 Ab apna 10-digit mobile number enter karein.`);
      return;
    }

    if (step === 1) {
      const digits = text.replace(/\D/g, '');
      if (digits.length !== 10) {
        addMessage('ai', 'Please India ka valid 10-digit mobile number enter karein.');
        return;
      }

      const finalLead = {
        ...leadData,
        phone: digits,
        stream: 'Not selected yet',
      };

      setLeadData(finalLead);
      setSaving(true);

      try {
        await submitLeadToDb(finalLead);
        setStep(2);
      } catch (error) {
        console.error('Lead submission failed:', error);
        addMessage('ai', 'Aapki enquiry save nahi ho paayi. Please dobara try karein.');
        toast.error(error?.message || 'Enquiry save nahi ho paayi.');
      } finally {
        setSaving(false);
      }
      return;
    }

    // After mobile verification/save, every question goes to live website fetch + Gemini.
    setSaving(true);
    try {
      const result = await askWebsiteAI(text);
      addMessage('ai', result.reply, result.sources);
    } catch (error) {
      console.error('AI counselor request failed:', error);
      addMessage(
        'ai',
        'Maaf kijiye, abhi website data ya AI service access nahi ho pa rahi. Thodi der baad dobara try karein ya counselor se callback request karein.'
      );
      toast.error(error?.message || 'AI response failed.');
    } finally {
      setSaving(false);
    }

    // Preserve the existing Firebase counselor chat sync.
    if (user?.uid) {
      await sendChatMessage({
        userId: user.uid,
        senderRole: 'student',
        senderName: leadData.name || user.displayName || 'Student',
        senderEmail: user.email || '',
        text,
      }).catch((error) => console.error('Student message sync failed:', error));
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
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
                  Website-based admission guidance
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
            {messages.map((message) => (
              <div
                key={message.id}
                className={`ai-msg p-2 rounded-3 small ${
                  message.sender === 'student'
                    ? 'ai-msg-user align-self-end'
                    : 'ai-msg-bot align-self-start'
                }`}
              >
                <div>{message.text}</div>

                {message.sources?.length > 0 && (
                  <div className="ai-chat-sources mt-2 pt-2 border-top">
                    <div className="fw-semibold mb-1">Website sources:</div>
                    {message.sources.map((source) => (
                      <a
                        key={source.url}
                        href={source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="d-block small"
                      >
                        {source.title || source.url}
                        <i className="bi bi-box-arrow-up-right ms-1" />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {step === 2 && !saving && (
              <div className="d-flex flex-wrap gap-1 mt-1">
                {QUICK_QUESTIONS.map((question) => (
                  <button
                    key={question}
                    type="button"
                    onClick={() => processReply(question)}
                    className="btn btn-sm btn-outline-primary rounded-pill py-1 px-2"
                    style={{ fontSize: '0.75rem' }}
                  >
                    {question}
                  </button>
                ))}
              </div>
            )}

            {saving && (
              <div className="small text-muted align-self-start d-flex align-items-center gap-2">
                <span className="spinner-border spinner-border-sm" />
                {step === 1 ? 'Saving your enquiry...' : 'Website data check ho raha hai, AI answer bana raha hai...'}
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form
            onSubmit={(event) => {
              event.preventDefault();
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
                    ? '10-digit mobile number...'
                    : 'Courses, fees, eligibility ke baare mein poochhein...'
              }
              value={input}
              disabled={saving}
              onChange={(event) => setInput(event.target.value)}
              maxLength={500}
              autoComplete={step === 1 ? 'tel' : 'off'}
            />
            <button
              type="submit"
              disabled={saving || !input.trim()}
              className="btn btn-sm btn-primary rounded-circle d-inline-flex align-items-center justify-content-center flex-shrink-0"
              style={{ width: 36, height: 36 }}
              aria-label="Send message"
            >
              <i className="bi bi-send-fill" style={{ fontSize: '0.8rem' }} />
            </button>
          </form>
        </div>
      )}

      <style jsx>{`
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
          width: min(380px, calc(100vw - 32px));
          height: min(560px, calc(100dvh - 110px));
          z-index: 2040;
          background: rgba(255, 255, 255, 0.97);
          border: 1px solid rgba(203, 213, 225, 0.8);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
          box-shadow: 0 18px 40px -16px rgba(15, 23, 42, 0.4);
        }
        .ai-chat-header {
          background: linear-gradient(135deg, #0b2545 0%, #2563eb 100%);
        }
        .ai-avatar {
          width: 36px;
          height: 36px;
          background: rgba(255, 255, 255, 0.18);
        }
        .ai-chat-body {
          background: #f8fafc;
        }
        .ai-msg {
          max-width: 90%;
          line-height: 1.5;
          white-space: pre-wrap;
          overflow-wrap: anywhere;
        }
        .ai-msg-bot {
          background: #fff;
          border: 1px solid #e2e8f0;
          color: #0b2545;
        }
        .ai-msg-user {
          background: linear-gradient(135deg, #2563eb 0%, #4f46e5 100%);
          color: #fff;
        }
        .ai-chat-sources a {
          color: #1d4ed8;
          text-decoration: underline;
          overflow-wrap: anywhere;
        }
        @media (max-width: 575px) {
          .ai-chat-box {
            right: 10px;
            bottom: 72px;
            width: calc(100vw - 20px);
            height: min(590px, calc(100dvh - 92px));
          }
          .ai-chat-fab {
            right: 14px;
            bottom: 14px;
          }
        }
      `}</style>
    </>
  );
}
