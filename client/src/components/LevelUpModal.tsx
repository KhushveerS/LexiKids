import { useEffect, useState } from 'react';
import { useGamificationStore } from '../store/useGamificationStore';
import CertificateButton from './CertificateButton';

export default function LevelUpModal() {
  const { xpFlash } = useGamificationStore();
  const [showModal, setShowModal] = useState(false);
  const [level, setLevel] = useState(1);

  useEffect(() => {
    if (xpFlash?.leveledUp) {
      setLevel(xpFlash.newLevel);
      setShowModal(true);
    }
  }, [xpFlash]);

  if (!showModal) return null;

  return (
    <>
      <div
        onClick={() => setShowModal(false)}
        style={{ position: 'fixed', inset: 0, background: 'rgba(45,45,91,0.5)', zIndex: 9990, backdropFilter: 'blur(6px)' }}
      />
      <div style={{
        position: 'fixed', top: '50%', left: '50%',
        transform: 'translate(-50%, -50%)',
        zIndex: 9991,
        background: 'white',
        borderRadius: '24px',
        padding: '2.5rem 2rem',
        maxWidth: '360px', width: '90%',
        textAlign: 'center',
        boxShadow: '0 24px 64px rgba(255,107,157,0.25), 0 0 0 4px rgba(255,214,10,0.2)',
        animation: 'bounceIn 0.4s ease',
        border: '3px solid var(--color-sunny-yellow)',
      }}>
        <div style={{ fontSize: '3.5rem', marginBottom: '0.5rem', animation: 'starSpin 0.8s ease' }}>🌟</div>
        <h2 style={{
          fontSize: '1.75rem', fontWeight: 900,
          background: 'linear-gradient(135deg, var(--color-candy-pink), var(--color-lavender))',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          marginBottom: '0.35rem',
        }}>
          Level Up!
        </h2>
        <p style={{ fontSize: '2.5rem', fontWeight: 900, color: 'var(--color-text-primary)', marginBottom: '0.25rem' }}>
          Level {level}
        </p>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.88rem', marginBottom: '1.5rem' }}>
          You're on fire! Keep going 🔥
        </p>

        <CertificateButton
          achievementType="level"
          achievementId={String(level)}
          achievementLabel={`Level ${level}`}
        />

        <button
          onClick={() => setShowModal(false)}
          style={{
            marginTop: '0.85rem', background: 'none', border: 'none',
            color: 'var(--color-text-muted)', cursor: 'pointer',
            fontSize: '0.85rem', fontFamily: 'var(--font-body)', width: '100%',
          }}
        >
          Continue →
        </button>
      </div>
    </>
  );
}
