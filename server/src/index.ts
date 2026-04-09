import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import cookieParser from 'cookie-parser';
import { createServer } from 'http';

import { initSocket } from './lib/socket';
import { startCronJobs } from './services/cron';
import { seedBadges } from './services/gamification/seedBadges';
import { seedWorlds } from './services/seedWorlds';
import { seedCards } from './services/seedCards';
import { seedSwipeCards } from './services/seedSwipeCards';
import { seedAvatarItems } from './services/seedAvatarItems';
import { seedRoleplayTemplates } from './services/seedRoleplayTemplates';

import authRoutes from './routes/auth';
import userRoutes from './routes/user';
import gamificationRoutes from './routes/gamification';
import worldRoutes from './routes/worlds';
import companionRoutes from './routes/companion';
import quizRoutes from './routes/quiz';
import scenarioRoutes from './routes/scenario';
import storyRoutes from './routes/story';
import cardsRoutes from './routes/cards';
import swipeRoutes from './routes/swipe';
import wwydRoutes from './routes/wwyd';
import learningRoutes from './routes/learning';
import avatarRoutes from './routes/avatar';
import voiceRoutes from './routes/voice';
import roleplayRoutes from './routes/roleplay';
import mythbusterRoutes from './routes/mythbuster';
import certificateRoutes from './routes/certificate';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// Routes
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', message: 'LexKids server is alive' });
});
app.use('/auth', authRoutes);
app.use('/user', userRoutes);
app.use('/gamification', gamificationRoutes);
app.use('/worlds', worldRoutes);
app.use('/companion', companionRoutes);
app.use('/quiz', quizRoutes);
app.use('/scenario', scenarioRoutes);
app.use('/story', storyRoutes);
app.use('/cards', cardsRoutes);
app.use('/game/swipe', swipeRoutes);
app.use('/game/wwyd', wwydRoutes);
app.use('/learning', learningRoutes);
app.use('/avatar', avatarRoutes);
app.use('/voice', voiceRoutes);
app.use('/roleplay', roleplayRoutes);
app.use('/game/mythbuster', mythbusterRoutes);
app.use('/certificate', certificateRoutes);

// MongoDB + Socket.io
mongoose
  .connect(process.env.MONGODB_URI as string)
  .then(async () => {
    console.log('MongoDB connected');
    initSocket(httpServer, process.env.CLIENT_URL as string);
    startCronJobs();
    await seedBadges();
    await seedWorlds();
    await seedCards();
    await seedSwipeCards();
    await seedAvatarItems();
    await seedRoleplayTemplates();
    httpServer.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error('MongoDB connection failed:', err.message);
    httpServer.listen(PORT, () => console.log(`Server running on port ${PORT} (no DB)`));
  });

export default app;
