import LeaderboardEntry from '../../models/LeaderboardEntry';
import User from '../../models/User';
import { getIO } from '../../lib/socket';

export async function updateLeaderboard(userId: string, xpAdded: number): Promise<void> {
  const user = await User.findById(userId).select('username xp level');
  if (!user) return;

  await LeaderboardEntry.findOneAndUpdate(
    { userId },
    {
      $set:  { username: user.username, xp: user.xp, level: user.level },
      $inc:  { weeklyXp: xpAdded },
    },
    { upsert: true, new: true }
  );

  // Emit leaderboard update
  try {
    getIO().emit('leaderboard_updated');
  } catch { /* socket not ready */ }
}
