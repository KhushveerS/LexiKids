import AvatarItem from '../models/AvatarItem';

const ITEMS = [
  // ── Skin tones (all default unlocked) ──
  { itemId: 'skin_light',    category: 'skin', name: 'Light',      emoji: '🟡', unlockCondition: { type: 'default' } },
  { itemId: 'skin_medium',   category: 'skin', name: 'Medium',     emoji: '🟠', unlockCondition: { type: 'default' } },
  { itemId: 'skin_tan',      category: 'skin', name: 'Tan',        emoji: '🟤', unlockCondition: { type: 'default' } },
  { itemId: 'skin_dark',     category: 'skin', name: 'Dark',       emoji: '⚫', unlockCondition: { type: 'default' } },
  { itemId: 'skin_cool',     category: 'skin', name: 'Cool Blue',  emoji: '🔵', unlockCondition: { type: 'level', threshold: 5 } },
  { itemId: 'skin_galaxy',   category: 'skin', name: 'Galaxy',     emoji: '🌌', unlockCondition: { type: 'level', threshold: 10 } },

  // ── Hair styles ──
  { itemId: 'hair_short',    category: 'hair', name: 'Short',      emoji: '💇', unlockCondition: { type: 'default' } },
  { itemId: 'hair_long',     category: 'hair', name: 'Long',       emoji: '👱', unlockCondition: { type: 'default' } },
  { itemId: 'hair_curly',    category: 'hair', name: 'Curly',      emoji: '🌀', unlockCondition: { type: 'default' } },
  { itemId: 'hair_bun',      category: 'hair', name: 'Bun',        emoji: '🎀', unlockCondition: { type: 'level', threshold: 2 } },
  { itemId: 'hair_spiky',    category: 'hair', name: 'Spiky',      emoji: '⚡', unlockCondition: { type: 'level', threshold: 4 } },
  { itemId: 'hair_rainbow',  category: 'hair', name: 'Rainbow',    emoji: '🌈', unlockCondition: { type: 'level', threshold: 8 } },

  // ── Outfits ──
  { itemId: 'outfit_casual',  category: 'outfit', name: 'Casual',      emoji: '👕', unlockCondition: { type: 'default' } },
  { itemId: 'outfit_school',  category: 'outfit', name: 'School',      emoji: '🎒', unlockCondition: { type: 'default' } },
  { itemId: 'outfit_sport',   category: 'outfit', name: 'Sport',       emoji: '🏃', unlockCondition: { type: 'level', threshold: 3 } },
  { itemId: 'outfit_lawyer',  category: 'outfit', name: 'Lawyer',      emoji: '⚖️', unlockCondition: { type: 'level', threshold: 6 } },
  { itemId: 'outfit_hero',    category: 'outfit', name: 'Hero',        emoji: '🦸', unlockCondition: { type: 'level', threshold: 9 } },
  { itemId: 'outfit_judge',   category: 'outfit', name: 'Judge',       emoji: '👨‍⚖️', unlockCondition: { type: 'worldComplete', worldSlug: 'court' } },

  // ── Accessories ──
  { itemId: 'acc_none',       category: 'accessory', name: 'None',        emoji: '✨', unlockCondition: { type: 'default' } },
  { itemId: 'acc_glasses',    category: 'accessory', name: 'Glasses',     emoji: '👓', unlockCondition: { type: 'default' } },
  { itemId: 'acc_headphones', category: 'accessory', name: 'Headphones',  emoji: '🎧', unlockCondition: { type: 'level', threshold: 2 } },
  { itemId: 'acc_crown',      category: 'accessory', name: 'Crown',       emoji: '👑', unlockCondition: { type: 'level', threshold: 7 } },
  { itemId: 'acc_shield',     category: 'accessory', name: 'Shield',      emoji: '🛡️', unlockCondition: { type: 'badge', badgeName: 'Legal Eagle' } },
  { itemId: 'acc_star',       category: 'accessory', name: 'Star Halo',   emoji: '⭐', unlockCondition: { type: 'badge', badgeName: 'Unstoppable' } },

  // ── Badge frames ──
  { itemId: 'frame_none',     category: 'frame', name: 'None',        emoji: '⬜', unlockCondition: { type: 'default' } },
  { itemId: 'frame_gold',     category: 'frame', name: 'Gold',        emoji: '🟡', unlockCondition: { type: 'level', threshold: 5 } },
  { itemId: 'frame_fire',     category: 'frame', name: 'Fire',        emoji: '🔥', unlockCondition: { type: 'badge', badgeName: 'On a Roll' } },
  { itemId: 'frame_rainbow',  category: 'frame', name: 'Rainbow',     emoji: '🌈', unlockCondition: { type: 'level', threshold: 10 } },
  { itemId: 'frame_legal',    category: 'frame', name: 'Legal Eagle', emoji: '🦅', unlockCondition: { type: 'badge', badgeName: 'Legal Eagle' } },
  { itemId: 'frame_champion', category: 'frame', name: 'Champion',    emoji: '🏆', unlockCondition: { type: 'badge', badgeName: 'XP Machine' } },
];

export async function seedAvatarItems() {
  const count = await AvatarItem.countDocuments();
  if (count >= ITEMS.length) { console.log('Avatar items already seeded'); return; }
  await AvatarItem.deleteMany({});
  await AvatarItem.insertMany(ITEMS);
  console.log(`${ITEMS.length} avatar items seeded`);
}
