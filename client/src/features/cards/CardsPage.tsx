import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../lib/api';
import { useGamificationStore } from '../../store/useGamificationStore';
import GlassButton from '../../components/GlassButton';

interface MicroCard {
  _id: string; topic: string; fact: string; example: string; tip: string; legalAct: string; difficulty: string;
}
type Phase = 'decks' | 'reading' | 'done';

const TOPIC_STYLES: Record<string, { color: string; emoji: string }> = {
  Cybersafety: { color: 'var(--color-sky-blue)',    emoji: '🌐' },
  Bullying:    { color: 'var(--color-candy-pink)',  emoji: '🛡️' },
  Privacy:     { color: 'var(--color-lavender)',    emoji: '🔒' },
  Property:    { color: 'var(--color-peach)',       emoji: '🏠' },
  Rights:      { color: 'var(--color-mint-green)',  emoji: '⚖️' },
  Safety:      { color: 'var(--color-sunny-yellow)', emoji: '🦺' },
};

function topicStyle(topic: string) {
  return TOPIC_STYLES[topic] ?? { color: 'var(--color-text-muted)', emoji: '📋' };
}

export default function CardsPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { applyXPEvent } = useGamificationStore();

  const [phase, setPhase] = useState<Phase>('decks');
  const [topics, setTopics] = useState<string[]>([]);
  const [selectedTopic, setSelectedTopic] = useState('');
  const [cards, setCards] = useState<MicroCard[]>([]);
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => { api.get('/cards/topics').then(({ data }) => setTopics(data)); }, []);

  async function openDeck(topic: string) {
    setLoading(true); setSelectedTopic(topic);
    try {
      const { data } = await api.get(`/cards/deck/${encodeURIComponent(topic)}`);
      setCards(data); setCardIndex(0); setFlipped(false); setPhase('reading');
    } finally { setLoading(false); }
  }

  async function handleNext() {
    setFlipped(false);
    if (cardIndex < cards.length - 1) {
      setTimeout(() => setCardIndex((i) => i + 1), 150);
    } else {
      try {
        const { data } = await api.post('/cards/deck/complete', { topic: selectedTopic });
        applyXPEvent({ amount: 40, newXp: data.newXp, newLevel: data.newLevel, leveledUp: data.leveledUp });
      } catch { /* silent */ }
      setPhase('done');
    }
  }

  if (phase === 'decks') return (
    <div style={pageStyle}>
      <button onClick={() => navigate(`/worlds/${slug}`)} style={backBtn}>← Back</button>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={pageTitle}>🃏 Micro-Learning Cards</h1>
        <p style={pageSub}>Pick a topic deck to start learning</p>
      </div>
      {loading && <div style={{ textAlign: 'center', padding: '1rem' }}><div className="dots-loader"><span /><span /><span /></div></div>}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: '0.85rem' }}>
        {topics.map((topic, idx) => {
          const ts = topicStyle(topic);
          return (
            <button key={topic} onClick={() => openDeck(topic)} style={{
              background: 'white',
              border: `1.5px solid rgba(79,195,247,0.12)`,
              borderRadius: '24px', padding: '1.25rem', cursor: 'pointer',
              textAlign: 'left', fontFamily: 'var(--font-body)',
              transition: 'transform 0.15s, box-shadow 0.15s',
              boxShadow: '0 4px 16px rgba(79,195,247,0.08)',
            }}
              onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-6px)'; e.currentTarget.style.boxShadow = '0 12px 32px rgba(79,195,247,0.18)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 4px 16px rgba(79,195,247,0.08)'; }}
              onMouseDown={(e) => { e.currentTarget.style.transform = 'scale(0.97)'; }}
              onMouseUp={(e) => { e.currentTarget.style.transform = 'translateY(-6px)'; }}
            >
              <span style={{ fontSize: '2rem', display: 'block', marginBottom: '0.5rem', animation: `floatUp 3s ease ${idx * 0.3}s infinite` }}>{ts.emoji}</span>
              <p style={{ fontWeight: 800, fontSize: '0.95rem', color: ts.color }}>{topic}</p>
              <p style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)', marginTop: '3px', fontWeight: 600 }}>Tap to explore</p>
            </button>
          );
        })}
      </div>
    </div>
  );

  if (phase === 'reading' && cards.length > 0) {
    const card = cards[cardIndex];
    const ts = topicStyle(card.topic);
    const progress = ((cardIndex + 1) / cards.length) * 100;

    return (
      <div style={pageStyle}>
        <button onClick={() => setPhase('decks')} style={backBtn}>← Decks</button>

        <div style={{ marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', fontWeight: 700 }}>{card.topic}</span>
            <span style={{ fontSize: '0.75rem', fontWeight: 800, color: ts.color, background: `${ts.color}12`, borderRadius: '100px', padding: '1px 8px' }}>
              {cardIndex + 1} / {cards.length}
            </span>
          </div>
          <div style={{ height: '6px', background: 'rgba(79,195,247,0.1)', borderRadius: '100px', overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${progress}%`, background: ts.color, borderRadius: '100px', transition: 'width 0.4s ease', boxShadow: `0 0 8px ${ts.color}50` }} />
          </div>
        </div>

        {/* Flip card — CSS 3D */}
        <div onClick={() => setFlipped((f) => !f)} style={{ cursor: 'pointer', marginBottom: '1.25rem', minHeight: '280px', perspective: '1000px' }}>
          <div style={{
            position: 'relative', width: '100%', minHeight: '280px',
            transformStyle: 'preserve-3d',
            transition: 'transform 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
            transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
          }}>
            {/* Front — gradient, white text */}
            <div style={{
              position: 'absolute', inset: 0,
              backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden',
              background: 'linear-gradient(135deg, var(--color-sky-blue), var(--color-lavender))',
              borderRadius: '24px', padding: '2rem',
              display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
              boxShadow: '0 8px 24px rgba(79,195,247,0.2)',
              minHeight: '280px',
            }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                  <span style={{ fontSize: '1.5rem' }}>{ts.emoji}</span>
                  <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'rgba(255,255,255,0.85)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                    Did You Know?
                  </span>
                </div>
                <p style={{ fontSize: '1.05rem', fontWeight: 800, color: 'white', lineHeight: 1.6 }}>{card.fact}</p>
              </div>
              {card.legalAct && (
                <span style={{ background: 'rgba(255,255,255,0.2)', borderRadius: '100px', padding: '3px 12px', fontSize: '0.7rem', fontWeight: 700, color: 'white', alignSelf: 'flex-start', marginTop: '1rem' }}>
                  📜 {card.legalAct}
                </span>
              )}
              <p style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.7)', textAlign: 'center', marginTop: '1rem', fontWeight: 600 }}>Tap to flip →</p>
            </div>

            {/* Back — white, colored sections */}
            <div style={{
              position: 'absolute', inset: 0,
              backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)',
              background: 'white', borderRadius: '24px', padding: '2rem',
              display: 'flex', flexDirection: 'column', gap: '1.1rem',
              boxShadow: '0 8px 24px rgba(79,195,247,0.12)',
              border: '1.5px solid rgba(79,195,247,0.1)',
              minHeight: '280px',
            }}>
              <div>
                <p style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--color-sky-blue)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '0.5rem' }}>
                  📌 Real Example
                </p>
                <p style={{ fontSize: '0.92rem', color: 'var(--color-text-secondary)', lineHeight: 1.6, fontStyle: 'italic' }}>{card.example}</p>
              </div>
              <div style={{ background: 'rgba(78,205,196,0.06)', border: '1px solid rgba(78,205,196,0.15)', borderRadius: '14px', padding: '0.85rem' }}>
                <p style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--color-mint-green)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '0.4rem' }}>
                  💡 Tip
                </p>
                <p style={{ fontSize: '0.88rem', color: 'var(--color-text-primary)', lineHeight: 1.55, fontWeight: 700 }}>{card.tip}</p>
              </div>
              <p style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)', textAlign: 'center', fontWeight: 600 }}>← Tap to flip back</p>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          {cardIndex > 0 && (
            <GlassButton variant="ghost" onClick={() => { setFlipped(false); setCardIndex((i) => i - 1); }} style={{ flex: 1, padding: '0.8rem' }}>← Prev</GlassButton>
          )}
          <GlassButton variant={cardIndex === cards.length - 1 ? 'green' : 'primary'} onClick={handleNext} style={{ flex: 1, padding: '0.8rem' }}>
            {cardIndex === cards.length - 1 ? 'Complete Deck 🎉' : 'Next →'}
          </GlassButton>
        </div>
      </div>
    );
  }

  if (phase === 'done') return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem', background: 'var(--color-bg-main)' }}>
      <div style={{ ...kidCard, padding: '2.5rem', textAlign: 'center', maxWidth: '380px', width: '100%', borderTop: '6px solid var(--color-mint-green)', animation: 'bounceIn 0.4s ease' }}>
        <div style={{ fontSize: '3.5rem', marginBottom: '0.75rem' }}>🎉</div>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--color-mint-green)' }}>Deck Complete!</h1>
        <p style={{ color: 'var(--color-text-muted)', margin: '0.5rem 0 0.25rem', fontSize: '0.9rem', fontWeight: 600 }}>{selectedTopic}</p>
        <div style={{ ...kidCard, padding: '0.85rem', margin: '1.25rem 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontWeight: 700, color: 'var(--color-text-primary)' }}>XP Earned</span>
          <span style={{ fontWeight: 900, fontSize: '1.2rem', color: 'var(--color-sunny-yellow)' }}>+40 XP</span>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <GlassButton variant="ghost" onClick={() => navigate(`/worlds/${slug}`)} style={{ flex: 1, padding: '0.75rem' }}>← World</GlassButton>
          <GlassButton variant="green" onClick={() => setPhase('decks')} style={{ flex: 1, padding: '0.75rem' }}>More Decks</GlassButton>
        </div>
      </div>
    </div>
  );

  return null;
}

const pageStyle: React.CSSProperties = { minHeight: '100vh', padding: '1.5rem', maxWidth: '560px', margin: '0 auto', background: 'var(--color-bg-main)', animation: 'slideUpFade 0.25s ease' };
const kidCard: React.CSSProperties = { background: 'white', borderRadius: '24px', boxShadow: '0 8px 24px rgba(79,195,247,0.12)', border: '1.5px solid rgba(79,195,247,0.1)' };
const backBtn: React.CSSProperties = { background: 'white', border: '1.5px solid rgba(79,195,247,0.2)', borderRadius: '12px', color: 'var(--color-text-secondary)', padding: '0.4rem 0.8rem', cursor: 'pointer', fontSize: '0.85rem', marginBottom: '1.25rem', display: 'block', fontFamily: 'var(--font-body)', fontWeight: 700, boxShadow: '0 2px 8px rgba(79,195,247,0.08)' };
const pageTitle: React.CSSProperties = { fontSize: '22px', fontWeight: 800, color: 'var(--color-text-primary)' };
const pageSub: React.CSSProperties = { color: 'var(--color-text-secondary)', fontSize: '0.88rem', marginTop: '4px', fontWeight: 600 };
