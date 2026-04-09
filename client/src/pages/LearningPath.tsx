import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../lib/api';
import GlassButton from '../components/GlassButton';

interface PathItem {
  topic: string;
  mode: 'quiz' | 'scenario' | 'story' | 'cards';
  difficulty: 'easy' | 'medium' | 'hard';
  lastScore: number;
  isWeak: boolean;
}

const MODE_CONFIG = {
  quiz:     { emoji: '🧠', label: 'Quiz',     color: '#f0dc00', desc: 'Test your knowledge' },
  scenario: { emoji: '🎭', label: 'Scenario', color: '#93c5fd', desc: 'Make real decisions' },
  story:    { emoji: '📖', label: 'Story',    color: '#c4b5fd', desc: 'Learn through stories' },
  cards:    { emoji: '🃏', label: 'Cards',    color: '#4ade80', desc: 'Quick facts & tips' },
};

const DIFFICULTY_COLOR = { easy: '#4ade80', medium: '#f0dc00', hard: '#fb923c' };

// Map topic to world slug
const TOPIC_WORLD: Record<string, string> = {
  'Right to Education': 'school', 'Bullying': 'school', 'School Discipline': 'school', 'Peer Pressure': 'school',
  'Cyberbullying': 'internet', 'Online Privacy': 'internet', 'Digital Rights': 'internet', 'Safe Sharing': 'internet',
  'Child Rights': 'home', 'Personal Safety': 'home', 'Reporting Mechanisms': 'home', 'Family Law': 'home',
  'How Laws Work': 'court', 'FIR & Complaints': 'court', 'Rights During Questioning': 'court', 'Court Process': 'court',
};

function getWorldForTopic(topic: string): string {
  return TOPIC_WORLD[topic] ?? 'school';
}

export default function LearningPath() {
  const navigate = useNavigate();
  const [path, setPath] = useState<PathItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/learning/path')
      .then(({ data }) => setPath(data))
      .finally(() => setLoading(false));
  }, []);

  function handleStart(item: PathItem) {
    const world = getWorldForTopic(item.topic);
    if (item.mode === 'story') {
      navigate(`/worlds/${world}/story`);
    } else if (item.mode === 'cards') {
      navigate(`/worlds/${world}/cards`);
    } else {
      navigate(`/worlds/${world}/${item.mode}`);
    }
  }

  return (
    <div style={{ minHeight: '100vh', padding: '1.5rem', maxWidth: '600px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
        <button onClick={() => navigate('/home')} style={backBtn}>← Home</button>
        <div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 900, color: '#f0dc00', textShadow: '0 0 20px rgba(201,184,0,0.3)' }}>
            🗺️ Your Journey
          </h1>
          <p style={{ color: 'var(--muted-foreground)', fontSize: '0.82rem', marginTop: '2px' }}>
            Personalised next steps based on your progress
          </p>
        </div>
      </div>

      {loading && (
        <p style={{ textAlign: 'center', color: 'var(--muted-foreground)', padding: '3rem 0' }}>
          Analysing your progress...
        </p>
      )}

      {/* Empty state — excelling everywhere */}
      {!loading && path.length === 0 && (
        <div style={{ ...glassCard, padding: '3rem 2rem', textAlign: 'center', borderColor: 'rgba(22,163,74,0.25)', boxShadow: '0 0 40px rgba(22,163,74,0.08)' }}>
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🌟</div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 900, color: '#4ade80', marginBottom: '0.5rem' }}>
            You're excelling everywhere!
          </h2>
          <p style={{ color: 'var(--muted-foreground)', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: '1.5rem' }}>
            No weak topics detected. Keep exploring freely — every activity makes you stronger!
          </p>
          <GlassButton variant="green" onClick={() => navigate('/home')} style={{ padding: '0.8rem 2rem', fontWeight: 800 }}>
            Explore Freely →
          </GlassButton>
        </div>
      )}

      {/* Path items */}
      {!loading && path.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {path.map((item, i) => {
            const mc = MODE_CONFIG[item.mode];
            const dc = DIFFICULTY_COLOR[item.difficulty];

            return (
              <div key={i} style={{
                ...glassCard,
                padding: '1.25rem',
                borderColor: item.isWeak ? 'rgba(251,146,60,0.2)' : 'rgba(255,255,255,0.07)',
                boxShadow: item.isWeak ? '0 0 20px rgba(251,146,60,0.08)' : '0 4px 16px rgba(0,0,0,0.2)',
              }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.85rem' }}>
                  {/* Step number */}
                  <div style={{
                    width: '32px', height: '32px', borderRadius: '50%', flexShrink: 0,
                    background: item.isWeak ? 'rgba(251,146,60,0.15)' : 'rgba(255,255,255,0.06)',
                    border: `1px solid ${item.isWeak ? 'rgba(251,146,60,0.35)' : 'rgba(255,255,255,0.1)'}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontWeight: 900, fontSize: '0.82rem',
                    color: item.isWeak ? '#fb923c' : 'var(--muted-foreground)',
                  }}>
                    {i + 1}
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    {/* Topic + weak badge */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '4px' }}>
                      <p style={{ fontWeight: 800, fontSize: '0.95rem', color: 'var(--foreground)' }}>
                        {item.topic}
                      </p>
                      {item.isWeak && (
                        <span style={{ background: 'rgba(251,146,60,0.12)', border: '1px solid rgba(251,146,60,0.3)', borderRadius: '999px', padding: '1px 8px', fontSize: '0.65rem', fontWeight: 700, color: '#fb923c' }}>
                          needs work
                        </span>
                      )}
                    </div>

                    {/* Mode + difficulty */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '6px' }}>
                      <span style={{ fontSize: '1rem' }}>{mc.emoji}</span>
                      <span style={{ fontWeight: 700, fontSize: '0.8rem', color: mc.color }}>{mc.label}</span>
                      <span style={{ fontSize: '0.68rem', color: 'var(--muted-foreground)' }}>·</span>
                      <span style={{ fontSize: '0.72rem', fontWeight: 700, color: dc, textTransform: 'capitalize' }}>
                        {item.difficulty}
                      </span>
                    </div>

                    {/* Reason */}
                    <p style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)', lineHeight: 1.4 }}>
                      {item.isWeak
                        ? `You got ${item.lastScore}% last time — let's improve this!`
                        : item.lastScore > 0
                        ? `Last score: ${item.lastScore}% — keep it up!`
                        : 'New topic — start exploring!'}
                    </p>
                  </div>

                  {/* Start button */}
                  <GlassButton
                    variant="yellow"
                    onClick={() => handleStart(item)}
                    style={{ padding: '0.5rem 1rem', fontSize: '0.82rem', fontWeight: 800, flexShrink: 0 }}
                  >
                    Start →
                  </GlassButton>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Estimated time note */}
      {!loading && path.length > 0 && (
        <p style={{ textAlign: 'center', color: 'var(--muted-foreground)', fontSize: '0.75rem', marginTop: '1.5rem' }}>
          Complete activities to update your learning path automatically
        </p>
      )}
    </div>
  );
}

const glassCard: React.CSSProperties = {
  background: 'rgba(255,255,255,0.04)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)',
  border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', boxShadow: '0 4px 16px rgba(0,0,0,0.25)',
};
const backBtn: React.CSSProperties = {
  background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px',
  color: 'var(--muted-foreground)', padding: '0.4rem 0.8rem', cursor: 'pointer',
  fontSize: '0.85rem', fontFamily: 'var(--font-sans)',
};
