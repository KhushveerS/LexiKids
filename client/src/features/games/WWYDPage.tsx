import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../lib/api';
import { useGamificationStore } from '../../store/useGamificationStore';
import GlassButton from '../../components/GlassButton';

interface WWYDQuestion {
  situation: string; options: string[]; correctIndex: number; explanation: string; legalConcept: string;
}
interface Answer { questionIndex: number; selectedIndex: number; timeTakenMs: number; }
type Phase = 'loading' | 'playing' | 'submitting' | 'result';
const QUESTION_SECONDS = 12;

const WORLD_BG: Record<string, string> = {
  school:   'var(--world-school-bg)',
  internet: 'var(--world-internet-bg)',
  home:     'var(--world-home-bg)',
  court:    'var(--world-court-bg)',
};

export default function WWYDPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { applyXPEvent } = useGamificationStore();

  const [phase, setPhase] = useState<Phase>('loading');
  const [questions, setQuestions] = useState<WWYDQuestion[]>([]);
  const [qIndex, setQIndex] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [timeLeft, setTimeLeft] = useState(QUESTION_SECONDS);
  const [selected, setSelected] = useState<number | null>(null);
  const [flashCorrect, setFlashCorrect] = useState(false);
  const [flashWrong, setFlashWrong] = useState(false);
  const [result, setResult] = useState<{ correct: number; total: number; isPerfect: boolean; xpEarned: number; leveledUp: boolean } | null>(null);
  const [showExplanations, setShowExplanations] = useState(false);

  const startTimeRef = useRef(Date.now());
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    api.post('/game/wwyd/generate', { worldId: slug })
      .then(({ data }) => { setQuestions(data.questions); setPhase('playing'); })
      .catch(() => navigate(`/worlds/${slug}`));
  }, []);

  useEffect(() => {
    if (phase !== 'playing') return;
    setTimeLeft(QUESTION_SECONDS);
    startTimeRef.current = Date.now();
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) { clearInterval(timerRef.current!); handleAnswer(-1); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current!);
  }, [qIndex, phase]);

  function handleAnswer(selectedIndex: number) {
    clearInterval(timerRef.current!);
    if (selected !== null) return;
    const timeTakenMs = Date.now() - startTimeRef.current;
    setSelected(selectedIndex);
    const newAnswers = [...answers, { questionIndex: qIndex, selectedIndex, timeTakenMs }];
    setAnswers(newAnswers);

    // Flash overlay
    if (selectedIndex !== -1) {
      const isCorrect = selectedIndex === questions[qIndex].correctIndex;
      if (isCorrect) { setFlashCorrect(true); setTimeout(() => setFlashCorrect(false), 400); }
      else { setFlashWrong(true); setTimeout(() => setFlashWrong(false), 400); }
    }

    setTimeout(() => {
      setSelected(null);
      if (qIndex >= questions.length - 1) submitResult(newAnswers);
      else setQIndex((i) => i + 1);
    }, 600);
  }

  async function submitResult(finalAnswers: Answer[]) {
    setPhase('submitting');
    try {
      const { data } = await api.post('/game/wwyd/result', { questions, answers: finalAnswers });
      setResult(data);
      applyXPEvent({ amount: data.xpEarned, newXp: data.newXp, newLevel: data.newLevel, leveledUp: data.leveledUp });
    } catch { /* show result anyway */ }
    setPhase('result');
  }

  const worldBg = WORLD_BG[slug ?? ''] ?? 'var(--color-bg-main)';

  if (phase === 'loading') return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1rem', background: worldBg }}>
      <div className="dots-loader"><span /><span /><span /></div>
      <p style={{ fontWeight: 800, color: 'var(--color-text-primary)', fontSize: '1.1rem' }}>Generating questions...</p>
      <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', fontWeight: 600 }}>Get ready to think fast!</p>
    </div>
  );

  if (phase === 'submitting') return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: worldBg }}>
      <div className="dots-loader"><span /><span /><span /></div>
    </div>
  );

  if (phase === 'playing' && questions.length > 0) {
    const q = questions[qIndex];
    const timerPct = (timeLeft / QUESTION_SECONDS) * 100;
    const timerColor = timeLeft <= 3 ? 'var(--color-coral)' : timeLeft <= 6 ? 'var(--color-peach)' : 'var(--color-candy-pink)';
    const progress = (qIndex / questions.length) * 100;

    return (
      <div style={{ minHeight: '100vh', padding: '1.5rem', maxWidth: '520px', margin: '0 auto', display: 'flex', flexDirection: 'column', background: worldBg, position: 'relative' }}>
        {/* Full-screen flash overlays */}
        {flashCorrect && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(78,205,196,0.25)', zIndex: 50, pointerEvents: 'none', animation: 'fadeIn 0.1s ease' }} />
        )}
        {flashWrong && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(255,107,107,0.2)', zIndex: 50, pointerEvents: 'none', animation: 'fadeIn 0.1s ease' }} />
        )}

        {/* Top bar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
          <button onClick={() => navigate(`/worlds/${slug}`)} style={backBtn}>← Exit</button>
          <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--color-text-muted)', background: 'white', borderRadius: '100px', padding: '3px 12px', boxShadow: '0 2px 8px rgba(79,195,247,0.08)' }}>
            {qIndex + 1} / {questions.length}
          </span>
          {/* Circular timer — 80px, thick stroke */}
          <div style={{ position: 'relative', width: '56px', height: '56px' }}>
            <svg width="56" height="56" style={{ transform: 'rotate(-90deg)' }}>
              <circle cx="28" cy="28" r="22" fill="none" stroke="rgba(79,195,247,0.1)" strokeWidth="8" />
              <circle cx="28" cy="28" r="22" fill="none" stroke={timerColor}
                strokeWidth="8" strokeDasharray={`${2 * Math.PI * 22}`}
                strokeDashoffset={`${2 * Math.PI * 22 * (1 - timerPct / 100)}`}
                style={{ transition: 'stroke-dashoffset 1s linear, stroke 0.3s' }}
              />
            </svg>
            <span style={{
              position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 900, fontSize: '1rem', color: timerColor,
              animation: timeLeft <= 3 ? 'pulse 0.6s ease infinite' : 'none',
            }}>
              {timeLeft}
            </span>
          </div>
        </div>

        {/* Progress bar */}
        <div style={{ height: '4px', background: 'rgba(79,195,247,0.1)', borderRadius: '100px', overflow: 'hidden', marginBottom: '1.5rem' }}>
          <div style={{ height: '100%', width: `${progress}%`, background: 'linear-gradient(90deg, var(--color-candy-pink), var(--color-lavender))', borderRadius: '100px', transition: 'width 0.3s ease' }} />
        </div>

        {/* Situation card */}
        <div style={{ background: 'white', borderRadius: '24px', padding: '1.75rem', marginBottom: '1.5rem', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', boxShadow: '0 8px 24px rgba(79,195,247,0.12)', border: '1.5px solid rgba(79,195,247,0.1)' }}>
          <p style={{ fontSize: '13px', fontWeight: 800, color: 'var(--color-candy-pink)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '0.75rem' }}>
            ⚡ What would you do?
          </p>
          <p style={{ fontSize: '22px', fontWeight: 800, color: 'var(--color-text-primary)', lineHeight: 1.4, textAlign: 'center' }}>
            {q.situation}
          </p>
          <span style={{ marginTop: '0.85rem', background: 'rgba(255,107,157,0.1)', border: '1px solid rgba(255,107,157,0.2)', borderRadius: '100px', padding: '2px 10px', fontSize: '0.68rem', fontWeight: 700, color: 'var(--color-candy-pink)', alignSelf: 'center' }}>
            {q.legalConcept}
          </span>
        </div>

        {/* Options */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          {q.options.map((opt, i) => {
            let bg = 'white', border = '2.5px solid rgba(79,195,247,0.1)', color = 'var(--color-text-primary)';
            if (selected !== null) {
              if (i === q.correctIndex) { bg = '#E8F5E9'; border = '2.5px solid var(--color-mint-green)'; color = 'var(--color-mint-green)'; }
              else if (i === selected) { bg = '#FFF0F0'; border = '2.5px solid var(--color-coral)'; color = 'var(--color-coral)'; }
            }
            return (
              <button key={i} onClick={() => handleAnswer(i)} disabled={selected !== null} style={{
                background: bg, border, borderRadius: '16px', padding: '0.9rem 1.1rem', minHeight: '60px',
                cursor: selected !== null ? 'default' : 'pointer',
                textAlign: 'left', color, fontWeight: 700, fontSize: '0.92rem', fontFamily: 'var(--font-body)',
                transition: 'all 0.15s', display: 'flex', alignItems: 'center', gap: '0.75rem',
                boxShadow: '0 2px 8px rgba(79,195,247,0.06)',
              }}
                onMouseEnter={(e) => {
                  if (selected !== null) return;
                  e.currentTarget.style.borderColor = 'var(--color-candy-pink)';
                  e.currentTarget.style.background = 'rgba(255,107,157,0.05)';
                  e.currentTarget.style.transform = 'translateX(4px)';
                }}
                onMouseLeave={(e) => {
                  if (selected !== null) return;
                  e.currentTarget.style.borderColor = 'rgba(79,195,247,0.1)';
                  e.currentTarget.style.background = 'white';
                  e.currentTarget.style.transform = '';
                }}
              >
                <span style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'rgba(79,195,247,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.78rem', fontWeight: 800, flexShrink: 0, color: 'var(--color-sky-blue)' }}>
                  {selected !== null && i === q.correctIndex ? '✓' : selected !== null && i === selected && i !== q.correctIndex ? '✗' : String.fromCharCode(65 + i)}
                </span>
                {opt}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (phase === 'result' && result) {
    const pct = Math.round((result.correct / result.total) * 100);
    const color = result.isPerfect ? 'var(--color-sunny-yellow)' : pct >= 70 ? 'var(--color-mint-green)' : pct >= 50 ? 'var(--color-sky-blue)' : 'var(--color-peach)';

    return (
      <div style={{ minHeight: '100vh', padding: '1.5rem', maxWidth: '520px', margin: '0 auto', background: 'var(--color-bg-main)', animation: 'slideUpFade 0.25s ease' }}>
        <div style={{ ...kidCard, padding: '2rem', textAlign: 'center', marginBottom: '1.25rem', borderTop: `6px solid ${color}` }}>
          <div style={{ fontSize: '3.5rem', marginBottom: '0.5rem', animation: 'bounceIn 0.4s ease', display: 'inline-block' }}>
            {result.isPerfect ? '🏆' : pct >= 70 ? '🌟' : pct >= 50 ? '👍' : '💪'}
          </div>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 900, color }}>{result.correct}/{result.total}</h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', marginTop: '4px', fontWeight: 600 }}>{pct}% correct</p>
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

        <button onClick={() => setShowExplanations((s) => !s)} style={{ ...kidCard, width: '100%', padding: '0.85rem 1.25rem', marginBottom: showExplanations ? '0.75rem' : '1.25rem', cursor: 'pointer', textAlign: 'left', fontFamily: 'var(--font-body)', color: 'var(--color-sky-blue)', fontWeight: 800, fontSize: '0.88rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '1.5px solid rgba(79,195,247,0.15)' }}>
          <span>📖 See Explanations</span>
          <span>{showExplanations ? '▲' : '▼'}</span>
        </button>

        {showExplanations && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginBottom: '1.25rem' }}>
            {questions.map((q, i) => {
              const ans = answers[i];
              const isCorrect = ans?.selectedIndex === q.correctIndex;
              const timedOut = ans?.selectedIndex === -1;
              return (
                <div key={i} style={{ ...kidCard, padding: '1rem', borderLeft: `4px solid ${isCorrect ? 'var(--color-mint-green)' : 'var(--color-coral)'}` }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem', marginBottom: '0.5rem' }}>
                    <span style={{ fontSize: '1rem', flexShrink: 0 }}>{isCorrect ? '✅' : '❌'}</span>
                    <p style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--color-text-primary)', lineHeight: 1.45 }}>{q.situation}</p>
                  </div>
                  {!isCorrect && !timedOut && <p style={{ fontSize: '0.75rem', color: 'var(--color-coral)', marginBottom: '4px', fontWeight: 700 }}>You chose: {q.options[ans?.selectedIndex] ?? '—'}</p>}
                  {timedOut && <p style={{ fontSize: '0.75rem', color: 'var(--color-peach)', marginBottom: '4px', fontWeight: 700 }}>⏰ Time ran out</p>}
                  <p style={{ fontSize: '0.75rem', color: isCorrect ? 'var(--color-mint-green)' : 'var(--color-text-muted)', lineHeight: 1.45, fontWeight: 600 }}>
                    ✓ {q.options[q.correctIndex]} — {q.explanation}
                  </p>
                </div>
              );
            })}
          </div>
        )}

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <GlassButton variant="ghost" onClick={() => navigate(`/worlds/${slug}`)} style={{ flex: 1, padding: '0.8rem' }}>← World</GlassButton>
          <GlassButton variant="primary" onClick={() => { setPhase('loading'); setQIndex(0); setAnswers([]); setSelected(null); setResult(null); setShowExplanations(false); api.post('/game/wwyd/generate', { worldId: slug }).then(({ data }) => { setQuestions(data.questions); setPhase('playing'); }); }} style={{ flex: 1, padding: '0.8rem' }}>
            Play Again ⚡
          </GlassButton>
        </div>
      </div>
    );
  }

  return null;
}

const kidCard: React.CSSProperties = { background: 'white', borderRadius: '24px', boxShadow: '0 8px 24px rgba(79,195,247,0.12)', border: '1.5px solid rgba(79,195,247,0.1)' };
const backBtn: React.CSSProperties = { background: 'white', border: '1.5px solid rgba(79,195,247,0.2)', borderRadius: '12px', color: 'var(--color-text-secondary)', padding: '0.4rem 0.8rem', cursor: 'pointer', fontSize: '0.85rem', fontFamily: 'var(--font-body)', fontWeight: 700, boxShadow: '0 2px 8px rgba(79,195,247,0.08)' };
