import openai from './client';

export interface MythCard {
  myth: string;
  verdict: 'true' | 'busted';
  explanation: string;
  legalConcept: string;
}

const WORLD_THEMES: Record<string, string> = {
  school:   'school life, education rights, bullying, discipline, and peer pressure',
  internet: 'online safety, cyberbullying, digital privacy, and social media',
  home:     'child rights, family law, personal safety, and community',
  court:    'the legal system, police, courts, FIR, and rights during questioning',
};

export async function generateMythCards(
  worldId: string,
  ageGroup: '8-12' | '13-16'
): Promise<MythCard[]> {
  const theme = WORLD_THEMES[worldId] ?? 'everyday legal situations for children';
  const langNote = ageGroup === '8-12'
    ? 'Use very simple language a 9-year-old understands.'
    : 'Use clear language for a teenager.';

  const prompt = `Generate exactly 10 legal myth cards about ${theme} for children aged ${ageGroup}.
${langNote}

Each card is a statement kids commonly believe — some are TRUE, some are BUSTED (false).
Mix roughly 5 true and 5 busted. Make them surprising and engaging.

Return ONLY a raw JSON array starting with [ and ending with ].
Each element:
{
  "myth": "the statement kids believe, written as a confident claim, max 20 words",
  "verdict": "true" or "busted",
  "explanation": "one punchy sentence revealing the truth, max 60 words, age-appropriate",
  "legalConcept": "short tag like Privacy Rights or Cyberbullying"
}

Example: {"myth":"You can post anything online as long as you don't use someone's real name.","verdict":"busted","explanation":"Wrong! Sharing someone's photo or private info without permission is illegal even without their name — it still violates their privacy rights.","legalConcept":"Online Privacy"}`;

  const response = await openai().chat.completions.create({
    model: 'gpt-4o',
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.85,
    max_tokens: 2000,
  });

  const raw = (response.choices[0]?.message?.content ?? '').trim();
  const start = raw.indexOf('[');
  const end = raw.lastIndexOf(']');
  if (start === -1 || end === -1) throw new Error('No JSON array in myth response');

  const cards: MythCard[] = JSON.parse(raw.slice(start, end + 1));
  if (!Array.isArray(cards) || cards.length === 0) throw new Error('Invalid myth format');
  return cards.slice(0, 10);
}
