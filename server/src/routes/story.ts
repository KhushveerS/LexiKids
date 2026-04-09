import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { generateStoryHandler, saveStoryHandler, getStoryLibraryHandler, getStoryByIdHandler } from '../controllers/storyController';

const router = Router();
router.use(authMiddleware);
router.post('/generate', generateStoryHandler);
router.post('/save',     saveStoryHandler);
router.get('/library',   getStoryLibraryHandler);
router.get('/library/:id', getStoryByIdHandler);

export default router;
