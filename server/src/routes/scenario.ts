import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { generateScenarioHandler, decisionHandler, completeScenarioHandler } from '../controllers/scenarioController';

const router = Router();
router.use(authMiddleware);
router.post('/generate',  generateScenarioHandler);
router.post('/decision',  decisionHandler);
router.post('/complete',  completeScenarioHandler);

export default router;
