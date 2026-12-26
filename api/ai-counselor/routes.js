import { NextResponse } from 'next/server';

export async function POST(req) {
  try {
    const { message, colleges = [], studentName = '' } = await req.json();
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { reply: 'AI key configure nahi hai. Please .env.local mein GEMINI_API_KEY add karein.' },
        { status: 500 }
      );
    }

    const collegeContext = (colleges || [])
      .slice(0, 25)
      .map(
        (c) =>
          `${c.name || ''} | City: ${c.city || ''} | Course: ${c.courses || c.stream || ''} | Fees: ${c.fees || 'N/A'}`
      )
      .join('\n');

    const systemPrompt = `
You are CareerCounselor AI Advisor for https://www.careercounselor.co.in/.
Answer in friendly, short Hinglish (max 3-4 lines).
Always prioritize ONLY the real college data provided below. If a student asks about something not in the list, politely ask them to request a callback from our counselor.
Student Name: ${studentName || 'Student'}

Real Colleges Database:
${collegeContext || 'Use general admission guidance and invite student for callback.'}
`.trim();

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            { role: 'user', parts: [{ text: `${systemPrompt}\n\nStudent Question: ${message}` }] },
          ],
        }),
      }
    );

    const data = await res.json();
    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      'Main abhi iska exact answer nahi de pa raha hoon. Hamare counselor aapko call par guide karenge.';

    return NextResponse.json({ reply });
  } catch {
    return NextResponse.json(
      { reply: 'Server busy hai, thodi der baad try karein.' },
      { status: 500 }
    );
  }
}