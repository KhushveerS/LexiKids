import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { getTemplatesHandler, startRoleplayHandler, roleplayTurnHandler, endRoleplayHandler } from '../controllers/roleplayController';

const router = Router();
router.use(authMiddleware);
router.get('/templates', getTemplatesHandler);
router.post('/start',    startRoleplayHandler);
router.post('/turn',     roleplayTurnHandler);
router.post('/end',      endRoleplayHandler);

export default router;
