import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../lib/api';
import type { World } from '../store/useWorldStore';
import GlassButton from '../components/GlassButton';

const MODE_CONFIG = [
  { key: 'quiz',       label: 'Quiz',               emoji: '🧠', color: 'var(--color-sky-blue)',    desc: 'Test your knowledge' },
  { key: 'scenario',   label: 'Scenario',            emoji: '🎭', color: 'var(--color-lavender)',    desc: 'Make real decisions' },
  { key: 'story',      label: 'Story',               emoji: '📖', color: 'var(--color-candy-pink)',  desc: 'Learn through stories' },
  { key: 'cards',      label: 'Cards',               emoji: '🃏', color: 'var(--color-mint-green)',  desc: 'Quick facts & tips' },
  { key: 'swipe',      label: 'Swipe Game',          emoji: '👆', color: 'var(--color-peach)',       desc: 'Legal or not?' },
  { key: 'wwyd',       label: 'What Would You Do?',  emoji: '⏱️', color: 'var(--color-coral)',       desc: 'Beat the clock' },
  { key: 'roleplay',   label: 'Roleplay',            emoji: '🎙️', color: 'var(--color-lavender)',    desc: 'Practice real conversations' },
  { key: 'mythbuster', label: 'Myth Buster',         emoji: '🔮', color: 'var(--color-candy-pink)',  desc: 'Real or busted?' },
];

const WORLD_STYLES: Record<string, { bg: string; accent: string }> = {
  school:   { bg: 'var(--world-school-bg)',   accent: 'var(--world-school-accent)' },
  internet: { bg: 'var(--world-internet-bg)', accent: 'var(--world-internet-accent)' },
  home:     { bg: 'var(--world-home-bg)',      accent: 'var(--world-home-accent)' },
  court:    { bg: 'var(--world-court-bg)',     accent: 'var(--world-court-accent)' },
};

export default function WorldHub() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [world, setWorld] = useState<World | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/worlds/${slug}`).then(({ data }) => setWorld(data)).catch(() => navigate('/home')).finally(() => setLoading(false));
  }, [slug]);

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--color-bg-main)' }}>
      <div className="dots-loader"><span /><span /><span /></div>
    </div>
  );
  if (!world) return null;

  const ws = WORLD_STYLES[world.slug] ?? { bg: 'var(--world-school-bg)', accent: 'var(--world-school-accent)' };

  if (!world.unlocked) return (
    <div style={pageStyle}>
      <div style={{ ...kidCard, padding: '2.5rem', textAlign: 'center', maxWidth: '380px', margin: '4rem auto' }}>
        <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🔒</div>
        <h2 style={{ fontSize: '22px', fontWeight: 800, color: ws.accent }}>{world.name}</h2>
        <p style={{ color: 'var(--color-text-secondary)', margin: '0.75rem 0 1.5rem', fontSize: '0.9rem' }}>
          Reach Level {world.unlockedAtLevel} to unlock this world
        </p>
        <GlassButton variant="ghost" onClick={() => navigate('/home')}>← Back to Home</GlassButton>
      </div>
    </div>
  );

  return (
    <div style={{ ...pageStyle, background: ws.bg, animation: 'slideUpFade 0.25s ease' }}>
      <button onClick={() => navigate('/home')} style={backBtnStyle}>← Home</button>

      {/* World header */}
      <div style={{
        ...kidCard,
        padding: '1.75rem', marginBottom: '1.25rem',
        borderTop: `6px solid ${ws.accent}`,
        background: 'white',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.85rem' }}>
          <span style={{ fontSize: '2.75rem', animation: 'floatUp 3s ease infinite' }}>{world.emoji}</span>
          <div>
            <h1 style={{ fontSize: '22px', fontWeight: 800, color: ws.accent, lineHeight: 1 }}>{world.name}</h1>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.82rem', marginTop: '3px', fontWeight: 600 }}>{world.theme}</p>
          </div>
        </div>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem', lineHeight: 1.55 }}>{world.description}</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginTop: '0.85rem' }}>
          {world.topics.map((t) => (
            <span key={t} style={{ background: `${ws.accent}12`, border: `1px solid ${ws.accent}30`, borderRadius: '100px', padding: '2px 10px', fontSize: '0.7rem', fontWeight: 700, color: ws.accent }}>
              {t}
            </span>
          ))}
        </div>
      </div>

      {/* Lexi banner */}
      <div style={{
        ...kidCard,
        padding: '1rem 1.25rem', marginBottom: '1.25rem',
        background: 'white',
        borderLeft: '4px solid var(--color-candy-pink)',
        display: 'flex', gap: '0.75rem', alignItems: 'flex-start',
      }}>
        <span style={{ fontSize: '1.6rem', flexShrink: 0 }}>🤖</span>
        <p style={{ fontSize: '0.88rem', color: 'var(--color-text-secondary)', lineHeight: 1.55 }}>
          <span style={{ color: 'var(--color-candy-pink)', fontWeight: 800 }}>Lexi says: </span>
          Welcome to {world.name}! Pick any mode below to start learning. Every activity earns you XP — let's go!
        </p>
      </div>

      {/* Mode grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: '0.85rem' }}>
        {MODE_CONFIG.map((mode, idx) => (
          <button key={mode.key} onClick={() => navigate(mode.key === 'roleplay' ? '/roleplay' : `/worlds/${world.slug}/${mode.key}`)} style={{
            background: 'white',
            border: `1.5px solid rgba(79,195,247,0.12)`,
            borderRadius: '24px',
            padding: '1.25rem',
            cursor: 'pointer',
            textAlign: 'left',
            display: 'flex', flexDirection: 'column', gap: '0.4rem',
            transition: 'transform 0.18s ease, box-shadow 0.18s ease',
            fontFamily: 'var(--font-body)',
            boxShadow: '0 4px 16px rgba(79,195,247,0.08)',
          }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-6px)';
              e.currentTarget.style.boxShadow = '0 12px 32px rgba(79,195,247,0.18)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = '';
              e.currentTarget.style.boxShadow = '0 4px 16px rgba(79,195,247,0.08)';
            }}
            onMouseDown={(e) => { e.currentTarget.style.transform = 'scale(0.97)'; }}
            onMouseUp={(e) => { e.currentTarget.style.transform = 'translateY(-6px)'; }}
          >
            <span style={{ fontSize: '1.85rem', display: 'inline-block', animation: `floatUp 3s ease ${idx * 0.3}s infinite` }}>{mode.emoji}</span>
            <p style={{ fontWeight: 800, fontSize: '0.92rem', color: mode.color }}>{mode.label}</p>
            <p style={{ fontWeight: 600, fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{mode.desc}</p>
          </button>
        ))}
      </div>
    </div>
  );
}

const pageStyle: React.CSSProperties = { minHeight: '100vh', padding: '1.5rem', maxWidth: '600px', margin: '0 auto' };

const kidCard: React.CSSProperties = {
  background: 'white',
  borderRadius: '24px',
  boxShadow: '0 8px 24px rgba(79,195,247,0.12)',
  border: '1.5px solid rgba(79,195,247,0.1)',
};

const backBtnStyle: React.CSSProperties = {
  background: 'white',
  border: '1.5px solid rgba(79,195,247,0.2)',
  borderRadius: '12px',
  color: 'var(--color-text-secondary)',
  padding: '0.4rem 0.8rem',
  cursor: 'pointer',
  fontSize: '0.85rem',
  marginBottom: '1.25rem',
  display: 'block',
  fontFamily: 'var(--font-body)',
  fontWeight: 700,
  boxShadow: '0 2px 8px rgba(79,195,247,0.08)',
};
