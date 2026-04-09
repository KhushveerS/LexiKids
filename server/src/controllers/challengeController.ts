import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { getOrCreateDailyChallenges, markChallengeComplete } from '../services/dailyChallenges';
import { awardXP } from '../services/gamification/xp';
import { IChallenge } from '../models/DailyChallenge';

export async function getDailyChallengesHandler(req: AuthRequest, res: Response): Promise<void> {
  try {
    const doc = await getOrCreateDailyChallenges(req.userId!);
    res.json(doc);
  } catch (err) {
    console.error('Daily challenges error:', err);
    res.status(500).json({ message: 'Server error' });
  }
}

export async function completeChallengeHandler(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { type } = req.body as { type: IChallenge['type'] };
    if (!type) { res.status(400).json({ message: 'type required' }); return; }

    const result = await markChallengeComplete(req.userId!, type);
    if (!result) { res.status(404).json({ message: 'No challenge found for today' }); return; }

    // markChallengeComplete returns the doc directly when no challenge matched,
    // or { doc, allDone } when a challenge was completed
    const doc = 'doc' in result ? result.doc : result;
    const allDone = 'allDone' in result ? result.allDone : false;

    const baseXP = 30;
    const bonusXP = allDone ? 45 : 0;

    const xpResult = await awardXP(req.userId!, baseXP + bonusXP);

    res.json({
      challenge: doc,
      allDone,
      xpEarned: baseXP + bonusXP,
      bonusAwarded: bonusXP > 0,
      ...xpResult,
    });
  } catch (err) {
    console.error('Complete challenge error:', err);
    res.status(500).json({ message: 'Server error' });
  }
}
