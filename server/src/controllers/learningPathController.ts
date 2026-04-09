import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { getLearningPath } from '../services/adaptiveLearning';
import UserTopicStat from '../models/UserTopicStat';

export async function getLearningPathHandler(req: AuthRequest, res: Response): Promise<void> {
  try {
    const path = await getLearningPath(req.userId!);
    res.json(path);
  } catch { res.status(500).json({ message: 'Server error' }); }
}

export async function getTopicStatsHandler(req: AuthRequest, res: Response): Promise<void> {
  try {
    const stats = await UserTopicStat.find({ userId: req.userId }).sort({ lastAttemptAt: -1 });
    res.json(stats);
  } catch { res.status(500).json({ message: 'Server error' }); }
}
