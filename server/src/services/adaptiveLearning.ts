import UserTopicStat from '../models/UserTopicStat';
import User from '../models/User';
import mongoose from 'mongoose';

export interface TopicResult {
  topic: string;
  correct: number;
  total: number;
}

const DIFFICULTY_ORDER = ['easy', 'medium', 'hard'] as const;

export async function updateTopicStats(userId: string, results: TopicResult[]): Promise<void> {
  for (const { topic, correct, total } of results) {
    if (!topic || total === 0) continue;

    const stat = await UserTopicStat.findOneAndUpdate(
      { userId, topic },
      {
        $inc: { totalAttempts: total, correctAttempts: correct },
        $set: { lastAttemptAt: new Date() },
      },
      { upsert: true, new: true }
    );

    // Recalculate weakness: correctRate < 0.6 over last 3 attempts
    const correctRate = stat.totalAttempts > 0 ? stat.correctAttempts / stat.totalAttempts : 0;
    const isWeak = correctRate < 0.6 && stat.totalAttempts >= 3;

    // Escalate difficulty: correctRate > 0.85 over 3+ attempts
    let newDifficulty = stat.currentDifficulty;
    if (correctRate > 0.85 && stat.totalAttempts >= 3) {
      const idx = DIFFICULTY_ORDER.indexOf(stat.currentDifficulty);
      if (idx < DIFFICULTY_ORDER.length - 1) {
        newDifficulty = DIFFICULTY_ORDER[idx + 1];
      }
    }

    await UserTopicStat.findOneAndUpdate(
      { userId, topic },
      { $set: { isWeak, currentDifficulty: newDifficulty } }
    );

    // Sync weakTopics on User
    if (isWeak) {
      await User.findByIdAndUpdate(userId, { $addToSet: { weakTopics: topic } });
    } else {
      await User.findByIdAndUpdate(userId, { $pull: { weakTopics: topic } });
    }
  }

  // Recompute learning path
  await recomputeLearningPath(userId);
}

async function recomputeLearningPath(userId: string): Promise<void> {
  const stats = await UserTopicStat.find({ userId }).sort({ lastAttemptAt: 1 });

  // Sort: weak first, then by least recently practiced
  const sorted = [...stats].sort((a, b) => {
    if (a.isWeak && !b.isWeak) return -1;
    if (!a.isWeak && b.isWeak) return 1;
    return a.lastAttemptAt.getTime() - b.lastAttemptAt.getTime();
  });

  const MODES = ['quiz', 'story', 'scenario', 'cards'] as const;

  const learningPath = sorted.slice(0, 10).map((s) => {
    const correctRate = s.totalAttempts > 0 ? s.correctAttempts / s.totalAttempts : 0;
    // Recommend mode based on accuracy
    let mode: string;
    if (s.isWeak)          mode = 'quiz';
    else if (correctRate < 0.75) mode = 'scenario';
    else                   mode = 'story';

    const lastScore = Math.round(correctRate * 100);
    return JSON.stringify({
      topic: s.topic,
      mode,
      difficulty: s.currentDifficulty,
      lastScore,
      isWeak: s.isWeak,
    });
  });

  await User.findByIdAndUpdate(userId, { $set: { learningPath } });
}

export async function getLearningPath(userId: string) {
  const user = await User.findById(userId).select('learningPath weakTopics');
  if (!user) return [];

  return (user.learningPath ?? []).map((item) => {
    try { return JSON.parse(item); }
    catch { return null; }
  }).filter(Boolean);
}
