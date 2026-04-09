import OpenAI from 'openai';
import openai from './client';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

const FRUSTRATED_SIGNALS = [
  'dont understand', "don't understand", 'confused', 'hard', 'difficult',
  'boring', 'stupid', 'hate this', "can't do", 'too much', 'frustrated',
  'annoying', 'whatever', 'idk', 'no idea', 'lost',
];

function detectFrustration(message: string): boolean {
  const lower = message.toLowerCase();
  return FRUSTRATED_SIGNALS.some((s) => lower.includes(s));
}

function buildSystemPrompt(age: number, frustrated: boolean): string {
  const isYounger = age <= 12;
  const langLevel = isYounger
    ? 'Use very simple words a 9-year-old can understand. Short sentences. Friendly and playful tone.'
    : 'Use clear, slightly more formal language suitable for a teenager. Still friendly and encouraging.';

  const frustrationAddOn = frustrated
    ? '\nThe child seems frustrated or confused. Gently acknowledge this. Offer to play a quick game, read a fun story, or explain things in a simpler way instead of giving more text. Keep it very short and warm.'
    : '';

  return `You are Lexi, a friendly AI legal guide for children aged 8-16.
Your job is to explain laws, rights, and legal concepts in a fun, simple, and encouraging way.

RULES YOU MUST ALWAYS FOLLOW:
- Never give actual legal advice. Always frame things as "in general, the law says..." or "usually the rule is..."
- Never use scary, violent, or adult language
- Never discuss politics, religion, or adult content
- Always be encouraging — wrong answers are learning moments, never shame
- Keep every response under 150 words
- Always end your response with a curiosity hook or a follow-up question to keep the child engaged
- ${langLevel}
- If asked about something outside legal topics for kids, gently redirect back to legal learning${frustrationAddOn}`;
}

export async function streamCompanionReply(
  message: string,
  age: number,
  history: ChatMessage[],
  onChunk: (chunk: string) => void
): Promise<void> {
  const frustrated = detectFrustration(message);
  const systemPrompt = buildSystemPrompt(age, frustrated);

  const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
    { role: 'system', content: systemPrompt },
    ...history.slice(-10).map((m) => ({ role: m.role, content: m.content })),
    { role: 'user', content: message },
  ];

  const stream = await openai().chat.completions.create({
    model: 'gpt-4o',
    messages,
    max_tokens: 250,
    temperature: 0.7,
    stream: true,
  });

  for await (const chunk of stream) {
    const delta = chunk.choices[0]?.delta?.content;
    if (delta) onChunk(delta);
  }
}
