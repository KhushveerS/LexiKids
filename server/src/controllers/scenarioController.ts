import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { generateScenario, evaluateDecision } from '../services/openai/scenario';
import { awardXP } from '../services/gamification/xp';
import ScenarioSession from '../models/ScenarioSession';
import User from '../models/User';

export async function generateScenarioHandler(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { worldId } = req.body;
    if (!worldId) { res.status(400).json({ message: 'worldId is required' }); return; }

    const user = await User.findById(req.userId).select('age');
    const ageGroup: '8-12' | '13-16' = (user?.age ?? 12) <= 12 ? '8-12' : '13-16';

    const step = await generateScenario(worldId, ageGroup);
    res.json(step);
  } catch (err) {
    console.error('Scenario generate error:', err);
    res.status(500).json({ message: 'Failed to generate scenario' });
  }
}

export async function decisionHandler(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { situation, chosenOption, isCorrect, decisionNumber, totalDecisions } = req.body;

    const user = await User.findById(req.userId).select('age');
    const ageGroup: '8-12' | '13-16' = (user?.age ?? 12) <= 12 ? '8-12' : '13-16';

    const result = await evaluateDecision(
      situation, chosenOption, isCorrect,
      decisionNumber, totalDecisions, ageGroup
    );

    res.json(result);
  } catch (err) {
    console.error('Scenario decision error:', err);
    res.status(500).json({ message: 'Failed to evaluate decision' });
  }
}

export async function completeScenarioHandler(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { worldId, scenarioText, decisionsLog } = req.body;

    const correctCount = decisionsLog.filter((d: { wasCorrect: boolean }) => d.wasCorrect).length;
    const total = decisionsLog.length;
    const allCorrect = correctCount === total;
    const outcome = correctCount >= Math.ceil(total / 2) ? 'pass' : 'fail';

    // XP: 60 base + 20 per correct + 40 bonus for all correct
    const xpEarned = 60 + correctCount * 20 + (allCorrect ? 40 : 0);

    await ScenarioSession.create({
      userId: req.userId,
      worldId,
      scenarioText,
      decisionsLog,
      outcome,
      xpEarned,
    });

    const xpResult = await awardXP(req.userId!, xpEarned);

    res.json({ outcome, xpEarned, correctCount, total, ...xpResult });
  } catch (err) {
    console.error('Scenario complete error:', err);
    res.status(500).json({ message: 'Failed to complete scenario' });
  }
}
