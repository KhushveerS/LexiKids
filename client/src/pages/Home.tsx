import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { useGamificationStore } from '../store/useGamificationStore';
import { useWorldStore } from '../store/useWorldStore';
import type { World } from '../store/useWorldStore';
import GlassButton from '../components/GlassButton';
import CardOfTheDay from '../components/CardOfTheDay';
import DailyChallenges from '../components/DailyChallenges';
import AvatarDisplay from '../components/AvatarDisplay';
import { useAvatarStore } from '../store/useAvatarStore';
import { usePageTitle } from '../hooks/usePageTitle';
import Skeleton from '../components/Skeleton';
import api from '../lib/api';

const WORLD_STYLES: Record<string, { bg: string; accent: string; emoji: string }> = {
  school:   { bg: 'var(--world-school-bg)',   accent: 'var(--world-school-accent)',   emoji: '🏫' },
  internet: { bg: 'var(--world-internet-bg)', accent: 'var(--world-internet-accent)', emoji: '🌐' },
  home:     { bg: 'var(--world-home-bg)',      accent: 'var(--world-home-accent)',     emoji: '🏠' },
  court:    { bg: 'var(--world-court-bg)',     accent: 'var(--world-court-accent)',    emoji: '⚖️' },
};

export default function Home() {
  const navigate = useNavigate();
  const { user, clearAuth } = useAuthStore();
  const { xp, level, streakCount, badges } = useGamificationStore();
  const { worlds, setWorlds } = useWorldStore();
  const { config: avatarConfig, setConfig: setAvatarConfig } = useAvatarStore();

  useEffect(() => {
    api.get('/worlds').then(({ data }) => setWorlds(data)).catch(() => {});
    api.get('/user/me').then(({ data }) => { if (data.avatarConfig) setAvatarConfig(data.avatarConfig); }).catch(() => {});
  }, []);

  async function handleLogout() {
    await api.post('/auth/logout').catch(() => {});
    clearAuth();
    navigate('/login');
  }

  if (!user) { navigate('/login'); return null; }

  usePageTitle('Home');

  const earnedCount   = badges.filter((b) => b.earned).length;
  const displayLevel  = level  || user.level;
  const displayXP     = xp     || user.xp;
  const displayStreak = streakCount || user.streakCount;

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div style={{ minHeight: '100vh', padding: '1.25rem', maxWidth: '640px', margin: '0 auto', animation: 'slideUpFade 0.25s ease' }}>

      {/* Top bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
        <span style={{ fontSize: '1.4rem', fontWeight: 900, color: 'var(--color-text-primary)', letterSpacing: '-0.5px' }}>
          ⚖️ LexKids
        </span>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button onClick={() => navigate('/learning/path')} style={iconBtn}>🗺️</button>
          <button onClick={() => navigate('/leaderboard')} style={iconBtn}>🏆</button>
          <GlassButton variant="ghost" onClick={handleLogout} style={{ padding: '0.4rem 0.9rem', fontSize: '0.8rem' }}>
            Log Out
          </GlassButton>
        </div>
      </div>

      {/* Greeting + Avatar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
        <div onClick={() => navigate('/avatar')} style={{ cursor: 'pointer' }}>
          <AvatarDisplay config={avatarConfig} username={user.username} size={64} />
        </div>
        <div style={{ flex: 1 }}>
          <h1 style={{
            fontSize: '22px', fontWeight: 800, lineHeight: 1.1,
            background: 'linear-gradient(135deg, var(--color-candy-pink), var(--color-lavender))',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}>
            {greeting}, {user.username}!
          </h1>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.8rem', marginTop: '3px', fontWeight: 600 }}>
            Level {displayLevel} · {displayXP} XP · 🔥 {displayStreak}d streak
          </p>
        </div>
        <button onClick={() => navigate('/badges')} style={{
          background: 'white',
          border: '1.5px solid rgba(79,195,247,0.2)',
          borderRadius: '16px',
          padding: '0.5rem 0.75rem',
          cursor: 'pointer',
          fontWeight: 800, fontSize: '0.8rem',
          color: 'var(--color-text-primary)', flexShrink: 0,
          fontFamily: 'var(--font-body)',
          boxShadow: '0 4px 12px rgba(79,195,247,0.1)',
          transition: 'all 0.15s',
        }}
          onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-1px)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.transform = ''; }}
        >
          🏅 {earnedCount}
        </button>
      </div>

      {/* Card of the Day */}
      <CardOfTheDay />

      {/* Daily Challenges */}
      <DailyChallenges />

      {/* World Map heading */}
      <div style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span style={{ width: '10px', height: '10px', borderRadius: '3px', background: 'var(--color-sky-blue)', display: 'inline-block' }} />
        <h2 style={{ fontSize: '18px', fontWeight: 800, color: 'var(--color-text-primary)' }}>🗺️ World Map</h2>
      </div>
      <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.82rem', marginTop: '-0.75rem', marginBottom: '1rem' }}>
        Pick a world to start your legal adventure
      </p>

      {/* World cards */}
      {worlds.length === 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {[1,2,3,4].map((i) => (
            <div key={i} style={{ background: 'white', borderRadius: '24px', padding: '1.1rem', display: 'flex', gap: '0.9rem', alignItems: 'center', boxShadow: '0 4px 16px rgba(79,195,247,0.08)' }}>
              <Skeleton width={44} height={44} borderRadius="12px" />
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <Skeleton width="60%" height="14px" />
                <Skeleton width="40%" height="11px" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {worlds.map((world, idx) => (
            <WorldCard key={world.id} world={world} idx={idx} onClick={() => world.unlocked && navigate(`/worlds/${world.slug}`)} />
          ))}
        </div>
      )}
    </div>
  );
}

function WorldCard({ world, idx, onClick }: { world: World; idx: number; onClick: () => void }) {
  const progressPct = world.totalModules > 0 ? Math.round((world.progress / world.totalModules) * 100) : 0;
  const ws = WORLD_STYLES[world.slug] ?? { bg: 'var(--world-school-bg)', accent: 'var(--world-school-accent)', emoji: '🌍' };

  return (
    <div
      onClick={onClick}
      style={{
        background: world.unlocked ? 'white' : 'rgba(240,244,255,0.6)',
        borderRadius: '24px',
        cursor: world.unlocked ? 'pointer' : 'default',
        filter: world.unlocked ? 'none' : 'grayscale(60%)',
        opacity: world.unlocked ? 1 : 0.7,
        boxShadow: world.unlocked ? '0 8px 24px rgba(79,195,247,0.12)' : 'none',
        transition: 'transform 0.2s ease, box-shadow 0.2s ease',
        overflow: 'hidden',
        border: '1.5px solid rgba(79,195,247,0.1)',
        position: 'relative',
      }}
      onMouseEnter={(e) => {
        if (!world.unlocked) return;
        e.currentTarget.style.transform = 'translateY(-6px)';
        e.currentTarget.style.boxShadow = '0 16px 40px rgba(79,195,247,0.2)';
      }}
      onMouseLeave={(e) => {
        if (!world.unlocked) return;
        e.currentTarget.style.transform = '';
        e.currentTarget.style.boxShadow = '0 8px 24px rgba(79,195,247,0.12)';
      }}
      onMouseDown={(e) => { if (world.unlocked) e.currentTarget.style.transform = 'scale(0.97)'; }}
      onMouseUp={(e) => { if (world.unlocked) e.currentTarget.style.transform = 'translateY(-6px)'; }}
    >
      {/* World accent top strip */}
      <div style={{
        height: '8px',
        background: ws.accent,
        borderRadius: '24px 24px 0 0',
      }} />

      {/* Subtle dot pattern */}
      <div style={{
        position: 'absolute', inset: 0, top: '8px',
        backgroundImage: `radial-gradient(circle, ${ws.accent}08 1px, transparent 1px)`,
        backgroundSize: '18px 18px',
        pointerEvents: 'none',
        borderRadius: '0 0 24px 24px',
      }} />

      <div style={{ padding: '1.1rem', position: 'relative' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.9rem' }}>
          {/* World emoji with float animation */}
          <span style={{
            fontSize: '2.5rem', lineHeight: 1, flexShrink: 0,
            display: 'inline-block',
            animation: world.unlocked ? `floatUp 3s ease ${idx * 0.4}s infinite` : 'none',
          }}>
            {world.unlocked ? world.emoji : '🔒'}
          </span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 800, color: world.unlocked ? ws.accent : 'var(--color-text-primary)', lineHeight: 1 }}>
                {world.name}
              </h3>
              {!world.unlocked && (
                <span style={{ background: 'rgba(160,160,192,0.15)', border: '1px solid rgba(160,160,192,0.2)', borderRadius: '100px', fontSize: '0.68rem', fontWeight: 700, padding: '1px 8px', color: 'var(--color-text-muted)' }}>
                  🔒 Level {world.unlockedAtLevel}
                </span>
              )}
            </div>
            <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: '3px', fontWeight: 600 }}>{world.theme}</p>
            <p style={{ fontSize: '0.82rem', color: 'var(--color-text-secondary)', marginTop: '5px', lineHeight: 1.45 }}>{world.description}</p>

            {/* Topics */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginTop: '0.65rem' }}>
              {world.topics.map((t) => (
                <span key={t} style={{ background: `${ws.accent}12`, border: `1px solid ${ws.accent}25`, borderRadius: '100px', padding: '1px 9px', fontSize: '0.68rem', fontWeight: 700, color: ws.accent }}>
                  {t}
                </span>
              ))}
            </div>

            {/* Progress */}
            {world.unlocked && (
              <div style={{ marginTop: '0.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <span style={{ fontSize: '0.67rem', color: 'var(--color-text-muted)', fontWeight: 700 }}>Progress</span>
                  <span style={{ fontSize: '0.67rem', fontWeight: 800, color: ws.accent }}>{progressPct}%</span>
                </div>
                <div style={{ height: '6px', background: `${ws.accent}15`, borderRadius: '100px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${progressPct}%`, background: ws.accent, borderRadius: '100px', transition: 'width 0.5s ease' }} />
                </div>
              </div>
            )}
          </div>
          {world.unlocked && <span style={{ color: ws.accent, flexShrink: 0, alignSelf: 'center', fontSize: '1.1rem' }}>→</span>}
        </div>
      </div>
    </div>
  );
}

const iconBtn: React.CSSProperties = {
  background: 'white',
  border: '1.5px solid rgba(79,195,247,0.2)',
  borderRadius: '12px', padding: '0.4rem 0.7rem', cursor: 'pointer',
  fontFamily: 'var(--font-body)', color: 'var(--color-text-secondary)', fontSize: '0.9rem', fontWeight: 700,
  boxShadow: '0 2px 8px rgba(79,195,247,0.08)',
  transition: 'all 0.15s',
};
