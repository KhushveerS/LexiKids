import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { generateQuizHandler, submitQuizHandler } from '../controllers/quizController';

const router = Router();
router.use(authMiddleware);
router.post('/generate', generateQuizHandler);
router.post('/submit',   submitQuizHandler);

export default router;
