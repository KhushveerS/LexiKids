import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { companionChat } from '../controllers/companionController';
import { analyzeImageHandler } from '../controllers/companionController';

const router = Router();
router.use(authMiddleware);
router.post('/chat', companionChat);
router.post('/analyze-image', analyzeImageHandler);

export default router;
