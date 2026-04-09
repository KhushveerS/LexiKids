import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGamificationStore } from '../store/useGamificationStore';
import api from '../lib/api';

export default function Badges() {
  const navigate = useNavigate();
  const { badges, setBadges } = useGamificationStore();

  useEffect(() => {
    api.get('/gamification/badges').then(({ data }) => setBadges(data));
  }, []);

  const earned = badges.filter((b) => b.earned);
  const locked = badges.filter((b) => !b.earned);

  return (
    <div style={{ minHeight: '100vh', padding: '1.5rem', maxWidth: '640px', margin: '0 auto', background: 'var(--color-bg-main)', animation: 'slideUpFade 0.25s ease' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
        <button onClick={() => navigate('/home')} style={backBtnStyle}>← Back</button>
        <h1 style={{ fontSize: '22px', fontWeight: 800, color: 'var(--color-text-primary)' }}>
          🏅 My Badges
        </h1>
      </div>

      {earned.length === 0 && locked.length === 0 && (
        <div style={{ ...kidCard, padding: '2.5rem', textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', marginBottom: '0.75rem' }}>🏅</div>
          <p style={{ fontWeight: 800, color: 'var(--color-text-primary)', fontSize: '1rem' }}>No badges yet!</p>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.88rem', marginTop: '0.35rem' }}>
            Complete activities to earn your first badge.
          </p>
        </div>
      )}

      {earned.length > 0 && (
        <>
          <p style={{ fontWeight: 700, color: 'var(--color-mint-green)', marginBottom: '0.85rem', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.03em', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--color-mint-green)', display: 'inline-block' }} />
            Earned ({earned.length})
          </p>
          <div style={gridStyle}>
            {earned.map((b) => <BadgeCard key={b.id} badge={b} />)}
          </div>
        </>
      )}

      {locked.length > 0 && (
        <>
          <p style={{ fontWeight: 700, color: 'var(--color-text-muted)', margin: '1.5rem 0 0.85rem', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.03em', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--color-text-muted)', display: 'inline-block' }} />
            Locked ({locked.length})
          </p>
          <div style={gridStyle}>
            {locked.map((b) => <BadgeCard key={b.id} badge={b} locked />)}
          </div>
        </>
      )}
    </div>
  );
}

function BadgeCard({ badge, locked }: { badge: { name: string; description: string; iconUrl: string }; locked?: boolean }) {
  return (
    <div style={{
      background: locked ? 'rgba(240,244,255,0.6)' : 'white',
      borderRadius: '24px',
      padding: '1.25rem',
      textAlign: 'center',
      opacity: locked ? 0.6 : 1,
      filter: locked ? 'grayscale(80%)' : 'none',
      boxShadow: locked ? 'none' : '0 8px 24px rgba(79,195,247,0.12)',
      border: locked ? '1.5px solid rgba(160,160,192,0.15)' : '1.5px solid rgba(79,195,247,0.1)',
      transition: 'transform 0.2s, box-shadow 0.2s',
      position: 'relative',
    }}
      onMouseEnter={(e) => {
        if (locked) return;
        e.currentTarget.style.transform = 'translateY(-2px)';
        e.currentTarget.style.boxShadow = '0 0 0 3px var(--color-candy-pink), 0 12px 32px rgba(79,195,247,0.18)';
      }}
      onMouseLeave={(e) => {
        if (locked) return;
        e.currentTarget.style.transform = '';
        e.currentTarget.style.boxShadow = '0 8px 24px rgba(79,195,247,0.12)';
      }}
    >
      {locked && (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '24px', background: 'rgba(240,244,255,0.4)' }}>
          <span style={{ fontSize: '1.5rem' }}>🔒</span>
        </div>
      )}
      <div style={{ fontSize: '2.25rem', marginBottom: '0.5rem' }}>{badge.iconUrl}</div>
      <p style={{ fontWeight: 800, fontSize: '0.85rem', color: locked ? 'var(--color-text-muted)' : 'var(--color-text-primary)' }}>{badge.name}</p>
      <p style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)', marginTop: '0.25rem', lineHeight: 1.4, fontWeight: 600 }}>{badge.description}</p>
    </div>
  );
}

const gridStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
  gap: '0.85rem',
};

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
  fontFamily: 'var(--font-body)',
  fontWeight: 700,
  boxShadow: '0 2px 8px rgba(79,195,247,0.08)',
};
