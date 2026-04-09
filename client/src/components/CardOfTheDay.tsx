import { useEffect, useState } from 'react';
import api from '../lib/api';

interface DailyCard {
  topic: string;
  fact: string;
  example: string;
  tip: string;
  legalAct: string;
}

const TOPIC_COLORS: Record<string, string> = {
  Cybersafety: 'var(--color-sky-blue)',
  Bullying: 'var(--color-candy-pink)',
  Privacy: 'var(--color-lavender)',
  Property: 'var(--color-peach)',
  Rights: 'var(--color-mint-green)',
  Safety: 'var(--color-sunny-yellow)',
};

export default function CardOfTheDay() {
  const [card, setCard] = useState<DailyCard | null>(null);
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    api.get('/cards/daily').then(({ data }) => setCard(data)).catch(() => {});
  }, []);

  if (!card) return null;

  const color = TOPIC_COLORS[card.topic] ?? 'var(--color-sky-blue)';

  return (
    <div style={{ marginBottom: '1.25rem' }}>
      {/* Section heading with colored dot */}
      <p style={{
        fontSize: '13px', fontWeight: 700, color: 'var(--color-text-secondary)',
        textTransform: 'uppercase', letterSpacing: '0.03em', marginBottom: '0.6rem',
        display: 'flex', alignItems: 'center', gap: '6px',
      }}>
        <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--color-sunny-yellow)', display: 'inline-block' }} />
        🃏 Card of the Day
      </p>
      <div
        onClick={() => setFlipped((f) => !f)}
        style={{
          background: 'var(--color-bg-card-alt)',
          borderLeft: `4px solid var(--color-sunny-yellow)`,
          borderRadius: '24px',
          padding: '1.25rem',
          cursor: 'pointer',
          boxShadow: '0 8px 24px rgba(79,195,247,0.12)',
          transition: 'box-shadow 0.2s, transform 0.2s',
          minHeight: '110px',
          border: '1.5px solid rgba(79,195,247,0.1)',
          borderLeftWidth: '4px',
          borderLeftColor: 'var(--color-sunny-yellow)',
        }}
        onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 12px 32px rgba(79,195,247,0.18)'; }}
        onMouseLeave={(e) => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 8px 24px rgba(79,195,247,0.12)'; }}
      >
        {!flipped ? (
          <div style={{ animation: 'fadeIn 0.2s ease' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
              <span style={{ fontSize: '13px', fontWeight: 700, color, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                {card.topic}
              </span>
              {card.legalAct && (
                <span style={{ fontSize: '0.65rem', color: 'var(--color-text-muted)', background: 'rgba(79,195,247,0.1)', borderRadius: '100px', padding: '1px 8px', fontWeight: 700 }}>
                  {card.legalAct}
                </span>
              )}
            </div>
            <p style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--color-text-primary)', lineHeight: 1.55 }}>
              {card.fact}
            </p>
            <p style={{ fontSize: '0.68rem', color: 'var(--color-text-muted)', marginTop: '0.5rem', fontWeight: 700 }}>Tap to see example & tip →</p>
          </div>
        ) : (
          <div style={{ animation: 'fadeIn 0.2s ease' }}>
            <p style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-sky-blue)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.4rem' }}>
              📌 Example
            </p>
            <p style={{ fontSize: '0.85rem', color: 'var(--color-text-primary)', lineHeight: 1.5, fontStyle: 'italic', marginBottom: '0.75rem', opacity: 0.9 }}>
              {card.example}
            </p>
            <p style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-mint-green)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.3rem' }}>
              💡 Tip
            </p>
            <p style={{ fontSize: '0.82rem', color: 'var(--color-text-primary)', lineHeight: 1.5, fontWeight: 600 }}>
              {card.tip}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
