import User from '../../models/User';
import { getIO } from '../../lib/socket';
import { checkAndAwardBadges } from './badges';
import { updateLeaderboard } from './leaderboard';

// Level N requires N² × 100 XP total
export function xpForLevel(level: number): number {
  return level * level * 100;
}

export async function awardXP(
  userId: string,
  amount: number
): Promise<{ newXp: number; newLevel: number; leveledUp: boolean }> {
  const user = await User.findById(userId);
  if (!user) throw new Error('User not found');

  user.xp += amount;

  // Check level-ups (can level up multiple times)
  let leveledUp = false;
  while (user.xp >= xpForLevel(user.level + 1)) {
    user.level += 1;
    leveledUp = true;
  }

  await user.save();

  // Emit real-time XP event to user's socket room
  try {
    getIO().to(userId).emit('xp_awarded', {
      amount,
      newXp: user.xp,
      newLevel: user.level,
      leveledUp,
    });
  } catch {
    // Socket not ready in tests — ignore
  }

  // Run badge check after every XP award
  await checkAndAwardBadges(userId);
  // Update leaderboard
  await updateLeaderboard(userId, amount);

  return { newXp: user.xp, newLevel: user.level, leveledUp };
}
