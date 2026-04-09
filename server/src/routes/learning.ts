import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { getDailyChallengesHandler, completeChallengeHandler } from '../controllers/challengeController';
import { getLeaderboardHandler } from '../controllers/leaderboardController';
import { getLearningPathHandler, getTopicStatsHandler } from '../controllers/learningPathController';

const router = Router();
router.use(authMiddleware);
router.get('/daily-challenges',      getDailyChallengesHandler);
router.post('/challenge/complete',   completeChallengeHandler);
router.get('/leaderboard',           getLeaderboardHandler);
router.get('/path',                  getLearningPathHandler);
router.get('/topic-stats',           getTopicStatsHandler);

export default router;
