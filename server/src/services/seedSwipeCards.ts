import SwipeCard from '../models/SwipeCard';

const CARDS = [
  // Legal / Safe → swipe RIGHT
  { situation: 'You find a wallet on the street with money inside.', correctSwipe: 'right', explanation: 'Handing in found property is the legal and right thing to do.', ageGroup: 'all' },
  { situation: 'A friend asks you to keep their secret about being bullied at school.', correctSwipe: 'right', explanation: 'Telling a trusted adult about bullying helps keep everyone safe.', ageGroup: 'all' },
  { situation: 'You ask your parents before sharing your home address with an online friend.', correctSwipe: 'right', explanation: 'Always check with a trusted adult before sharing personal information online.', ageGroup: 'all' },
  { situation: 'You report a classmate who is being mean to others online to your teacher.', correctSwipe: 'right', explanation: 'Reporting cyberbullying is the correct and legal action.', ageGroup: 'all' },
  { situation: 'You wear a helmet every time you ride a bicycle.', correctSwipe: 'right', explanation: 'Wearing a helmet is required by law and keeps you safe.', ageGroup: 'all' },
  { situation: 'You ask permission before taking a photo of your friend and posting it online.', correctSwipe: 'right', explanation: 'Getting consent before sharing someone\'s photo respects their privacy rights.', ageGroup: 'all' },
  { situation: 'You call 1098 (Childline) when you see a child being mistreated.', correctSwipe: 'right', explanation: 'Childline 1098 is the national helpline for children in danger.', ageGroup: 'all' },
  { situation: 'You block and tell a parent when a stranger online asks for your photo.', correctSwipe: 'right', explanation: 'Adults asking children for photos online are committing a crime.', ageGroup: 'all' },
  { situation: 'You return a book you borrowed from the library on time.', correctSwipe: 'right', explanation: 'Respecting borrowed property and returning it is both legal and ethical.', ageGroup: 'all' },
  { situation: 'You tell a teacher when someone threatens you at school.', correctSwipe: 'right', explanation: 'Reporting threats to an authority figure is the correct response.', ageGroup: 'all' },
  { situation: 'You read the privacy policy before signing up for a new app.', correctSwipe: 'right', explanation: 'Understanding how your data is used is your right as a user.', ageGroup: '13-16' },
  { situation: 'You use a strong, unique password for each of your online accounts.', correctSwipe: 'right', explanation: 'Strong passwords protect your digital rights and personal data.', ageGroup: '13-16' },
  { situation: 'You ask a teacher to explain your rights when you get a school detention.', correctSwipe: 'right', explanation: 'You have the right to understand any disciplinary action taken against you.', ageGroup: 'all' },
  { situation: 'You save screenshots of threatening messages before reporting them.', correctSwipe: 'right', explanation: 'Keeping evidence is important when reporting cyberbullying or threats.', ageGroup: '13-16' },
  { situation: 'You tell your parents when someone online makes you feel uncomfortable.', correctSwipe: 'right', explanation: 'Telling a trusted adult about uncomfortable online interactions keeps you safe.', ageGroup: 'all' },

  // Illegal / Unsafe → swipe LEFT
  { situation: 'You share your classmate\'s embarrassing photo in the school group chat without asking.', correctSwipe: 'left', explanation: 'Sharing someone\'s photo without consent violates their privacy rights.', ageGroup: 'all' },
  { situation: 'You guess your friend\'s password and log into their social media account.', correctSwipe: 'left', explanation: 'Accessing someone\'s account without permission is illegal under the IT Act.', ageGroup: '13-16' },
  { situation: 'You take a pen from your classmate\'s bag without asking.', correctSwipe: 'left', explanation: 'Taking someone\'s property without permission is theft, even if it\'s small.', ageGroup: 'all' },
  { situation: 'You spread a rumour about a classmate that you know is false.', correctSwipe: 'left', explanation: 'Spreading false information that harms someone is defamation and is illegal.', ageGroup: 'all' },
  { situation: 'You record a private conversation between two classmates without telling them.', correctSwipe: 'left', explanation: 'Recording people without their knowledge violates their privacy rights.', ageGroup: '13-16' },
  { situation: 'You accept a friend request from an adult stranger who says they\'re a talent scout.', correctSwipe: 'left', explanation: 'Adults contacting children online with offers are often dangerous — always tell a parent.', ageGroup: 'all' },
  { situation: 'You deliberately break a classmate\'s phone because you\'re angry at them.', correctSwipe: 'left', explanation: 'Deliberately damaging property is criminal mischief under the IPC.', ageGroup: 'all' },
  { situation: 'You send threatening messages to someone who upset you online.', correctSwipe: 'left', explanation: 'Sending threats online is cyberbullying and criminal intimidation.', ageGroup: 'all' },
  { situation: 'You ride a motorcycle without a helmet because it\'s just a short trip.', correctSwipe: 'left', explanation: 'Riding without a helmet is illegal under the Motor Vehicles Act regardless of distance.', ageGroup: '13-16' },
  { situation: 'You share your home address with someone you only know from an online game.', correctSwipe: 'left', explanation: 'Never share your address with online strangers — it puts you at serious risk.', ageGroup: 'all' },
  { situation: 'You copy your classmate\'s homework and submit it as your own.', correctSwipe: 'left', explanation: 'Copying someone\'s work without credit is plagiarism and academic dishonesty.', ageGroup: 'all' },
  { situation: 'You stay quiet when you see a younger child being bullied in the playground.', correctSwipe: 'left', explanation: 'Staying silent about bullying allows it to continue — reporting it is the right action.', ageGroup: 'all' },
  { situation: 'You create a fake social media profile pretending to be your classmate.', correctSwipe: 'left', explanation: 'Creating fake profiles to impersonate someone is illegal under the IT Act.', ageGroup: '13-16' },
  { situation: 'You accept sweets from a stranger who approaches you alone on the street.', correctSwipe: 'left', explanation: 'Never accept food or gifts from strangers — your personal safety comes first.', ageGroup: 'all' },
  { situation: 'You download a movie from an illegal website because it\'s free.', correctSwipe: 'left', explanation: 'Downloading copyrighted content illegally is piracy and violates intellectual property law.', ageGroup: '13-16' },
  { situation: 'You ignore a fire alarm at school because you think it\'s just a drill.', correctSwipe: 'left', explanation: 'Always treat fire alarms seriously — ignoring them puts lives at risk.', ageGroup: 'all' },
];

export async function seedSwipeCards() {
  const count = await SwipeCard.countDocuments();
  if (count >= CARDS.length) { console.log('Swipe cards already seeded'); return; }
  await SwipeCard.deleteMany({});
  await SwipeCard.insertMany(CARDS);
  console.log(`${CARDS.length} swipe cards seeded`);
}
