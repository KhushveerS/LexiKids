import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Landing from './pages/Landing';
import Signup from './pages/Signup';
import Login from './pages/Login';
import Home from './pages/Home';
import Badges from './pages/Badges';
import WorldHub from './pages/WorldHub';
import WorldMode from './pages/WorldMode';
import QuizPage from './features/quiz/QuizPage';
import ScenarioPage from './features/scenario/ScenarioPage';
import StoryPage from './features/story/StoryPage';
import StoryLibrary from './pages/StoryLibrary';
import CardsPage from './features/cards/CardsPage';
import SwipePage from './features/games/SwipePage';
import WWYDPage from './features/games/WWYDPage';
import Leaderboard from './pages/Leaderboard';
import AvatarPage from './pages/AvatarPage';
import RoleplayPage from './features/roleplay/RoleplayPage';
import LearningPath from './pages/LearningPath';
import MythBusterPage from './features/games/MythBusterPage';
import RequireAuth from './components/RequireAuth';
import AppLayout from './components/AppLayout';

function ProtectedLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireAuth>
      <AppLayout>{children}</AppLayout>
    </RequireAuth>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/"       element={<Landing />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/login"  element={<Login />} />

        {/* Protected */}
        <Route path="/home"               element={<ProtectedLayout><Home /></ProtectedLayout>} />
        <Route path="/badges"             element={<ProtectedLayout><Badges /></ProtectedLayout>} />
        <Route path="/leaderboard"        element={<ProtectedLayout><Leaderboard /></ProtectedLayout>} />
        <Route path="/avatar"             element={<ProtectedLayout><AvatarPage /></ProtectedLayout>} />
        <Route path="/roleplay"           element={<ProtectedLayout><RoleplayPage /></ProtectedLayout>} />
        <Route path="/learning/path"      element={<ProtectedLayout><LearningPath /></ProtectedLayout>} />
        <Route path="/worlds/:slug"       element={<ProtectedLayout><WorldHub /></ProtectedLayout>} />
        <Route path="/worlds/:slug/quiz"      element={<ProtectedLayout><QuizPage /></ProtectedLayout>} />
        <Route path="/worlds/:slug/scenario"  element={<ProtectedLayout><ScenarioPage /></ProtectedLayout>} />
        <Route path="/worlds/:slug/story"     element={<ProtectedLayout><StoryPage /></ProtectedLayout>} />
        <Route path="/story/library"          element={<ProtectedLayout><StoryLibrary /></ProtectedLayout>} />
        <Route path="/worlds/:slug/cards"     element={<ProtectedLayout><CardsPage /></ProtectedLayout>} />
        <Route path="/worlds/:slug/swipe"     element={<ProtectedLayout><SwipePage /></ProtectedLayout>} />
        <Route path="/worlds/:slug/wwyd"      element={<ProtectedLayout><WWYDPage /></ProtectedLayout>} />
        <Route path="/worlds/:slug/mythbuster" element={<ProtectedLayout><MythBusterPage /></ProtectedLayout>} />
        <Route path="/worlds/:slug/:mode"     element={<ProtectedLayout><WorldMode /></ProtectedLayout>} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
