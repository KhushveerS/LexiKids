import openai from './client';

export interface ScenarioOption {
  text: string;
  isCorrect: boolean;
}

export interface ScenarioStep {
  situation: string;
  options: ScenarioOption[];
}

export interface DecisionResult {
  wasCorrect: boolean;
  consequence: string;
  legalAngle: string;
  triggerRealityCheck: boolean;
  realityCheckNarrative?: string;
  nextStep?: ScenarioStep;
  isComplete: boolean;
}

const WORLD_THEMES: Record<string, string> = {
  school:   'school life — classrooms, playgrounds, teachers, bullying, peer pressure, discipline',
  internet: 'online life — social media, gaming, messaging apps, cyberbullying, sharing personal info',
  home:     'home and community — family situations, neighbourhood, public spaces, personal safety',
  court:    'the legal system — police, courts, rights, complaints, FIR, questioning',
};

export async function generateScenario(worldId: string, ageGroup: '8-12' | '13-16'): Promise<ScenarioStep> {
  const theme = WORLD_THEMES[worldId] ?? 'everyday life situations involving rights and safety';
  const langNote = ageGroup === '8-12' ? 'Use very simple language for a 9-year-old.' : 'Use clear language for a teenager.';

  const prompt = `Create a realistic scenario for a child about ${theme}.
${langNote}

Return ONLY valid JSON with this exact shape:
{
  "situation": "2-3 sentence setup describing what is happening",
  "options": [
    { "text": "option description", "isCorrect": true/false },
    { "text": "option description", "isCorrect": true/false },
    { "text": "option description", "isCorrect": true/false },
    { "text": "option description", "isCorrect": true/false }
  ]
}

Rules:
- Exactly 1 option must be isCorrect: true
- Options must be realistic choices a child would actually consider
- No violence, no adult content
- The situation must involve a real legal or safety concept`;

  const res = await openai().chat.completions.create({
    model: 'gpt-4o',
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.8,
    max_tokens: 600,
    response_format: { type: 'json_object' },
  });

  const parsed = JSON.parse(res.choices[0]?.message?.content ?? '{}');
  return parsed as ScenarioStep;
}

export async function evaluateDecision(
  situation: string,
  chosenOption: string,
  isCorrect: boolean,
  decisionNumber: number,
  totalDecisions: number,
  ageGroup: '8-12' | '13-16'
): Promise<DecisionResult> {
  const langNote = ageGroup === '8-12' ? 'Use very simple language for a 9-year-old.' : 'Use clear language for a teenager.';
  const isLast = decisionNumber >= totalDecisions;

  const prompt = `A child is in this situation: "${situation}"
They chose: "${chosenOption}"
This choice was ${isCorrect ? 'CORRECT' : 'INCORRECT'}.
This is decision ${decisionNumber} of ${totalDecisions}.
${langNote}

Return ONLY valid JSON:
{
  "consequence": "1-2 sentences describing what happens next as a result of this choice",
  "legalAngle": "1 sentence explaining the legal concept simply",
  "triggerRealityCheck": ${!isCorrect},
  "realityCheckNarrative": ${!isCorrect ? '"what could actually happen in real life — age-appropriate, non-scary, under 100 words. Frame as now you know, not a punishment"' : 'null'},
  "isComplete": ${isLast ? 'true' : 'false'},
  "nextSituation": ${!isLast ? '"brief 2-sentence setup for the next decision in this scenario"' : 'null'},
  "nextOptions": ${!isLast ? '[{"text":"option","isCorrect":true/false},{"text":"option","isCorrect":false},{"text":"option","isCorrect":false}]' : 'null'}
}`;

  const res = await openai().chat.completions.create({
    model: 'gpt-4o',
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.7,
    max_tokens: 700,
    response_format: { type: 'json_object' },
  });

  const data = JSON.parse(res.choices[0]?.message?.content ?? '{}');

  const result: DecisionResult = {
    wasCorrect: isCorrect,
    consequence: data.consequence ?? '',
    legalAngle: data.legalAngle ?? '',
    triggerRealityCheck: data.triggerRealityCheck ?? false,
    realityCheckNarrative: data.realityCheckNarrative ?? undefined,
    isComplete: data.isComplete ?? isLast,
  };

  if (!isLast && data.nextSituation && data.nextOptions) {
    result.nextStep = {
      situation: data.nextSituation,
      options: data.nextOptions,
    };
  }

  return result;
}
