import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { generateMythsHandler, submitMythResultHandler } from '../controllers/mythbusterController';

const router = Router();
router.use(authMiddleware);
router.post('/generate', generateMythsHandler);
router.post('/result',   submitMythResultHandler);

export default router;
