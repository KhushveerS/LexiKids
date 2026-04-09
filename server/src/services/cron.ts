import cron from 'node-cron';
import LeaderboardEntry from '../models/LeaderboardEntry';

export function startCronJobs() {
  // Reset weekly XP every Monday at 00:00
  cron.schedule('0 0 * * 1', async () => {
    console.log('Resetting weekly XP...');
    await LeaderboardEntry.updateMany({}, { $set: { weeklyXp: 0 } });
    console.log('Weekly XP reset done');
  });
}
