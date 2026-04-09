import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { awardXP } from '../services/gamification/xp';
import { updateStreak } from '../services/gamification/streak';
import User from '../models/User';
import Badge from '../models/Badge';

export async function getXP(req: AuthRequest, res: Response): Promise<void> {
  try {
    const user = await User.findById(req.userId).select('xp level streakCount');
    if (!user) { res.status(404).json({ message: 'User not found' }); return; }
    res.json({ xp: user.xp, level: user.level, streakCount: user.streakCount });
  } catch { res.status(500).json({ message: 'Server error' }); }
}

export async function getBadges(req: AuthRequest, res: Response): Promise<void> {
  try {
    const user = await User.findById(req.userId).select('earnedBadges').populate('earnedBadges');
    if (!user) { res.status(404).json({ message: 'User not found' }); return; }

    const allBadges = await Badge.find();
    const earnedIds = new Set(user.earnedBadges.map((b) => b._id.toString()));

    const result = allBadges.map((b) => ({
      id: b._id,
      name: b.name,
      description: b.description,
      iconUrl: b.iconUrl,
      earned: earnedIds.has(b._id.toString()),
    }));

    res.json(result);
  } catch { res.status(500).json({ message: 'Server error' }); }
}

export async function getStreak(req: AuthRequest, res: Response): Promise<void> {
  try {
    const user = await User.findById(req.userId).select('streakCount lastActiveDate');
    if (!user) { res.status(404).json({ message: 'User not found' }); return; }
    res.json({ streakCount: user.streakCount, lastActiveDate: user.lastActiveDate });
  } catch { res.status(500).json({ message: 'Server error' }); }
}

export async function awardXPRoute(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { amount } = req.body;
    if (!amount || typeof amount !== 'number') {
      res.status(400).json({ message: 'amount (number) required' }); return;
    }
    const result = await awardXP(req.userId!, amount);
    await updateStreak(req.userId!);
    res.json(result);
  } catch { res.status(500).json({ message: 'Server error' }); }
}
