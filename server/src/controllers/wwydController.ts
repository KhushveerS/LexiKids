import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { generateWWYD } from '../services/openai/wwyd';
import { awardXP } from '../services/gamification/xp';
import { checkAndAwardBadges } from '../services/gamification/badges';
import User from '../models/User';

export async function generateWWYDHandler(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { worldId } = req.body;
    const user = await User.findById(req.userId).select('age');
    const ageGroup: '8-12' | '13-16' = (user?.age ?? 12) <= 12 ? '8-12' : '13-16';

    const questions = await generateWWYD(worldId ?? 'school', ageGroup);
    res.json({ questions });
  } catch (err) {
    console.error('WWYD generate error:', err);
    res.status(500).json({ message: 'Failed to generate WWYD questions' });
  }
}

export async function submitWWYDHandler(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { questions, answers } = req.body;
    // answers: [{ questionIndex, selectedIndex, timeTakenMs }]

    let correct = 0;
    let speedBonus = 0;

    answers.forEach((a: { questionIndex: number; selectedIndex: number; timeTakenMs: number }) => {
      const q = questions[a.questionIndex];
      if (!q) return;
      const isCorrect = a.selectedIndex === q.correctIndex;
      if (isCorrect) {
        correct++;
        // Speed bonus: up to 5 extra XP per question if answered in < 6s
        const secondsTaken = a.timeTakenMs / 1000;
        if (secondsTaken < 6) speedBonus += Math.round((6 - secondsTaken));
      }
    });

    const total = questions.length;
    const isPerfect = correct === total;

    // XP: 10 per correct + speed bonus + 50 for perfect
    const xpEarned = correct * 10 + Math.min(speedBonus, 30) + (isPerfect ? 50 : 0);

    const xpResult = await awardXP(req.userId!, xpEarned);

    // Perfect badge check
    if (isPerfect) await checkAndAwardBadges(req.userId!);

    res.json({ correct, total, isPerfect, xpEarned, ...xpResult });
  } catch (err) {
    console.error('WWYD submit error:', err);
    res.status(500).json({ message: 'Failed to submit WWYD result' });
  }
}
