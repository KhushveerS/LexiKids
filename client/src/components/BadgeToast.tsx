import { useEffect, useState } from 'react';
import { useGamificationStore } from '../store/useGamificationStore';

export default function BadgeToast() {
  const { badgeToast, clearBadgeToast } = useGamificationStore();
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    if (!badgeToast) { setExiting(false); return; }
    const exitTimer = setTimeout(() => setExiting(true), 2700);
    const clearTimer = setTimeout(clearBadgeToast, 3200);
    return () => { clearTimeout(exitTimer); clearTimeout(clearTimer); };
  }, [badgeToast]);

  if (!badgeToast) return null;

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 9999,
      background: 'linear-gradient(135deg, var(--color-sunny-yellow), var(--color-peach))',
      padding: '0.85rem 1.25rem',
      display: 'flex', alignItems: 'center', gap: '1rem',
      boxShadow: '0 4px 24px rgba(255,214,10,0.3)',
      animation: exiting ? 'badgeSlideUp 0.4s ease forwards' : 'badgeSlideDown 0.4s cubic-bezier(0.34,1.56,0.64,1)',
    }}>
      {/* Confetti dots */}
      {[0,1,2,3,4,5].map((i) => (
        <span key={i} style={{
          position: 'absolute',
          width: '8px', height: '8px',
          borderRadius: '50%',
          background: ['var(--color-candy-pink)','var(--color-sky-blue)','var(--color-mint-green)','var(--color-lavender)','var(--color-coral)','var(--color-lime)'][i],
          left: `${15 + i * 14}%`,
          top: '50%',
          '--tx': `${(i % 2 === 0 ? 1 : -1) * (20 + i * 8)}px`,
          '--ty': `${-20 - i * 5}px`,
          animation: 'confettiOut 0.8s ease forwards',
          animationDelay: `${i * 0.05}s`,
        } as React.CSSProperties} />
      ))}

      {/* Badge icon */}
      <span style={{
        fontSize: '2.75rem',
        flexShrink: 0,
        animation: 'starSpin 0.8s ease',
        display: 'inline-block',
      }}>
        {badgeToast.iconUrl}
      </span>

      <div style={{ flex: 1 }}>
        <p style={{ fontWeight: 800, color: '#2D2D5B', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '2px' }}>
          🎉 Badge Unlocked!
        </p>
        <p style={{ fontWeight: 800, color: '#2D2D5B', fontSize: '1rem' }}>{badgeToast.name}</p>
        <p style={{ color: 'rgba(45,45,91,0.7)', fontSize: '0.78rem', marginTop: '2px' }}>{badgeToast.description}</p>
      </div>
    </div>
  );
}
