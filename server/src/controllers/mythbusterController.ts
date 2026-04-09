import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { generateMythCards } from '../services/openai/mythbuster';
import { awardXP } from '../services/gamification/xp';
import { checkAndAwardBadges } from '../services/gamification/badges';
import MythBusterResult from '../models/MythBusterResult';
import Badge from '../models/Badge';
import User from '../models/User';
import mongoose from 'mongoose';

export async function generateMythsHandler(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { worldId } = req.body;
    const user = await User.findById(req.userId).select('age');
    const ageGroup: '8-12' | '13-16' = (user?.age ?? 12) <= 12 ? '8-12' : '13-16';

    const cards = await generateMythCards(worldId ?? 'school', ageGroup);
    res.json({ cards });
  } catch (err) {
    console.error('Myth generate error:', err);
    res.status(500).json({ message: 'Failed to generate myths' });
  }
}

export async function submitMythResultHandler(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { worldId, cards, answers } = req.body;
    // answers: array of 'true' | 'busted' | 'timeout' matching cards

    let correct = 0;
    answers.forEach((answer: string, i: number) => {
      if (cards[i] && answer === cards[i].verdict) correct++;
    });

    const isPerfect = correct === 10;
    const xpEarned = correct * 10 + (isPerfect ? 20 : 0);

    await MythBusterResult.create({ userId: req.userId, worldId: worldId ?? 'school', score: correct, xpEarned });

    const xpResult = await awardXP(req.userId!, xpEarned);

    // Award Myth Slayer badge on perfect run
    if (isPerfect) {
      const badge = await Badge.findOne({ name: 'Myth Slayer' });
      if (badge) {
        await User.findByIdAndUpdate(req.userId, {
          $addToSet: { earnedBadges: badge._id as mongoose.Types.ObjectId },
        });
      }
      await checkAndAwardBadges(req.userId!);
    }

    res.json({ correct, total: cards.length, isPerfect, xpEarned, ...xpResult });
  } catch (err) {
    console.error('Myth result error:', err);
    res.status(500).json({ message: 'Failed to submit result' });
  }
}
