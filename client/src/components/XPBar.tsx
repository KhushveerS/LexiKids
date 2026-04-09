import { useEffect, useRef } from 'react';
import { useGamificationStore } from '../store/useGamificationStore';
import { useAuthStore } from '../store/useAuthStore';

function xpForLevel(level: number) { return level * level * 100; }

export default function XPBar() {
  const { xp, level, streakCount, xpFlash, clearXPFlash } = useGamificationStore();
  const user = useAuthStore((s) => s.user);
  const flashRef = useRef<HTMLSpanElement>(null);

  const currentLevel = level || user?.level || 1;
  const currentXP    = xp   || user?.xp    || 0;
  const streak       = streakCount || user?.streakCount || 0;
  const needed       = xpForLevel(currentLevel + 1);
  const progress     = Math.min((currentXP / needed) * 100, 100);

  useEffect(() => {
    if (!xpFlash) return;
    flashRef.current?.animate(
      [{ opacity: 1, transform: 'scale(1.4)' }, { opacity: 0, transform: 'scale(1)' }],
      { duration: 900, easing: 'ease-out' }
    );
    const t = setTimeout(clearXPFlash, 900);
    return () => clearTimeout(t);
  }, [xpFlash]);

  return (
    <div style={{
      background: 'var(--color-bg-card)',
      borderBottom: '1.5px solid rgba(79,195,247,0.12)',
      borderRadius: '0 0 24px 24px',
      padding: '0.6rem 1.25rem',
      display: 'flex', alignItems: 'center', gap: '0.85rem',
      position: 'sticky', top: 0, zIndex: 100,
      boxShadow: '0 8px 24px rgba(79,195,247,0.12)',
    }}>
      {/* Level badge */}
      <div style={{
        background: 'var(--color-sunny-yellow)',
        borderRadius: '999px',
        padding: '3px 12px',
        fontWeight: 800, fontSize: '0.75rem',
        color: '#2D2D5B',
        whiteSpace: 'nowrap',
        boxShadow: '0 2px 8px rgba(255,214,10,0.3)',
        animation: 'pulse 2s ease infinite',
      }}>
        LVL {currentLevel}
      </div>

      {/* XP bar */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '3px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--color-text-secondary)' }}>XP</span>
          <span ref={flashRef} style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--color-text-secondary)' }}>
            {currentXP} / {needed}
            {xpFlash && <span style={{ color: 'var(--color-mint-green)', marginLeft: '5px' }}>+{xpFlash.amount}</span>}
          </span>
        </div>
        <div style={{
          height: '14px',
          background: 'rgba(79,195,247,0.1)',
          borderRadius: '100px',
          overflow: 'hidden',
          border: '1.5px solid rgba(79,195,247,0.15)',
        }}>
          <div style={{
            height: '100%',
            width: `${progress}%`,
            background: 'linear-gradient(90deg, var(--color-candy-pink), var(--color-sky-blue), var(--color-mint-green))',
            backgroundSize: '200% auto',
            borderRadius: '100px',
            boxShadow: '0 2px 8px rgba(79,195,247,0.3)',
            transition: 'width 0.7s cubic-bezier(0.34,1.56,0.64,1)',
            animation: 'shimmer 3s linear infinite',
          }} />
        </div>
      </div>

      {/* Streak */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', whiteSpace: 'nowrap' }}>
        <span style={{
          fontSize: '1rem',
          display: 'inline-block',
          animation: streak > 0 ? 'wiggle 1s ease infinite' : 'none',
        }}>🔥</span>
        <span style={{ fontWeight: 800, fontSize: '0.85rem', color: 'var(--color-peach)' }}>
          {streak}
        </span>
      </div>
    </div>
  );
}
