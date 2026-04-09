import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { getDeckHandler, getDailyCardHandler, getAllTopicsHandler, completeDeckHandler } from '../controllers/cardsController';

const router = Router();
router.use(authMiddleware);
router.get('/topics',        getAllTopicsHandler);
router.get('/daily',         getDailyCardHandler);
router.get('/deck/:topic',   getDeckHandler);
router.post('/deck/complete', completeDeckHandler);

export default router;
