import User from '../../models/User';
import Badge, { IBadge } from '../../models/Badge';
import { getIO } from '../../lib/socket';
import mongoose from 'mongoose';

export async function checkAndAwardBadges(userId: string): Promise<IBadge[]> {
  const user = await User.findById(userId).populate('earnedBadges');
  if (!user) return [];

  const allBadges = await Badge.find();
  const earnedIds = new Set(user.earnedBadges.map((b) => b._id.toString()));
  const newlyAwarded: IBadge[] = [];

  for (const badge of allBadges) {
    if (earnedIds.has(badge._id.toString())) continue;

    let conditionMet = false;
    const { type, threshold, topic } = badge.condition;

    switch (type) {
      case 'xp':
        conditionMet = user.xp >= threshold;
        break;
      case 'level':
        conditionMet = user.level >= threshold;
        break;
      case 'streak':
        conditionMet = user.streakCount >= threshold;
        break;
      case 'topic_mastery':
        // threshold = number of topics mastered (not in weakTopics)
        conditionMet = topic
          ? !user.weakTopics.includes(topic)
          : false;
        break;
      case 'world_complete':
        conditionMet = user.completedModules.length >= threshold;
        break;
      default:
        break;
    }

    if (conditionMet) {
      user.earnedBadges.push(badge._id as mongoose.Types.ObjectId);
      newlyAwarded.push(badge);

      try {
        getIO().to(userId).emit('badge_unlocked', {
          id: badge._id,
          name: badge.name,
          description: badge.description,
          iconUrl: badge.iconUrl,
        });
      } catch {
        // Socket not ready — ignore
      }
    }
  }

  if (newlyAwarded.length > 0) await user.save();
  return newlyAwarded;
}
