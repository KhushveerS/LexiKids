import RoleplayTemplate from '../models/RoleplayTemplate';

const TEMPLATES = [
  {
    templateId: 'counselor',
    name: 'Talk to Your School Counselor',
    kidRole: 'A student who is being bullied at school',
    aiCharacter: 'School Counselor',
    aiCharacterEmoji: '👩‍🏫',
    openingLine: "Hi there! I'm glad you came to see me. I'm here to listen — what's been going on at school?",
    scenarioGoal: 'Tell the counselor about the bullying and ask for help',
    topic: 'Bullying & School Rights',
    color: '#93c5fd',
    glow: 'rgba(37,99,235,0.25)',
  },
  {
    templateId: 'police',
    name: 'Explain to a Police Officer',
    kidRole: 'A child who witnessed something suspicious in the neighbourhood',
    aiCharacter: 'Police Officer',
    aiCharacterEmoji: '👮',
    openingLine: "Hello! Don't worry, you're safe. I heard you wanted to report something — can you tell me what you saw?",
    scenarioGoal: 'Clearly explain what happened and understand your rights during questioning',
    topic: 'Rights & Reporting',
    color: '#4ade80',
    glow: 'rgba(22,163,74,0.25)',
  },
  {
    templateId: 'classmate',
    name: 'Stand Up to a Classmate',
    kidRole: 'A student whose classmate is pressuring them to share their password',
    aiCharacter: 'Classmate',
    aiCharacterEmoji: '🧑‍🎓',
    openingLine: "Hey! Come on, just share your password with me — I just need to check something quickly. It\'s no big deal!",
    scenarioGoal: 'Firmly say no and explain why sharing passwords is unsafe and wrong',
    topic: 'Digital Rights & Privacy',
    color: '#f0dc00',
    glow: 'rgba(201,184,0,0.25)',
  },
  {
    templateId: 'parent',
    name: 'Tell a Parent About Cyberbullying',
    kidRole: 'A child who has been receiving mean messages online',
    aiCharacter: 'Parent',
    aiCharacterEmoji: '👨‍👩‍👧',
    openingLine: "Hey, you seem a bit upset. Is everything okay? You can always talk to me about anything.",
    scenarioGoal: 'Explain the cyberbullying situation and ask for help reporting it',
    topic: 'Cyberbullying & Safety',
    color: '#c4b5fd',
    glow: 'rgba(124,58,237,0.25)',
  },
  {
    templateId: 'shopkeeper',
    name: 'Report Unfair Treatment',
    kidRole: 'A child who was refused service at a shop for no fair reason',
    aiCharacter: 'Shop Manager',
    aiCharacterEmoji: '🏪',
    openingLine: "Can I help you? Is there a problem here?",
    scenarioGoal: 'Calmly explain the unfair treatment and know your consumer rights',
    topic: 'Consumer Rights & Fairness',
    color: '#fb923c',
    glow: 'rgba(194,65,12,0.25)',
  },
];

export async function seedRoleplayTemplates() {
  const count = await RoleplayTemplate.countDocuments();
  if (count >= TEMPLATES.length) { console.log('Roleplay templates already seeded'); return; }
  await RoleplayTemplate.deleteMany({});
  await RoleplayTemplate.insertMany(TEMPLATES);
  console.log(`${TEMPLATES.length} roleplay templates seeded`);
}
