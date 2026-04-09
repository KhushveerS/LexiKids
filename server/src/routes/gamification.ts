import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { getXP, getBadges, getStreak, awardXPRoute } from '../controllers/gamificationController';

const router = Router();

router.use(authMiddleware);

router.get('/xp',        getXP);
router.get('/badges',    getBadges);
router.get('/streak',    getStreak);
router.post('/award-xp', awardXPRoute);

export default router;
