import openai from './client';

export interface QuizQuestion {
  text: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  legalConcept: string;
}

export async function generateQuiz(
  topic: string,
  ageGroup: '8-12' | '13-16',
  difficulty: 'easy' | 'medium' | 'hard'
): Promise<QuizQuestion[]> {
  const langNote = ageGroup === '8-12'
    ? 'Use very simple language a 9-year-old can understand.'
    : 'Use clear language suitable for a teenager.';

  const prompt = `Generate exactly 10 quiz questions about "${topic}" for children aged ${ageGroup}.
Difficulty: ${difficulty}. ${langNote}

Mix question types: multiple choice (4 options), true/false (2 options), and scenario-based (3-4 options).

You MUST return ONLY a raw JSON array — no wrapper object, no markdown, no code fences, no explanation.
Start your response with [ and end with ].

Each element must have exactly these fields:
{
  "text": "the question",
  "options": ["option A", "option B", "option C", "option D"],
  "correctIndex": 0,
  "explanation": "plain English explanation under 80 words",
  "legalConcept": "short tag like Right to Education"
}`;

  const response = await openai().chat.completions.create({
    model: 'gpt-4o',
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.7,
    max_tokens: 2800,
    // No response_format — let it return a raw array
  });

  const raw = (response.choices[0]?.message?.content ?? '').trim();

  // Extract JSON array — find first [ and last ]
  const start = raw.indexOf('[');
  const end = raw.lastIndexOf(']');
  if (start === -1 || end === -1) throw new Error('No JSON array found in AI response');

  const jsonStr = raw.slice(start, end + 1);
  const questions: QuizQuestion[] = JSON.parse(jsonStr);

  if (!Array.isArray(questions) || questions.length === 0) {
    throw new Error('Invalid quiz format from AI');
  }

  return questions.slice(0, 10);
}
