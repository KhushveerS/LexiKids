import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import AvatarItem from '../models/AvatarItem';
import User from '../models/User';

export async function getAvatarItemsHandler(req: AuthRequest, res: Response): Promise<void> {
  try {
    const user = await User.findById(req.userId).select('level earnedBadges completedModules').populate('earnedBadges', 'name');
    if (!user) { res.status(404).json({ message: 'User not found' }); return; }

    const earnedBadgeNames = new Set(
      (user.earnedBadges as unknown as { name: string }[]).map((b) => b.name)
    );

    const items = await AvatarItem.find();

    const result = items.map((item) => {
      let unlocked = false;
      const { type, threshold, badgeName, worldSlug } = item.unlockCondition;

      switch (type) {
        case 'default':
          unlocked = true;
          break;
        case 'level':
          unlocked = user.level >= (threshold ?? 1);
          break;
        case 'badge':
          unlocked = badgeName ? earnedBadgeNames.has(badgeName) : false;
          break;
        case 'worldComplete':
          unlocked = worldSlug
            ? user.completedModules.some((m) => m.startsWith(worldSlug))
            : false;
          break;
      }

      return {
        itemId: item.itemId,
        category: item.category,
        name: item.name,
        emoji: item.emoji,
        unlocked,
        unlockCondition: item.unlockCondition,
      };
    });

    res.json(result);
  } catch { res.status(500).json({ message: 'Server error' }); }
}

export async function updateAvatarHandler(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { avatarConfig } = req.body;
    if (!avatarConfig) { res.status(400).json({ message: 'avatarConfig required' }); return; }

    const user = await User.findByIdAndUpdate(
      req.userId,
      { $set: { avatarConfig } },
      { new: true }
    ).select('avatarConfig');

    res.json({ avatarConfig: user?.avatarConfig });
  } catch { res.status(500).json({ message: 'Server error' }); }
}
