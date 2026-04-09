import { Router } from 'express';
import multer from 'multer';
import { authMiddleware } from '../middleware/auth';
import {
  getVoiceTokenHandler,
  transcribeHandler,
  voiceRespondHandler,
  voiceSpeakHandler,
  saveVoiceSessionHandler,
} from '../controllers/voiceController';

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

router.use(authMiddleware);
router.post('/token',        getVoiceTokenHandler);
router.post('/transcribe',   upload.single('audio'), transcribeHandler);
router.post('/respond',      voiceRespondHandler);
router.post('/speak',        voiceSpeakHandler);
router.post('/session/save', saveVoiceSessionHandler);

export default router;
