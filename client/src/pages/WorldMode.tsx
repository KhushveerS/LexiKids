import { useParams, useNavigate } from 'react-router-dom';
import GlassButton from '../components/GlassButton';

const MODE_LABELS: Record<string, { emoji: string; label: string; color: string }> = {
  quiz:     { emoji: '🧠', label: 'Quiz',                  color: 'var(--color-sky-blue)' },
  scenario: { emoji: '🎭', label: 'Scenario Simulator',    color: 'var(--color-lavender)' },
  story:    { emoji: '📖', label: 'Story Generator',       color: 'var(--color-candy-pink)' },
  cards:    { emoji: '🃏', label: 'Micro-Learning Cards',  color: 'var(--color-mint-green)' },
  swipe:    { emoji: '👆', label: 'Swipe Game',            color: 'var(--color-peach)' },
  wwyd:     { emoji: '⏱️', label: 'What Would You Do?',    color: 'var(--color-coral)' },
};

export default function WorldMode() {
  const { slug, mode } = useParams<{ slug: string; mode: string }>();
  const navigate = useNavigate();
  const info = MODE_LABELS[mode || ''] ?? { emoji: '🏗️', label: mode, color: 'var(--color-sky-blue)' };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem', background: 'var(--color-bg-main)' }}>
      <div style={{
        background: 'white',
        borderRadius: '24px',
        padding: '2.5rem',
        textAlign: 'center',
        maxWidth: '380px',
        width: '100%',
        boxShadow: '0 16px 48px rgba(79,195,247,0.15)',
        border: '1.5px solid rgba(79,195,247,0.1)',
        borderTop: `6px solid ${info.color}`,
        animation: 'bounceIn 0.4s ease',
      }}>
        <div style={{ fontSize: '3.5rem', marginBottom: '0.75rem', animation: 'floatUp 3s ease infinite', display: 'inline-block' }}>{info.emoji}</div>
        <h1 style={{ fontSize: '22px', fontWeight: 800, color: info.color }}>{info.label}</h1>
        <p style={{ color: 'var(--color-text-secondary)', margin: '0.6rem 0 1.75rem', fontSize: '0.88rem', lineHeight: 1.5, fontWeight: 600 }}>
          Coming in a future step — this is the <span style={{ color: 'var(--color-text-primary)', fontWeight: 800 }}>{slug}</span> world
        </p>
        <GlassButton variant="ghost" fullWidth onClick={() => navigate(`/worlds/${slug}`)}>
          ← Back to {slug} World
        </GlassButton>
      </div>
    </div>
  );
}
