import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { getWorlds, getWorldById } from '../controllers/worldController';

const router = Router();

router.use(authMiddleware);
router.get('/', getWorlds);
router.get('/:id', getWorldById);

export default router;
