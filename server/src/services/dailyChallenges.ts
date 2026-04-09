import DailyChallenge, { IChallenge } from '../models/DailyChallenge';
import User from '../models/User';

const WORLDS = ['school', 'internet', 'home'];
const TOPICS_BY_WORLD: Record<string, string[]> = {
  school:   ['Right to Education', 'Bullying', 'School Discipline', 'Peer Pressure'],
  internet: ['Cyberbullying', 'Online Privacy', 'Digital Rights', 'Safe Sharing'],
  home:     ['Child Rights', 'Personal Safety', 'Reporting Mechanisms', 'Family Law'],
};

const CHALLENGE_TYPES: IChallenge['type'][] = ['quiz', 'scenario', 'swipe', 'story'];

function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export async function getOrCreateDailyChallenges(userId: string) {
  const today = todayStr();
  const existing = await DailyChallenge.findOne({ userId, date: today });
  if (existing) return existing;

  const user = await User.findById(userId).select('weakTopics');
  const weakTopics = user?.weakTopics ?? [];

  // Build 3 challenges — weight toward weak topics
  const challenges: IChallenge[] = [];
  const types = [...CHALLENGE_TYPES].sort(() => Math.random() - 0.5).slice(0, 3);

  for (const type of types) {
    const worldId = pickRandom(WORLDS);
    const worldTopics = TOPICS_BY_WORLD[worldId];

    // Prefer weak topics if available
    const weakInWorld = worldTopics.filter((t) => weakTopics.includes(t));
    const topic = weakInWorld.length > 0 ? pickRandom(weakInWorld) : pickRandom(worldTopics);

    const descriptions: Record<IChallenge['type'], string> = {
      quiz:     `Complete a quiz on "${topic}"`,
      scenario: `Play a scenario in ${worldId} world`,
      swipe:    `Finish a swipe game round`,
      story:    `Generate a story in ${worldId} world`,
    };

    challenges.push({
      type,
      topic,
      worldId,
      description: descriptions[type],
      completed: false,
      xpReward: 30,
    });
  }

  return DailyChallenge.create({ userId, date: today, challenges, bonusEarned: false });
}

export async function markChallengeComplete(userId: string, type: IChallenge['type']) {
  const today = todayStr();
  const doc = await DailyChallenge.findOne({ userId, date: today });
  if (!doc) return null;

  const challenge = doc.challenges.find((c) => c.type === type && !c.completed);
  if (!challenge) return { doc, allDone: false };

  challenge.completed = true;
  const allDone = doc.challenges.every((c) => c.completed);
  if (allDone && !doc.bonusEarned) doc.bonusEarned = true;

  await doc.save();
  return { doc, allDone };
}
