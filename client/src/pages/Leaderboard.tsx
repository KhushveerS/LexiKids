import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import api from '../lib/api';

interface LeaderboardEntry {
  rank: number;
  userId: string;
  username: string;
  xp: number;
  level: number;
  weeklyXp: number;
}

type Tab = 'weekly' | 'alltime';

const RANK_STYLES: Record<number, { border: string; badge: string }> = {
  1: { border: '#FFD700', badge: '🥇' },
  2: { border: '#C0C0C0', badge: '🥈' },
  3: { border: '#CD7F32', badge: '🥉' },
};

export default function Leaderboard() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const [tab, setTab] = useState<Tab>('weekly');
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [currentUserId, setCurrentUserId] = useState('');
  const [loading, setLoading] = useState(true);

  async function fetchLeaderboard(type: Tab) {
    setLoading(true);
    try {
      const { data } = await api.get(`/learning/leaderboard?type=${type}`);
      setEntries(data.entries);
      setCurrentUserId(data.currentUserId);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchLeaderboard(tab); }, [tab]);

  useEffect(() => {
    const handler = () => fetchLeaderboard(tab);
    window.addEventListener('leaderboard_updated', handler);
    return () => window.removeEventListener('leaderboard_updated', handler);
  }, [tab]);

  const xpField = tab === 'weekly' ? 'weeklyXp' : 'xp';

  return (
    <div style={{ minHeight: '100vh', padding: '1.5rem', maxWidth: '560px', margin: '0 auto', background: 'var(--color-bg-main)', animation: 'slideUpFade 0.25s ease' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
        <button onClick={() => navigate('/home')} style={backBtn}>← Home</button>
        <h1 style={{ fontSize: '22px', fontWeight: 800, color: 'var(--color-text-primary)' }}>
          🏆 Leaderboard
        </h1>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem' }}>
        {(['weekly', 'alltime'] as Tab[]).map((t) => (
          <button key={t} onClick={() => setTab(t)} style={{
            flex: 1, padding: '0.65rem',
            background: tab === t ? 'linear-gradient(135deg, var(--color-candy-pink), var(--color-lavender))' : 'white',
            border: tab === t ? 'none' : '1.5px solid rgba(79,195,247,0.15)',
            borderRadius: '16px', cursor: 'pointer',
            fontFamily: 'var(--font-body)', fontWeight: 800, fontSize: '0.85rem',
            color: tab === t ? 'white' : 'var(--color-text-secondary)',
            transition: 'all 0.15s',
            boxShadow: tab === t ? '0 4px 16px rgba(255,107,157,0.25)' : '0 2px 8px rgba(79,195,247,0.06)',
          }}>
            {t === 'weekly' ? '📅 This Week' : '🌟 All Time'}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem 0' }}>
          <div className="dots-loader"><span /><span /><span /></div>
        </div>
      ) : entries.length === 0 ? (
        <div style={{ ...kidCard, padding: '2.5rem', textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', marginBottom: '0.75rem' }}>🏆</div>
          <p style={{ fontWeight: 800, color: 'var(--color-text-primary)', fontSize: '1rem' }}>No entries yet!</p>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.85rem', marginTop: '0.35rem' }}>
            Complete activities to appear on the leaderboard.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
          {entries.map((e) => {
            const isMe = e.userId.toString() === currentUserId;
            const rankStyle = RANK_STYLES[e.rank];

            return (
              <div key={e.userId.toString()} style={{
                ...kidCard,
                padding: '0.9rem 1.1rem',
                borderLeft: rankStyle ? `4px solid ${rankStyle.border}` : isMe ? '4px solid var(--color-lavender)' : '1.5px solid rgba(79,195,247,0.1)',
                background: isMe ? 'rgba(179,157,219,0.08)' : 'white',
                border: isMe ? '1.5px solid var(--color-lavender)' : undefined,
                display: 'flex', alignItems: 'center', gap: '0.85rem',
                animation: 'slideUpFade 0.2s ease',
              }}>
                {/* Rank */}
                <div style={{ width: '32px', textAlign: 'center', flexShrink: 0 }}>
                  {rankStyle ? (
                    <span style={{ fontSize: '1.4rem' }}>{rankStyle.badge}</span>
                  ) : (
                    <span style={{ fontWeight: 800, fontSize: '20px', color: 'var(--color-text-secondary)' }}>
                      #{e.rank}
                    </span>
                  )}
                </div>

                {/* Avatar */}
                <div style={{
                  width: '36px', height: '36px', borderRadius: '12px', flexShrink: 0,
                  background: isMe ? 'rgba(179,157,219,0.2)' : 'rgba(79,195,247,0.1)',
                  border: `1.5px solid ${isMe ? 'var(--color-lavender)' : 'rgba(79,195,247,0.2)'}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontWeight: 900, fontSize: '0.85rem',
                  color: isMe ? 'var(--color-lavender)' : 'var(--color-sky-blue)',
                }}>
                  {e.username.slice(0, 2).toUpperCase()}
                </div>

                {/* Name + level */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontWeight: 800, fontSize: '0.92rem', color: isMe ? 'var(--color-lavender)' : 'var(--color-text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {e.username} {isMe && <span style={{ fontSize: '0.7rem', opacity: 0.7 }}>(you)</span>}
                  </p>
                  <p style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)', marginTop: '1px', fontWeight: 600 }}>
                    Level {e.level}
                  </p>
                </div>

                {/* XP */}
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <p style={{ fontWeight: 900, fontSize: '0.95rem', color: rankStyle ? rankStyle.border : 'var(--color-text-primary)' }}>
                    {(e[xpField as keyof LeaderboardEntry] as number).toLocaleString()}
                  </p>
                  <p style={{ fontSize: '0.65rem', color: 'var(--color-text-muted)', marginTop: '1px', fontWeight: 700 }}>XP</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

const kidCard: React.CSSProperties = {
  background: 'white',
  borderRadius: '24px',
  boxShadow: '0 4px 16px rgba(79,195,247,0.1)',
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
