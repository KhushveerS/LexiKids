import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { getCertificateHandler } from '../controllers/certificateController';

const router = Router();
router.use(authMiddleware);
router.get('/:achievementType/:achievementId', getCertificateHandler);

export default router;
