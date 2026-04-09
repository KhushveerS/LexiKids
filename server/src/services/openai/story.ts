import openai from './client';

export interface GeneratedStory {
  story: string;
  legalConceptsCovered: string[];
  endQuizQuestion: {
    text: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
}

const SETTING_CONTEXT: Record<string, string> = {
  school:   'a school environment with classrooms, teachers, and classmates',
  internet: 'the online world with social media, gaming, and messaging apps',
  home:     'a home and neighbourhood setting with family and community',
  court:    'the legal system with police, courts, and official processes',
};

export async function generateStory(
  characterName: string,
  setting: string,
  problem: string,
  ageGroup: '8-12' | '13-16'
): Promise<GeneratedStory> {
  const langNote = ageGroup === '8-12'
    ? 'Write for a 9-year-old. Very simple sentences, fun and engaging, like a picture book for older kids.'
    : 'Write for a teenager. Clear, engaging prose with some depth.';

  const settingCtx = SETTING_CONTEXT[setting] ?? setting;

  const prompt = `Write a story for children about a character named "${characterName}" who is in ${settingCtx} and faces this problem: "${problem}".

${langNote}

The story MUST:
- Be 500-800 words
- Naturally embed a real legal lesson or rights concept into the narrative (don't lecture — show it through the story)
- Have a positive, empowering resolution
- Be age-appropriate with no violence, adult content, or scary elements
- Feel like a real story, not a textbook

After the story, return a single quiz question testing what the character learned.

Return ONLY valid JSON:
{
  "story": "the full story text here",
  "legalConceptsCovered": ["concept1", "concept2"],
  "endQuizQuestion": {
    "text": "What did ${characterName} learn in this story?",
    "options": ["option A", "option B", "option C"],
    "correctIndex": 0,
    "explanation": "brief explanation under 60 words"
  }
}`;

  const res = await openai().chat.completions.create({
    model: 'gpt-4o',
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.85,
    max_tokens: 1800,
    response_format: { type: 'json_object' },
  });

  const parsed = JSON.parse(res.choices[0]?.message?.content ?? '{}');
  return parsed as GeneratedStory;
}
