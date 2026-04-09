import World from '../models/World';

const WORLDS = [
  {
    slug: 'school',
    name: 'School World',
    theme: 'Classroom, playground & sports',
    description: 'Navigate the rules of school life — from your right to education to handling bullying and peer pressure.',
    emoji: '🏫',
    unlockedAtLevel: 1,
    topics: ['Right to Education', 'Bullying', 'Discipline', 'Peer Pressure'],
    modules: ['quiz', 'scenario', 'story', 'cards', 'swipe', 'wwyd'],
  },
  {
    slug: 'internet',
    name: 'Internet World',
    theme: 'Devices, social media & gaming',
    description: 'Stay safe online — learn about cyberbullying, privacy, digital rights, and what to share (and what not to).',
    emoji: '🌐',
    unlockedAtLevel: 1,
    topics: ['Cyberbullying', 'Privacy', 'Digital Rights', 'Safe Sharing'],
    modules: ['quiz', 'scenario', 'story', 'cards', 'swipe', 'wwyd'],
  },
  {
    slug: 'home',
    name: 'Home World',
    theme: 'Family, neighbourhood & public spaces',
    description: 'Understand your rights at home and in your community — personal safety, child rights, and how to report problems.',
    emoji: '🏠',
    unlockedAtLevel: 1,
    topics: ['Child Rights', 'Personal Safety', 'Reporting Mechanisms', 'Family Law'],
    modules: ['quiz', 'scenario', 'story', 'cards', 'swipe', 'wwyd'],
  },
  {
    slug: 'court',
    name: 'Court World',
    theme: 'Courtroom & legal system',
    description: 'Step inside the courtroom — learn how laws work, what an FIR is, and your rights if you\'re ever questioned.',
    emoji: '⚖️',
    unlockedAtLevel: 10,
    topics: ['How Laws Work', 'FIR & Complaints', 'Rights During Questioning', 'Court Process'],
    modules: ['quiz', 'scenario', 'story', 'cards', 'swipe', 'wwyd'],
  },
];

export async function seedWorlds() {
  for (const world of WORLDS) {
    await World.updateOne({ slug: world.slug }, { $setOnInsert: world }, { upsert: true });
  }
  console.log('Worlds seeded');
}
