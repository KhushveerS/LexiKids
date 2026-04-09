import Badge from '../../models/Badge';

const BADGES = [
  // XP milestones
  { name: 'First Steps',    description: 'Earn your first 100 XP',       iconUrl: '🌱', condition: { type: 'xp',           threshold: 100  } },
  { name: 'Rising Star',    description: 'Earn 500 XP',                   iconUrl: '⭐', condition: { type: 'xp',           threshold: 500  } },
  { name: 'XP Machine',     description: 'Earn 2000 XP',                  iconUrl: '🚀', condition: { type: 'xp',           threshold: 2000 } },
  // Level milestones
  { name: 'Level Up!',      description: 'Reach Level 2',                 iconUrl: '🎯', condition: { type: 'level',        threshold: 2    } },
  { name: 'Apprentice',     description: 'Reach Level 5',                 iconUrl: '📚', condition: { type: 'level',        threshold: 5    } },
  { name: 'Legal Eagle',    description: 'Reach Level 10',                iconUrl: '🦅', condition: { type: 'level',        threshold: 10   } },
  // Streak milestones
  { name: 'On a Roll',      description: 'Keep a 7-day streak',           iconUrl: '🔥', condition: { type: 'streak',       threshold: 7    } },
  { name: 'Dedicated',      description: 'Keep a 30-day streak',          iconUrl: '💪', condition: { type: 'streak',       threshold: 30   } },
  { name: 'Unstoppable',    description: 'Keep a 100-day streak',         iconUrl: '🏆', condition: { type: 'streak',       threshold: 100  } },
  // World completions
  { name: 'Explorer',       description: 'Complete 5 modules',            iconUrl: '🗺️', condition: { type: 'world_complete', threshold: 5  } },
  { name: 'World Master',   description: 'Complete 20 modules',           iconUrl: '🌍', condition: { type: 'world_complete', threshold: 20 } },
  { name: 'Myth Slayer',    description: 'Get a perfect 10/10 on Myth Buster', iconUrl: '🔮', condition: { type: 'xp', threshold: 1 } },
];

export async function seedBadges() {
  for (const badge of BADGES) {
    await Badge.updateOne({ name: badge.name }, { $setOnInsert: badge }, { upsert: true });
  }
  console.log('Badges seeded');
}
