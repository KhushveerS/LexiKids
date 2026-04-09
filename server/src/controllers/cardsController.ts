import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import MicroCard from '../models/MicroCard';
import User from '../models/User';
import { awardXP } from '../services/gamification/xp';

function getAgeGroup(age: number): '8-12' | '13-16' {
  return age <= 12 ? '8-12' : '13-16';
}

export async function getDeckHandler(req: AuthRequest, res: Response): Promise<void> {
  try {
    const topic = String(req.params.topic);
    const user = await User.findById(req.userId).select('age');
    const ageGroup = getAgeGroup(user?.age ?? 12);

    const cards = await MicroCard.find({
      topic: { $regex: new RegExp(topic, 'i') },
      ageGroup: { $in: [ageGroup, 'all'] },
    }).sort({ difficulty: 1 });

    res.json(cards);
  } catch { res.status(500).json({ message: 'Server error' }); }
}

export async function getDailyCardHandler(req: AuthRequest, res: Response): Promise<void> {
  try {
    const user = await User.findById(req.userId).select('age');
    const ageGroup = getAgeGroup(user?.age ?? 12);

    const cards = await MicroCard.find({ ageGroup: { $in: [ageGroup, 'all'] } });
    if (cards.length === 0) { res.status(404).json({ message: 'No cards found' }); return; }

    // Deterministic daily pick — changes every day
    const dayIndex = Math.floor(Date.now() / (1000 * 60 * 60 * 24));
    const card = cards[dayIndex % cards.length];
    res.json(card);
  } catch { res.status(500).json({ message: 'Server error' }); }
}

export async function getAllTopicsHandler(_req: AuthRequest, res: Response): Promise<void> {
  try {
    const topics = await MicroCard.distinct('topic');
    res.json(topics);
  } catch { res.status(500).json({ message: 'Server error' }); }
}

export async function completeDeckHandler(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { topic } = req.body;
    if (!topic) { res.status(400).json({ message: 'topic required' }); return; }

    const xpResult = await awardXP(req.userId!, 40);
    res.json({ message: 'Deck completed', xpEarned: 40, ...xpResult });
  } catch { res.status(500).json({ message: 'Server error' }); }
}
