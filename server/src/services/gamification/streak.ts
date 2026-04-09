import User from '../../models/User';

export async function updateStreak(userId: string): Promise<{ streakCount: number; reset: boolean }> {
  const user = await User.findById(userId);
  if (!user) throw new Error('User not found');

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  if (!user.lastActiveDate) {
    // First login ever
    user.streakCount = 1;
    user.lastActiveDate = today;
    await user.save();
    return { streakCount: 1, reset: false };
  }

  const last = new Date(user.lastActiveDate);
  const lastDay = new Date(last.getFullYear(), last.getMonth(), last.getDate());
  const diffMs = today.getTime() - lastDay.getTime();
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

  let reset = false;

  if (diffDays === 0) {
    // Already active today — no change
  } else if (diffDays === 1) {
    // Consecutive day
    user.streakCount += 1;
    user.lastActiveDate = today;
  } else {
    // Missed a day — reset
    user.streakCount = 1;
    user.lastActiveDate = today;
    reset = true;
  }

  await user.save();
  return { streakCount: user.streakCount, reset };
}
