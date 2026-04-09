import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { generateWWYDHandler, submitWWYDHandler } from '../controllers/wwydController';

const router = Router();
router.use(authMiddleware);
router.post('/generate', generateWWYDHandler);
router.post('/result',   submitWWYDHandler);

export default router;
