import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../lib/api';

interface Challenge {
  type: 'quiz' | 'scenario' | 'swipe' | 'story';
  topic?: string;
  worldId?: string;
  description: string;
  completed: boolean;
  xpReward: number;
}

interface DailyDoc {
  challenges: Challenge[];
  bonusEarned: boolean;
  date: string;
}

const TYPE_CONFIG = {
  quiz:     { emoji: '🧠', color: 'var(--color-sky-blue)',    label: 'Quiz' },
  scenario: { emoji: '🎭', color: 'var(--color-peach)',       label: 'Scenario' },
  swipe:    { emoji: '👆', color: 'var(--color-coral)',       label: 'Swipe Game' },
  story:    { emoji: '📖', color: 'var(--color-mint-green)',  label: 'Story' },
};

export default function DailyChallenges() {
  const navigate = useNavigate();
  const [doc, setDoc] = useState<DailyDoc | null>(null);

  useEffect(() => {
    api.get('/learning/daily-challenges').then(({ data }) => setDoc(data)).catch(() => {});
  }, []);

  if (!doc) return null;

  const completedCount = doc.challenges.filter((c) => c.completed).length;
  const allDone = completedCount === doc.challenges.length;

  function handleStart(c: Challenge) {
    if (!c.worldId) return;
    navigate(`/worlds/${c.worldId}/${c.type}`);
  }

  return (
    <div style={{ marginBottom: '1.5rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
        <p style={{
          fontSize: '13px', fontWeight: 700, color: 'var(--color-text-secondary)',
          textTransform: 'uppercase', letterSpacing: '0.03em',
          display: 'flex', alignItems: 'center', gap: '6px',
        }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--color-candy-pink)', display: 'inline-block' }} />
          ⚡ Daily Challenges
        </p>
        <span style={{
          fontSize: '13px', fontWeight: 700,
          color: completedCount === 3 ? 'var(--color-mint-green)' : 'var(--color-text-muted)',
          background: completedCount === 3 ? 'rgba(78,205,196,0.1)' : 'rgba(160,160,192,0.1)',
          borderRadius: '100px', padding: '2px 10px',
        }}>
          {completedCount}/3
        </span>
      </div>

      {/* Widget card with confetti dot pattern */}
      <div style={{
        background: 'white',
        borderRadius: '24px',
        padding: '1rem',
        boxShadow: '0 8px 24px rgba(79,195,247,0.12)',
        border: '1.5px solid rgba(79,195,247,0.1)',
        backgroundImage: 'radial-gradient(circle, rgba(79,195,247,0.06) 1px, transparent 1px)',
        backgroundSize: '20px 20px',
      }}>
        {/* All done banner */}
        {allDone && (
          <div style={{
            background: 'linear-gradient(135deg, var(--color-mint-green), var(--color-sky-blue))',
            borderRadius: '16px', padding: '0.65rem 1rem', marginBottom: '0.75rem',
            textAlign: 'center', animation: 'bounceIn 0.4s ease',
          }}>
            <p style={{ fontWeight: 800, color: 'white', fontSize: '0.85rem' }}>
              🎉 All done! 1.5× XP bonus earned!
            </p>
          </div>
        )}

        {/* Challenge rows */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
          {doc.challenges.map((c, i) => {
            const cfg = TYPE_CONFIG[c.type];
            return (
              <div key={i} style={{
                background: c.completed ? 'rgba(78,205,196,0.06)' : 'rgba(240,244,255,0.8)',
                border: `1.5px solid ${c.completed ? 'rgba(78,205,196,0.2)' : 'rgba(79,195,247,0.1)'}`,
                borderRadius: '16px',
                padding: '0.85rem 1rem',
                display: 'flex', alignItems: 'center', gap: '0.75rem',
                opacity: c.completed ? 0.8 : 1,
              }}>
                {/* Colored dot indicator */}
                <div style={{
                  width: '10px', height: '10px', borderRadius: '50%',
                  background: cfg.color, flexShrink: 0,
                  boxShadow: `0 0 6px ${cfg.color}`,
                }} />
                <span style={{ fontSize: '1.4rem', flexShrink: 0 }}>
                  {c.completed ? (
                    <span style={{ display: 'inline-block', animation: 'bounceIn 0.4s ease' }}>✅</span>
                  ) : cfg.emoji}
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontWeight: 700, fontSize: '0.85rem', color: c.completed ? 'var(--color-mint-green)' : 'var(--color-text-primary)', textDecoration: c.completed ? 'line-through' : 'none' }}>
                    {cfg.label}
                  </p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: '1px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {c.description}
                  </p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
                  <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-sunny-yellow)' }}>+{c.xpReward}</span>
                  {!c.completed && (
                    <button onClick={() => handleStart(c)} style={{
                      background: 'linear-gradient(135deg, var(--color-candy-pink), var(--color-coral))',
                      border: 'none',
                      borderRadius: '100px', padding: '4px 12px',
                      cursor: 'pointer', fontFamily: 'var(--font-body)',
                      color: 'white', fontWeight: 800, fontSize: '0.72rem',
                      boxShadow: '0 3px 8px rgba(255,107,157,0.3)',
                      transition: 'all 0.15s',
                    }}
                      onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-1px)'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.transform = ''; }}
                    >
                      Go →
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
