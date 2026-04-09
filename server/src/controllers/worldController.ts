import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import World from '../models/World';
import User from '../models/User';

export async function getWorlds(req: AuthRequest, res: Response): Promise<void> {
  try {
    const user = await User.findById(req.userId).select('level completedModules');
    if (!user) { res.status(404).json({ message: 'User not found' }); return; }

    const worlds = await World.find().sort({ unlockedAtLevel: 1 });

    const result = worlds.map((w) => ({
      id: w._id,
      slug: w.slug,
      name: w.name,
      theme: w.theme,
      description: w.description,
      emoji: w.emoji,
      unlockedAtLevel: w.unlockedAtLevel,
      topics: w.topics,
      modules: w.modules,
      unlocked: user.level >= w.unlockedAtLevel,
      // progress: how many of this world's modules the user has completed
      progress: user.completedModules.filter((m) => m.startsWith(w.slug)).length,
      totalModules: w.modules.length,
    }));

    res.json(result);
  } catch { res.status(500).json({ message: 'Server error' }); }
}

export async function getWorldById(req: AuthRequest, res: Response): Promise<void> {
  try {
    const user = await User.findById(req.userId).select('level completedModules');
    if (!user) { res.status(404).json({ message: 'User not found' }); return; }

    const param = String(req.params.id);
    const isObjectId = /^[a-f\d]{24}$/i.test(param);

    const world = isObjectId
      ? await World.findOne({ $or: [{ slug: param }, { _id: param }] })
      : await World.findOne({ slug: param });

    if (!world) { res.status(404).json({ message: 'World not found' }); return; }
    res.json({
      id: world._id,
      slug: world.slug,
      name: world.name,
      theme: world.theme,
      description: world.description,
      emoji: world.emoji,
      unlockedAtLevel: world.unlockedAtLevel,
      topics: world.topics,
      modules: world.modules,
      unlocked: user.level >= world.unlockedAtLevel,
      progress: user.completedModules.filter((m) => m.startsWith(world.slug)).length,
      totalModules: world.modules.length,
    });
  } catch { res.status(500).json({ message: 'Server error' }); }
}
