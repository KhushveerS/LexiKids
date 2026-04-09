import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import SwipeCard from '../models/SwipeCard';
import { awardXP } from '../services/gamification/xp';
import User from '../models/User';

export async function getSwipeCardsHandler(req: AuthRequest, res: Response): Promise<void> {
  try {
    const user = await User.findById(req.userId).select('age');
    const ageGroup = (user?.age ?? 12) <= 12 ? '8-12' : '13-16';

    const cards = await SwipeCard.aggregate([
      { $match: { ageGroup: { $in: [ageGroup, 'all'] } } },
      { $sample: { size: 15 } },
    ]);

    res.json(cards);
  } catch { res.status(500).json({ message: 'Server error' }); }
}

export async function submitSwipeResultHandler(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { cards, choices, totalTimeMs } = req.body;
    // choices: array of 'left' | 'right' matching cards array

    let correct = 0;
    const results = cards.map((card: { correctSwipe: string; situation: string; explanation: string }, i: number) => {
      const isCorrect = choices[i] === card.correctSwipe;
      if (isCorrect) correct++;
      return { ...card, userChoice: choices[i], isCorrect };
    });

    const total = cards.length;
    const accuracy = correct / total;
    // Speed multiplier: faster = higher score (max 2x at under 10s avg per card)
    const avgTimePerCard = totalTimeMs / total;
    const speedMultiplier = Math.max(1, Math.min(2, 30000 / avgTimePerCard));
    const score = Math.round(correct * speedMultiplier * 10);

    // XP: score / 10 capped at 60
    const xpEarned = Math.min(60, Math.round(score / 10));
    const xpResult = await awardXP(req.userId!, xpEarned);

    res.json({ score, correct, total, accuracy, xpEarned, results, ...xpResult });
  } catch { res.status(500).json({ message: 'Server error' }); }
}
