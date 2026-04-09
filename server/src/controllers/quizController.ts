import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { generateQuiz } from '../services/openai/quiz';
import { awardXP } from '../services/gamification/xp';
import { updateTopicStats } from '../services/adaptiveLearning';
import QuizAttempt from '../models/QuizAttempt';
import User from '../models/User';

export async function generateQuizHandler(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { topic, difficulty = 'easy' } = req.body;
    if (!topic) { res.status(400).json({ message: 'topic is required' }); return; }

    const user = await User.findById(req.userId).select('age');
    const age = user?.age ?? 12;
    const ageGroup: '8-12' | '13-16' = age <= 12 ? '8-12' : '13-16';

    const questions = await generateQuiz(topic, ageGroup, difficulty);
    res.json({ questions, topic, difficulty, ageGroup });
  } catch (err) {
    console.error('Quiz generate error:', err);
    res.status(500).json({ message: 'Failed to generate quiz' });
  }
}

export async function submitQuizHandler(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { topic, difficulty, questions, answers } = req.body;

    if (!topic || !questions || !answers) {
      res.status(400).json({ message: 'topic, questions, and answers are required' });
      return;
    }

    // Calculate score
    let correct = 0;
    const processedAnswers = answers.map((a: { questionIndex: number; selectedIndex: number; timeTakenMs?: number }) => {
      const q = questions[a.questionIndex];
      const isCorrect = q && a.selectedIndex === q.correctIndex;
      if (isCorrect) correct++;
      return { ...a, isCorrect: !!isCorrect, timeTakenMs: a.timeTakenMs ?? 0 };
    });

    const score = Math.round((correct / questions.length) * 100);

    // XP: base 50, scaled by score percentage, bonus 30 for perfect
    const xpEarned = Math.round(50 * (score / 100)) + (score === 100 ? 30 : 0);

    // Track weak topics — concepts answered wrong
    const wrongConcepts = processedAnswers
      .filter((a: { isCorrect: boolean; questionIndex: number }) => !a.isCorrect)
      .map((a: { questionIndex: number }) => questions[a.questionIndex]?.legalConcept)
      .filter(Boolean) as string[];

    // Save attempt
    await QuizAttempt.create({
      userId: req.userId,
      topic,
      difficulty: difficulty ?? 'easy',
      questions,
      answers: processedAnswers,
      score,
      xpEarned,
    });

    // Push weak topics to user (deduped)
    if (wrongConcepts.length > 0) {
      await User.findByIdAndUpdate(req.userId, {
        $addToSet: { weakTopics: { $each: wrongConcepts } },
      });
    }

    // Award XP
    const xpResult = await awardXP(req.userId!, xpEarned);

    // Update adaptive learning stats per legalConcept
    const conceptStats: Record<string, { correct: number; total: number }> = {};
    questions.forEach((q: { legalConcept: string }, i: number) => {
      const concept = q.legalConcept;
      if (!concept) return;
      if (!conceptStats[concept]) conceptStats[concept] = { correct: 0, total: 0 };
      conceptStats[concept].total++;
      if (processedAnswers[i]?.isCorrect) conceptStats[concept].correct++;
    });

    await updateTopicStats(
      req.userId!,
      Object.entries(conceptStats).map(([topic, s]) => ({ topic, correct: s.correct, total: s.total }))
    );

    res.json({
      score,
      correct,
      total: questions.length,
      xpEarned,
      weakTopics: wrongConcepts,
      ...xpResult,
    });
  } catch (err) {
    console.error('Quiz submit error:', err);
    res.status(500).json({ message: 'Failed to submit quiz' });
  }
}
