import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { getSwipeCardsHandler, submitSwipeResultHandler } from '../controllers/swipeController';

const router = Router();
router.use(authMiddleware);
router.get('/cards',   getSwipeCardsHandler);
router.post('/result', submitSwipeResultHandler);

export default router;
