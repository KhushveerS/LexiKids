import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../lib/api';
import { useGamificationStore } from '../../store/useGamificationStore';
import GlassButton from '../../components/GlassButton';

interface MythCard {
  myth: string; verdict: 'true' | 'busted'; explanation: string; legalConcept: string;
}
type Phase = 'loading' | 'playing' | 'result';
const CARD_SECONDS = 6;

export default function MythBusterPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { applyXPEvent } = useGamificationStore();

  const [phase, setPhase] = useState<Phase>('loading');
  const [cards, setCards] = useState<MythCard[]>([]);
  const [cardIndex, setCardIndex] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [timeLeft, setTimeLeft] = useState(CARD_SECONDS);
  const [flipped, setFlipped] = useState(false);
  const [userAnswer, setUserAnswer] = useState<string | null>(null);
  const [result, setResult] = useState<{ correct: number; total: number; isPerfect: boolean; xpEarned: number; leveledUp: boolean } | null>(null);
  const [copied, setCopied] = useState(false);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const advanceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    api.post('/game/mythbuster/generate', { worldId: slug })
      .then(({ data }) => { setCards(data.cards); setPhase('playing'); })
      .catch(() => navigate(`/worlds/${slug}`));
  }, []);

  useEffect(() => {
    if (phase !== 'playing' || flipped) return;
    setTimeLeft(CARD_SECONDS);
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) { clearInterval(timerRef.current!); handleAnswer('timeout'); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current!);
  }, [cardIndex, phase, flipped]);

  function handleAnswer(answer: string) {
    if (flipped) return;
    clearInterval(timerRef.current!);
    setUserAnswer(answer);
    setFlipped(true);
    const newAnswers = [...answers, answer];
    setAnswers(newAnswers);
    advanceRef.current = setTimeout(() => {
      setFlipped(false); setUserAnswer(null);
      if (cardIndex >= cards.length - 1) submitResult(newAnswers);
      else setCardIndex((i) => i + 1);
    }, 2000);
  }

  async function submitResult(finalAnswers: string[]) {
    setPhase('loading');
    try {
      const { data } = await api.post('/game/mythbuster/result', { worldId: slug, cards, answers: finalAnswers });
      setResult(data);
      applyXPEvent({ amount: data.xpEarned, newXp: data.newXp, newLevel: data.newLevel, leveledUp: data.leveledUp });
    } catch { /* show result anyway */ }
    setPhase('result');
  }

  function handleShare(correct: number) {
    const text = `I busted ${correct}/10 legal myths on LexKids! 🔮⚖️ Can you beat me? lexkids.app`;
    navigator.clipboard.writeText(text).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); });
  }

  if (phase === 'loading') return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1rem', background: 'var(--color-bg-main)' }}>
      <div className="dots-loader"><span /><span /><span /></div>
      <p style={{ fontWeight: 800, color: 'var(--color-text-primary)', fontSize: '1.1rem' }}>Summoning the myths...</p>
      <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', fontWeight: 600 }}>Lexi is digging up the biggest legal myths</p>
    </div>
  );

  if (phase === 'result' && result) {
    const pct = Math.round((result.correct / result.total) * 100);
    const color = result.isPerfect ? 'var(--color-sunny-yellow)' : pct >= 70 ? 'var(--color-mint-green)' : pct >= 50 ? 'var(--color-sky-blue)' : 'var(--color-peach)';
    return (
      <div style={{ minHeight: '100vh', padding: '1.5rem', maxWidth: '480px', margin: '0 auto', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '1rem', background: 'var(--color-bg-main)', animation: 'slideUpFade 0.25s ease' }}>
        <div style={{ ...kidCard, padding: '2.5rem', textAlign: 'center', borderTop: `6px solid ${color}` }}>
          <div style={{ fontSize: '3.5rem', marginBottom: '0.5rem', animation: 'bounceIn 0.4s ease', display: 'inline-block' }}>
            {result.isPerfect ? '🏆' : pct >= 70 ? '🔮' : pct >= 50 ? '🧐' : '💪'}
          </div>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 900, color }}>{result.correct}/{result.total}</h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', marginTop: '4px', fontWeight: 600 }}>myths correctly identified</p>
          {result.isPerfect && (
            <div style={{ marginTop: '0.85rem', background: 'rgba(255,214,10,0.1)', border: '1.5px solid rgba(255,214,10,0.3)', borderRadius: '16px', padding: '0.6rem 1rem', display: 'inline-block' }}>
              <p style={{ fontWeight: 800, color: 'var(--color-sunny-yellow)', fontSize: '0.85rem' }}>🔮 Myth Slayer badge unlocked!</p>
            </div>
          )}
        </div>

        <div style={{ ...kidCard, padding: '1rem 1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontWeight: 700, color: 'var(--color-text-primary)' }}>XP Earned</span>
          <span style={{ fontWeight: 900, fontSize: '1.2rem', color: 'var(--color-sunny-yellow)' }}>+{result.xpEarned} XP</span>
        </div>

        {result.leveledUp && (
          <div style={{ ...kidCard, padding: '0.85rem', borderTop: '4px solid var(--color-sunny-yellow)', textAlign: 'center', animation: 'bounceIn 0.4s ease' }}>
            <p style={{ fontWeight: 900, color: 'var(--color-sunny-yellow)' }}>🎉 Level Up!</p>
          </div>
        )}

        <button onClick={() => handleShare(result.correct)} style={{ ...kidCard, width: '100%', padding: '0.9rem', cursor: 'pointer', fontFamily: 'var(--font-body)', fontWeight: 800, fontSize: '0.9rem', color: copied ? 'var(--color-mint-green)' : 'var(--color-lavender)', borderTop: `4px solid ${copied ? 'var(--color-mint-green)' : 'var(--color-lavender)'}`, transition: 'all 0.2s', textAlign: 'center' }}>
          {copied ? '✅ Copied to clipboard!' : '📤 Share your score'}
        </button>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <GlassButton variant="ghost" onClick={() => navigate(`/worlds/${slug}`)} style={{ flex: 1, padding: '0.8rem' }}>← World</GlassButton>
          <GlassButton variant="primary" onClick={() => { setPhase('loading'); setCardIndex(0); setAnswers([]); setFlipped(false); setUserAnswer(null); setResult(null); api.post('/game/mythbuster/generate', { worldId: slug }).then(({ data }) => { setCards(data.cards); setPhase('playing'); }); }} style={{ flex: 1, padding: '0.8rem' }}>
            Play Again 🔮
          </GlassButton>
        </div>
      </div>
    );
  }

  if (phase === 'playing' && cards.length > 0) {
    const card = cards[cardIndex];
    const timerPct = (timeLeft / CARD_SECONDS) * 100;
    const timerColor = timeLeft <= 2 ? 'var(--color-coral)' : timeLeft <= 3 ? 'var(--color-peach)' : 'var(--color-lavender)';
    const isCorrect = userAnswer === card.verdict;
    const isTimeout = userAnswer === 'timeout';

    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--color-bg-main)', overflow: 'hidden' }}>
        {/* Timer bar */}
        <div style={{ height: '6px', background: 'rgba(79,195,247,0.1)', flexShrink: 0 }}>
          <div style={{ height: '100%', width: `${timerPct}%`, background: timerColor, transition: 'width 1s linear, background 0.3s', boxShadow: `0 0 8px ${timerColor}` }} />
        </div>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.85rem 1.25rem', flexShrink: 0 }}>
          <button onClick={() => navigate(`/worlds/${slug}`)} style={backBtn}>← Exit</button>
          <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--color-text-muted)', background: 'white', borderRadius: '100px', padding: '3px 12px', boxShadow: '0 2px 8px rgba(79,195,247,0.08)' }}>
            {cardIndex + 1} / {cards.length}
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', background: 'white', borderRadius: '100px', padding: '4px 12px', boxShadow: '0 2px 8px rgba(79,195,247,0.08)' }}>
            <span style={{ fontSize: '0.9rem' }}>⏱️</span>
            <span style={{ fontWeight: 900, fontSize: '1rem', color: timerColor, minWidth: '18px', textAlign: 'right' }}>{timeLeft}</span>
          </div>
        </div>

        {/* Center content */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '0 1.25rem', gap: '1.25rem' }}>
          <div style={{ fontSize: '3rem', animation: flipped ? 'none' : 'floatUp 2s ease infinite' }}>
            {flipped ? (isTimeout ? '😬' : isCorrect ? '🎉' : '😮') : '🤖'}
          </div>

          {/* Flip card */}
          <div style={{ width: '100%', maxWidth: '480px', perspective: '1000px', minHeight: '200px' }}>
            <div style={{
              position: 'relative', width: '100%', minHeight: '200px',
              transformStyle: 'preserve-3d',
              transition: 'transform 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
              transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
            }}>
              {/* Front */}
              <div style={{
                ...kidCard,
                position: 'absolute', inset: 0,
                backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden',
                padding: '2rem', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center',
                textAlign: 'center', gap: '0.75rem', minHeight: '200px',
                background: 'linear-gradient(135deg, var(--color-sky-blue), var(--color-lavender))',
                border: 'none',
              }}>
                <span style={{ fontSize: '0.7rem', fontWeight: 700, color: 'white', textTransform: 'uppercase', letterSpacing: '0.08em', opacity: 0.85 }}>
                  🔮 Myth or Reality?
                </span>
                <p style={{ fontSize: 'clamp(1rem, 3vw, 1.2rem)', fontWeight: 800, color: 'white', lineHeight: 1.5 }}>
                  "{card.myth}"
                </p>
                <span style={{ background: 'rgba(255,255,255,0.2)', borderRadius: '100px', padding: '2px 10px', fontSize: '0.68rem', fontWeight: 700, color: 'white' }}>
                  {card.legalConcept}
                </span>
              </div>

              {/* Back */}
              <div style={{
                ...kidCard,
                position: 'absolute', inset: 0,
                backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden',
                transform: 'rotateY(180deg)',
                padding: '2rem', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center',
                textAlign: 'center', gap: '0.85rem', minHeight: '200px',
                borderTop: `6px solid ${card.verdict === 'busted' ? 'var(--color-coral)' : 'var(--color-mint-green)'}`,
              }}>
                <p style={{ fontSize: 'clamp(1.5rem, 6vw, 2.5rem)', fontWeight: 900, color: card.verdict === 'busted' ? 'var(--color-coral)' : 'var(--color-mint-green)', lineHeight: 1 }}>
                  {card.verdict === 'busted' ? '💥 BUSTED!' : '✅ THAT\'S REAL!'}
                </p>
                {!isTimeout && (
                  <span style={{ background: isCorrect ? 'rgba(78,205,196,0.1)' : 'rgba(255,107,107,0.1)', border: `1.5px solid ${isCorrect ? 'var(--color-mint-green)' : 'var(--color-coral)'}`, borderRadius: '100px', padding: '3px 14px', fontSize: '0.78rem', fontWeight: 800, color: isCorrect ? 'var(--color-mint-green)' : 'var(--color-coral)' }}>
                    {isCorrect ? '✓ You got it!' : '✗ Not this time'}
                  </span>
                )}
                {isTimeout && (
                  <span style={{ background: 'rgba(255,179,71,0.1)', border: '1.5px solid var(--color-peach)', borderRadius: '100px', padding: '3px 14px', fontSize: '0.78rem', fontWeight: 800, color: 'var(--color-peach)' }}>
                    ⏰ Time ran out
                  </span>
                )}
                <p style={{ fontSize: '0.88rem', color: 'var(--color-text-secondary)', lineHeight: 1.6, maxWidth: '380px', fontWeight: 600 }}>
                  {card.explanation}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Buttons */}
        <div style={{ padding: '1.25rem', display: 'flex', gap: '1rem', flexShrink: 0 }}>
          <button onClick={() => handleAnswer('true')} disabled={flipped} style={{
            flex: 1, padding: '1.1rem',
            background: flipped && userAnswer === 'true' ? (isCorrect ? 'rgba(78,205,196,0.15)' : 'rgba(255,107,107,0.1)') : 'rgba(78,205,196,0.08)',
            border: `2px solid ${flipped && userAnswer === 'true' ? (isCorrect ? 'var(--color-mint-green)' : 'var(--color-coral)') : 'rgba(78,205,196,0.3)'}`,
            borderRadius: '16px', cursor: flipped ? 'default' : 'pointer',
            fontFamily: 'var(--font-body)', fontWeight: 900, fontSize: '1.1rem',
            color: 'var(--color-mint-green)', transition: 'all 0.15s',
            boxShadow: flipped ? 'none' : '0 4px 16px rgba(78,205,196,0.15)',
          }}
            onMouseEnter={(e) => { if (!flipped) { e.currentTarget.style.background = 'rgba(78,205,196,0.15)'; e.currentTarget.style.transform = 'translateY(-2px)'; } }}
            onMouseLeave={(e) => { if (!flipped) { e.currentTarget.style.background = 'rgba(78,205,196,0.08)'; e.currentTarget.style.transform = ''; } }}
          >
            ✅ REAL
          </button>
          <button onClick={() => handleAnswer('busted')} disabled={flipped} style={{
            flex: 1, padding: '1.1rem',
            background: flipped && userAnswer === 'busted' ? (isCorrect ? 'rgba(78,205,196,0.15)' : 'rgba(255,107,107,0.1)') : 'rgba(255,107,107,0.08)',
            border: `2px solid ${flipped && userAnswer === 'busted' ? (isCorrect ? 'var(--color-mint-green)' : 'var(--color-coral)') : 'rgba(255,107,107,0.3)'}`,
            borderRadius: '16px', cursor: flipped ? 'default' : 'pointer',
            fontFamily: 'var(--font-body)', fontWeight: 900, fontSize: '1.1rem',
            color: 'var(--color-coral)', transition: 'all 0.15s',
            boxShadow: flipped ? 'none' : '0 4px 16px rgba(255,107,107,0.15)',
          }}
            onMouseEnter={(e) => { if (!flipped) { e.currentTarget.style.background = 'rgba(255,107,107,0.15)'; e.currentTarget.style.transform = 'translateY(-2px)'; } }}
            onMouseLeave={(e) => { if (!flipped) { e.currentTarget.style.background = 'rgba(255,107,107,0.08)'; e.currentTarget.style.transform = ''; } }}
          >
            💥 BUSTED
          </button>
        </div>
      </div>
    );
  }

  return null;
}

const kidCard: React.CSSProperties = { background: 'white', borderRadius: '24px', boxShadow: '0 8px 24px rgba(79,195,247,0.12)', border: '1.5px solid rgba(79,195,247,0.1)' };
const backBtn: React.CSSProperties = { background: 'white', border: '1.5px solid rgba(79,195,247,0.2)', borderRadius: '12px', color: 'var(--color-text-secondary)', padding: '0.4rem 0.8rem', cursor: 'pointer', fontSize: '0.85rem', fontFamily: 'var(--font-body)', fontWeight: 700, boxShadow: '0 2px 8px rgba(79,195,247,0.08)' };
