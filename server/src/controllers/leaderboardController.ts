import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import LeaderboardEntry from '../models/LeaderboardEntry';

export async function getLeaderboardHandler(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { type = 'weekly' } = req.query;
    const sortField = type === 'alltime' ? 'xp' : 'weeklyXp';

    const entries = await LeaderboardEntry.find()
      .sort({ [sortField]: -1 })
      .limit(50)
      .select('userId username xp level weeklyXp');

    // Add rank
    const ranked = entries.map((e, i) => ({
      rank: i + 1,
      userId: e.userId,
      username: e.username,
      xp: e.xp,
      level: e.level,
      weeklyXp: e.weeklyXp,
    }));

    res.json({ entries: ranked, currentUserId: req.userId });
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
}
