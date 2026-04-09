import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { getAvatarItemsHandler, updateAvatarHandler } from '../controllers/avatarController';

const router = Router();
router.use(authMiddleware);
router.get('/items',  getAvatarItemsHandler);
router.patch('/save', updateAvatarHandler);

export default router;
