import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { generateStory } from '../services/openai/story';
import { awardXP } from '../services/gamification/xp';
import Story from '../models/Story';
import User from '../models/User';

export async function generateStoryHandler(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { characterName, setting, problem } = req.body;
    if (!characterName || !setting || !problem) {
      res.status(400).json({ message: 'characterName, setting, and problem are required' });
      return;
    }

    const user = await User.findById(req.userId).select('age');
    const ageGroup: '8-12' | '13-16' = (user?.age ?? 12) <= 12 ? '8-12' : '13-16';

    const result = await generateStory(characterName, setting, problem, ageGroup);

    res.json({
      ...result,
      characterName,
      setting,
      problem,
    });
  } catch (err) {
    console.error('Story generate error:', err);
    res.status(500).json({ message: 'Failed to generate story' });
  }
}

export async function saveStoryHandler(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { characterName, setting, problem, generatedStory, legalConceptsCovered, endQuizQuestion, xpEarned } = req.body;

    const prompt = `${characterName} in ${setting}: ${problem}`;

    const story = await Story.create({
      userId: req.userId,
      prompt,
      characterName,
      setting,
      problem,
      generatedStory,
      legalConceptsCovered: legalConceptsCovered ?? [],
      endQuizQuestion: endQuizQuestion ?? {},
    });

    // Award XP for saving (25 base + bonus if passed quiz)
    const xp = xpEarned ?? 25;
    const xpResult = await awardXP(req.userId!, xp);

    res.json({ storyId: story._id, ...xpResult });
  } catch (err) {
    console.error('Story save error:', err);
    res.status(500).json({ message: 'Failed to save story' });
  }
}

export async function getStoryLibraryHandler(req: AuthRequest, res: Response): Promise<void> {
  try {
    const stories = await Story.find({ userId: req.userId })
      .select('characterName setting problem legalConceptsCovered createdAt')
      .sort({ createdAt: -1 });
    res.json(stories);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch library' });
  }
}

export async function getStoryByIdHandler(req: AuthRequest, res: Response): Promise<void> {
  try {
    const story = await Story.findOne({ _id: req.params.id, userId: req.userId });
    if (!story) { res.status(404).json({ message: 'Story not found' }); return; }
    res.json(story);
  } catch {
    res.status(500).json({ message: 'Failed to fetch story' });
  }
}
