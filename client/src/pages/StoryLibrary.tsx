import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../lib/api';
import GlassButton from '../components/GlassButton';

interface StoryMeta {
  _id: string;
  characterName: string;
  setting: string;
  problem: string;
  legalConceptsCovered: string[];
  createdAt: string;
}

const SETTING_CONFIG: Record<string, { emoji: string; accent: string; bg: string }> = {
  school:   { emoji: '🏫', accent: 'var(--world-school-accent)',   bg: 'var(--world-school-bg)' },
  internet: { emoji: '🌐', accent: 'var(--world-internet-accent)', bg: 'var(--world-internet-bg)' },
  home:     { emoji: '🏠', accent: 'var(--world-home-accent)',     bg: 'var(--world-home-bg)' },
  court:    { emoji: '⚖️', accent: 'var(--world-court-accent)',    bg: 'var(--world-court-bg)' },
};

export default function StoryLibrary() {
  const navigate = useNavigate();
  const [stories, setStories] = useState<StoryMeta[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/story/library').then(({ data }) => setStories(data)).finally(() => setLoading(false));
  }, []);

  return (
    <div style={{ minHeight: '100vh', padding: '1.5rem', maxWidth: '640px', margin: '0 auto', background: 'var(--color-bg-main)', animation: 'slideUpFade 0.25s ease' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
        <button onClick={() => navigate('/home')} style={backBtn}>← Home</button>
        <h1 style={{ fontSize: '22px', fontWeight: 800, color: 'var(--color-text-primary)' }}>
          📚 Story Library
        </h1>
      </div>

      {loading && (
        <div style={{ textAlign: 'center', padding: '3rem 0' }}>
          <div className="dots-loader"><span /><span /><span /></div>
          <p style={{ color: 'var(--color-text-muted)', marginTop: '1rem', fontWeight: 600 }}>Loading your stories...</p>
        </div>
      )}

      {!loading && stories.length === 0 && (
        <div style={{ ...kidCard, padding: '2.5rem', textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', marginBottom: '0.75rem' }}>📖</div>
          <p style={{ fontWeight: 800, color: 'var(--color-text-primary)', fontSize: '1rem' }}>No stories yet! Start your first adventure.</p>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.88rem', marginTop: '0.35rem', marginBottom: '1.5rem' }}>
            Generate a story from any World Hub to start your library.
          </p>
          <GlassButton variant="primary" onClick={() => navigate('/home')} style={{ padding: '0.75rem 1.5rem' }}>
            Go to World Map 🗺️
          </GlassButton>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        {stories.map((s) => {
          const sc = SETTING_CONFIG[s.setting] ?? { emoji: '📖', accent: 'var(--color-lavender)', bg: 'white' };
          return (
            <div key={s._id} style={{
              ...kidCard,
              overflow: 'hidden',
              transition: 'transform 0.15s, box-shadow 0.15s',
            }}
              onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 12px 32px rgba(79,195,247,0.18)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 8px 24px rgba(79,195,247,0.12)'; }}
            >
              {/* World-colored gradient thumbnail */}
              <div style={{ height: '6px', background: sc.accent }} />
              <div style={{ padding: '1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.85rem' }}>
                  <span style={{ fontSize: '2rem', flexShrink: 0 }}>{sc.emoji}</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontWeight: 800, fontSize: '1rem', color: sc.accent }}>{s.characterName}'s Story</p>
                    <p style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)', marginTop: '2px', textTransform: 'capitalize', fontWeight: 600 }}>
                      {s.setting} · {new Date(s.createdAt).toLocaleDateString()}
                    </p>
                    <p style={{ fontSize: '0.82rem', color: 'var(--color-text-secondary)', marginTop: '5px', lineHeight: 1.4 }}>
                      {s.problem.length > 80 ? s.problem.slice(0, 80) + '...' : s.problem}
                    </p>
                    {s.legalConceptsCovered.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginTop: '0.6rem' }}>
                        {s.legalConceptsCovered.map((c, i) => (
                          <span key={`${c}-${i}`} style={{ background: `${sc.accent}12`, border: `1px solid ${sc.accent}25`, borderRadius: '100px', padding: '1px 8px', fontSize: '0.68rem', fontWeight: 700, color: sc.accent }}>
                            {c}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const kidCard: React.CSSProperties = {
  background: 'white',
  borderRadius: '24px',
  boxShadow: '0 8px 24px rgba(79,195,247,0.12)',
  border: '1.5px solid rgba(79,195,247,0.1)',
};
const backBtn: React.CSSProperties = {
  background: 'white',
  border: '1.5px solid rgba(79,195,247,0.2)',
  borderRadius: '12px',
  color: 'var(--color-text-secondary)',
  padding: '0.4rem 0.8rem',
  cursor: 'pointer',
  fontSize: '0.85rem',
  fontFamily: 'var(--font-body)',
  fontWeight: 700,
  boxShadow: '0 2px 8px rgba(79,195,247,0.08)',
};
