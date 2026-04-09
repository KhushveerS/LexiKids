import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../lib/api';
import { useGamificationStore } from '../../store/useGamificationStore';
import GlassButton from '../../components/GlassButton';

interface SwipeCard {
  _id: string;
  situation: string;
  correctSwipe: 'left' | 'right';
  explanation: string;
}

type Phase = 'loading' | 'playing' | 'result';
type SwipeDir = 'left' | 'right' | null;

const ROUND_SECONDS = 30;

export default function SwipePage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { applyXPEvent } = useGamificationStore();

  const [phase, setPhase] = useState<Phase>('loading');
  const [cards, setCards] = useState<SwipeCard[]>([]);
  const [cardIndex, setCardIndex] = useState(0);
  const [choices, setChoices] = useState<('left' | 'right')[]>([]);
  const [lastSwipe, setLastSwipe] = useState<SwipeDir>(null);
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS);
  const [result, setResult] = useState<{
    score: number; correct: number; total: number; xpEarned: number;
    results: (SwipeCard & { userChoice: string; isCorrect: boolean })[]; leveledUp: boolean;
  } | null>(null);
  const [showWrong, setShowWrong] = useState<{ card: SwipeCard; userChoice: string } | null>(null);

  const startTimeRef = useRef(Date.now());
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const submittingRef = useRef(false);

  useEffect(() => {
    api.get('/game/swipe/cards').then(({ data }) => { setCards(data); setPhase('playing'); startTimeRef.current = Date.now(); });
  }, []);

  useEffect(() => {
    if (phase !== 'playing') return;
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) { clearInterval(timerRef.current!); finishRound(choices); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current!);
  }, [phase]);

  async function finishRound(finalChoices: ('left' | 'right')[]) {
    if (submittingRef.current) return;
    submittingRef.current = true;
    clearInterval(timerRef.current!);
    const paddedChoices = [...finalChoices];
    while (paddedChoices.length < cards.length) paddedChoices.push('right');
    try {
      const totalTimeMs = Date.now() - startTimeRef.current;
      const { data } = await api.post('/game/swipe/result', { cards: cards.slice(0, paddedChoices.length), choices: paddedChoices, totalTimeMs });
      setResult(data);
      applyXPEvent({ amount: data.xpEarned, newXp: data.newXp, newLevel: data.newLevel, leveledUp: data.leveledUp });
    } catch { /* show result anyway */ }
    setPhase('result');
  }

  function handleSwipe(dir: 'left' | 'right') {
    if (phase !== 'playing' || cardIndex >= cards.length) return;
    const card = cards[cardIndex];
    const isCorrect = dir === card.correctSwipe;
    setLastSwipe(dir);
    const newChoices = [...choices, dir];
    setChoices(newChoices);
    if (!isCorrect) {
      setShowWrong({ card, userChoice: dir });
      setTimeout(() => { setShowWrong(null); setLastSwipe(null); advance(newChoices); }, 1200);
    } else {
      setTimeout(() => { setLastSwipe(null); advance(newChoices); }, 300);
    }
  }

  function advance(newChoices: ('left' | 'right')[]) {
    const next = cardIndex + 1;
    if (next >= cards.length) finishRound(newChoices);
    else setCardIndex(next);
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (phase !== 'playing') return;
      if (e.key === 'ArrowLeft')  handleSwipe('left');
      if (e.key === 'ArrowRight') handleSwipe('right');
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, cardIndex, choices]);

  if (phase === 'loading') return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1rem', background: 'var(--color-bg-main)' }}>
      <div className="dots-loader"><span /><span /><span /></div>
      <p style={{ fontWeight: 800, color: 'var(--color-text-primary)', fontSize: '1.1rem' }}>Loading cards...</p>
    </div>
  );

  if (phase === 'playing') {
    const card = cards[cardIndex];
    const timerPct = (timeLeft / ROUND_SECONDS) * 100;
    const timerColor = timeLeft <= 5 ? 'var(--color-coral)' : timeLeft <= 10 ? 'var(--color-peach)' : 'var(--color-mint-green)';

    // Card stack styles
    const getCardStyle = (offset: number): React.CSSProperties => ({
      position: 'absolute', inset: 0,
      background: 'white',
      borderRadius: '24px',
      boxShadow: '0 8px 24px rgba(79,195,247,0.12)',
      border: '1.5px solid rgba(79,195,247,0.1)',
      transform: `rotate(${offset * -2}deg) translateY(${offset * 6}px)`,
    });

    const cardBg = lastSwipe === 'right' ? 'rgba(78,205,196,0.08)' : lastSwipe === 'left' ? 'rgba(255,107,107,0.08)' : 'white';
    const cardBorder = lastSwipe === 'right' ? '2px solid var(--color-mint-green)' : lastSwipe === 'left' ? '2px solid var(--color-coral)' : '1.5px solid rgba(79,195,247,0.1)';

    return (
      <div style={{ minHeight: '100vh', padding: '1.5rem', maxWidth: '480px', margin: '0 auto', display: 'flex', flexDirection: 'column', background: 'var(--color-bg-main)' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
          <button onClick={() => navigate(`/worlds/${slug}`)} style={backBtn}>← Exit</button>
          <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--color-text-muted)', background: 'white', borderRadius: '100px', padding: '3px 12px', boxShadow: '0 2px 8px rgba(79,195,247,0.08)' }}>
            {cardIndex + 1}/{cards.length}
          </span>
          {/* Circular timer */}
          <div style={{ position: 'relative', width: '80px', height: '80px' }}>
            <svg width="80" height="80" viewBox="0 0 80 80">
              <circle cx="40" cy="40" r="34" fill="none" stroke="#EEF0FF" strokeWidth="8" />
              <circle cx="40" cy="40" r="34" fill="none"
                stroke={timerPct > 50 ? 'var(--color-mint-green)' : timerPct > 20 ? 'var(--color-sunny-yellow)' : 'var(--color-coral)'}
                strokeWidth="8"
                strokeDasharray={`${2 * Math.PI * 34}`}
                strokeDashoffset={`${2 * Math.PI * 34 * (1 - timerPct / 100)}`}
                strokeLinecap="round"
                style={{ transition: 'stroke-dashoffset 1s linear, stroke 0.5s ease', transform: 'rotate(-90deg)', transformOrigin: 'center' }}
              />
              <text x="40" y="46" textAnchor="middle" fontSize="18" fontWeight="800" fill="var(--color-text-primary)">{timeLeft}</text>
            </svg>
          </div>
        </div>

        {/* Swipe labels */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem', padding: '0 0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <span style={{ fontSize: '1.25rem' }}>👈</span>
            <span style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--color-coral)' }}>ILLEGAL / UNSAFE</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <span style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--color-mint-green)' }}>LEGAL / SAFE</span>
            <span style={{ fontSize: '1.25rem' }}>👉</span>
          </div>
        </div>

        {/* Card stack */}
        <div style={{ flex: 1, position: 'relative', marginBottom: '1.5rem', minHeight: '220px' }}>
          {/* Background stack cards */}
          {cards[cardIndex + 2] && <div style={getCardStyle(2)} />}
          {cards[cardIndex + 1] && <div style={getCardStyle(1)} />}
          {/* Active card */}
          <div style={{
            position: 'absolute', inset: 0,
            background: cardBg,
            border: cardBorder,
            borderRadius: '24px',
            padding: '2rem',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            textAlign: 'center',
            boxShadow: lastSwipe === 'right' ? '0 8px 32px rgba(78,205,196,0.2)' : lastSwipe === 'left' ? '0 8px 32px rgba(255,107,107,0.2)' : '0 8px 24px rgba(79,195,247,0.12)',
            transition: 'all 0.2s ease',
          }}>
            {lastSwipe && (
              <div style={{
                position: 'absolute', inset: 0, borderRadius: '24px',
                background: lastSwipe === 'right' ? 'rgba(78,205,196,0.15)' : 'rgba(255,107,107,0.15)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '4rem', pointerEvents: 'none',
              }}>
                {lastSwipe === 'right' ? '✅' : '❌'}
              </div>
            )}
            <p style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--color-text-primary)', lineHeight: 1.65, position: 'relative', zIndex: 1 }}>
              {card?.situation}
            </p>
          </div>
        </div>

        {/* Wrong answer popup */}
        {showWrong && (
          <div style={{ background: 'rgba(255,107,107,0.08)', border: '1.5px solid rgba(255,107,107,0.25)', borderRadius: '16px', padding: '0.85rem 1rem', marginBottom: '1rem', animation: 'slideUpFade 0.2s ease' }}>
            <p style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--color-coral)', marginBottom: '3px' }}>✗ Not quite!</p>
            <p style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>{showWrong.card.explanation}</p>
          </div>
        )}

        {/* Swipe buttons */}
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button onClick={() => handleSwipe('left')} style={{
            flex: 1, padding: '1rem',
            background: 'rgba(255,107,107,0.08)', border: '2px solid rgba(255,107,107,0.25)',
            borderRadius: '16px', cursor: 'pointer', fontFamily: 'var(--font-body)',
            color: 'var(--color-coral)', fontWeight: 800, fontSize: '0.9rem',
            transition: 'all 0.15s', boxShadow: '0 4px 12px rgba(255,107,107,0.1)',
          }}
            onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255,107,107,0.15)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255,107,107,0.08)'; e.currentTarget.style.transform = ''; }}
          >
            👈 Illegal
          </button>
          <button onClick={() => handleSwipe('right')} style={{
            flex: 1, padding: '1rem',
            background: 'rgba(78,205,196,0.08)', border: '2px solid rgba(78,205,196,0.25)',
            borderRadius: '16px', cursor: 'pointer', fontFamily: 'var(--font-body)',
            color: 'var(--color-mint-green)', fontWeight: 800, fontSize: '0.9rem',
            transition: 'all 0.15s', boxShadow: '0 4px 12px rgba(78,205,196,0.1)',
          }}
            onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(78,205,196,0.15)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(78,205,196,0.08)'; e.currentTarget.style.transform = ''; }}
          >
            Legal 👉
          </button>
        </div>
        <p style={{ textAlign: 'center', fontSize: '0.68rem', color: 'var(--color-text-muted)', marginTop: '0.75rem', fontWeight: 600 }}>
          Use arrow keys ← → or tap the buttons
        </p>
      </div>
    );
  }

  if (phase === 'result' && result) {
    const pct = Math.round((result.correct / result.total) * 100);
    const color = pct >= 80 ? 'var(--color-mint-green)' : pct >= 60 ? 'var(--color-sunny-yellow)' : 'var(--color-peach)';
    const wrongOnes = result.results.filter((r) => !r.isCorrect);

    return (
      <div style={{ minHeight: '100vh', padding: '1.5rem', maxWidth: '480px', margin: '0 auto', background: 'var(--color-bg-main)', animation: 'slideUpFade 0.25s ease' }}>
        <div style={{ ...kidCard, padding: '2rem', textAlign: 'center', marginBottom: '1.25rem', borderTop: `6px solid ${color}` }}>
          <div style={{ fontSize: '3rem', marginBottom: '0.5rem', animation: 'bounceIn 0.4s ease', display: 'inline-block' }}>
            {pct === 100 ? '🏆' : pct >= 80 ? '🌟' : pct >= 60 ? '👍' : '💪'}
          </div>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 900, color }}>{result.score}</h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.82rem', marginTop: '4px', fontWeight: 600 }}>
            {result.correct}/{result.total} correct · {pct}% accuracy
          </p>
        </div>

        <div style={{ ...kidCard, padding: '1rem 1.25rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontWeight: 700, color: 'var(--color-text-primary)' }}>XP Earned</span>
          <span style={{ fontWeight: 900, fontSize: '1.2rem', color: 'var(--color-sunny-yellow)' }}>+{result.xpEarned} XP</span>
        </div>

        {result.leveledUp && (
          <div style={{ ...kidCard, padding: '0.85rem', marginBottom: '1rem', borderTop: '4px solid var(--color-sunny-yellow)', textAlign: 'center', animation: 'bounceIn 0.4s ease' }}>
            <p style={{ fontWeight: 900, color: 'var(--color-sunny-yellow)' }}>🎉 Level Up!</p>
          </div>
        )}

        {wrongOnes.length > 0 && (
          <div style={{ marginBottom: '1.25rem' }}>
            <p style={{ fontSize: '13px', fontWeight: 800, color: 'var(--color-peach)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.6rem' }}>
              📚 Review — what you missed
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {wrongOnes.map((r, i) => (
                <div key={i} style={{ ...kidCard, padding: '0.9rem 1rem', borderLeft: '4px solid var(--color-peach)' }}>
                  <p style={{ fontSize: '0.82rem', color: 'var(--color-text-primary)', fontWeight: 700, marginBottom: '4px' }}>{r.situation}</p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--color-peach)', fontWeight: 700 }}>
                    Correct: {r.correctSwipe === 'right' ? '✅ Legal/Safe' : '❌ Illegal/Unsafe'}
                  </p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: '3px', lineHeight: 1.4, fontWeight: 600 }}>{r.explanation}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <GlassButton variant="ghost" onClick={() => navigate(`/worlds/${slug}`)} style={{ flex: 1, padding: '0.8rem' }}>← World</GlassButton>
          <GlassButton variant="primary" onClick={() => { setPhase('loading'); setCardIndex(0); setChoices([]); setTimeLeft(ROUND_SECONDS); submittingRef.current = false; api.get('/game/swipe/cards').then(({ data }) => { setCards(data); setPhase('playing'); startTimeRef.current = Date.now(); }); }} style={{ flex: 1, padding: '0.8rem' }}>
            Play Again 🔄
          </GlassButton>
        </div>
      </div>
    );
  }

  return null;
}

const kidCard: React.CSSProperties = { background: 'white', borderRadius: '24px', boxShadow: '0 8px 24px rgba(79,195,247,0.12)', border: '1.5px solid rgba(79,195,247,0.1)' };
const backBtn: React.CSSProperties = { background: 'white', border: '1.5px solid rgba(79,195,247,0.2)', borderRadius: '12px', color: 'var(--color-text-secondary)', padding: '0.4rem 0.8rem', cursor: 'pointer', fontSize: '0.85rem', fontFamily: 'var(--font-body)', fontWeight: 700, boxShadow: '0 2px 8px rgba(79,195,247,0.08)' };
