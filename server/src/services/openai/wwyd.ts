import openai from './client';

export interface WWYDQuestion {
  situation: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  legalConcept: string;
}

const WORLD_THEMES: Record<string, string> = {
  school:   'school life — bullying, peer pressure, discipline, rights at school',
  internet: 'online life — cyberbullying, privacy, sharing info, digital safety',
  home:     'home and community — child rights, personal safety, family situations',
  court:    'the legal system — police, courts, rights, complaints',
};

export async function generateWWYD(
  worldId: string,
  ageGroup: '8-12' | '13-16'
): Promise<WWYDQuestion[]> {
  const theme = WORLD_THEMES[worldId] ?? 'everyday legal situations for children';
  const langNote = ageGroup === '8-12'
    ? 'Use very simple language a 9-year-old understands.'
    : 'Use clear language for a teenager.';

  const prompt = `Generate exactly 10 "What Would You Do?" questions about ${theme}.
${langNote}

Each question is a short real-life situation with 2-3 answer options and a time-pressure feel.
Make them feel urgent and instinctive — not academic.

Return ONLY a raw JSON array starting with [ and ending with ].
Each element:
{
  "situation": "short urgent scenario, 1-2 sentences max",
  "options": ["option A", "option B", "option C"],
  "correctIndex": 0,
  "explanation": "why this is correct, under 60 words",
  "legalConcept": "short tag"
}`;

  const response = await openai().chat.completions.create({
    model: 'gpt-4o',
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.8,
    max_tokens: 2200,
  });

  const raw = (response.choices[0]?.message?.content ?? '').trim();
  const start = raw.indexOf('[');
  const end = raw.lastIndexOf(']');
  if (start === -1 || end === -1) throw new Error('No JSON array in WWYD response');

  const questions: WWYDQuestion[] = JSON.parse(raw.slice(start, end + 1));
  if (!Array.isArray(questions) || questions.length === 0) throw new Error('Invalid WWYD format');
  return questions.slice(0, 10);
}
