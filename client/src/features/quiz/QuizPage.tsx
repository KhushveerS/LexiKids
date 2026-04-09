import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../lib/api';
import { useQuizStore } from '../../store/useQuizStore';
import { useGamificationStore } from '../../store/useGamificationStore';
import GlassButton from '../../components/GlassButton';

const WORLD_TOPICS: Record<string, string[]> = {
  school:   ['Right to Education', 'Bullying', 'School Discipline', 'Peer Pressure'],
  internet: ['Cyberbullying', 'Online Privacy', 'Digital Rights', 'Safe Sharing'],
  home:     ['Child Rights', 'Personal Safety', 'Reporting Mechanisms', 'Family Law'],
  court:    ['How Laws Work', 'FIR & Complaints', 'Rights During Questioning', 'Court Process'],
};

const DIFFICULTIES = [
  { value: 'easy',   label: 'Easy',   emoji: '🌱', desc: 'Great for beginners',    color: 'var(--color-mint-green)' },
  { value: 'medium', label: 'Medium', emoji: '⚡', desc: 'A bit more challenging', color: 'var(--color-sunny-yellow)' },
  { value: 'hard',   label: 'Hard',   emoji: '🔥', desc: 'For legal experts!',     color: 'var(--color-coral)' },
] as const;

type Phase = 'topic' | 'difficulty' | 'loading' | 'question' | 'result';

export default function QuizPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [phase, setPhase] = useState<Phase>('topic');
  const [selectedTopic, setSelectedTopic] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState<'easy' | 'medium' | 'hard'>('easy');
  const [error, setError] = useState('');

  const { questions, currentIndex, answers, result, setQuiz, recordAnswer, setResult, reset } = useQuizStore();
  const { applyXPEvent } = useGamificationStore();

  const topics = WORLD_TOPICS[slug ?? ''] ?? Object.values(WORLD_TOPICS).flat();

  useEffect(() => { reset(); }, []);

  async function startQuiz() {
    setPhase('loading');
    setError('');
    try {
      const { data } = await api.post('/quiz/generate', { topic: selectedTopic, difficulty: selectedDifficulty });
      setQuiz(data.questions, selectedTopic, selectedDifficulty);
      setPhase('question');
    } catch {
      setError('Failed to generate quiz. Please try again.');
      setPhase('difficulty');
    }
  }

  async function handleAnswer(selectedIndex: number, timeTakenMs: number) {
    const allAnswers = [...answers, { questionIndex: currentIndex, selectedIndex, timeTakenMs }];
    if (currentIndex === questions.length - 1) {
      setPhase('loading');
      try {
        const { data } = await api.post('/quiz/submit', { topic: selectedTopic, difficulty: selectedDifficulty, questions, answers: allAnswers });
        setResult(data);
        applyXPEvent({ amount: data.xpEarned, newXp: data.newXp, newLevel: data.newLevel, leveledUp: data.leveledUp });
      } catch { /* result will still show */ }
      setPhase('result');
    } else {
      recordAnswer(selectedIndex, timeTakenMs);
    }
  }

  if (phase === 'topic') return (
    <TopicPicker topics={topics} selected={selectedTopic} onSelect={setSelectedTopic} onNext={() => selectedTopic && setPhase('difficulty')} onBack={() => navigate(`/worlds/${slug}`)} />
  );
  if (phase === 'difficulty') return (
    <DifficultyPicker selected={selectedDifficulty} onSelect={setSelectedDifficulty} onStart={startQuiz} onBack={() => setPhase('topic')} error={error} />
  );
  if (phase === 'loading') return <LoadingScreen />;
  if (phase === 'question' && questions.length > 0 && currentIndex < questions.length) return (
    <QuestionScreen question={questions[currentIndex]} index={currentIndex} total={questions.length} onAnswer={handleAnswer} />
  );
  if (phase === 'result' && result) return (
    <ResultScreen result={result} onRetry={() => { reset(); setPhase('topic'); }} onBack={() => navigate(`/worlds/${slug}`)} />
  );
  return null;
}

function TopicPicker({ topics, selected, onSelect, onNext, onBack }: {
  topics: string[]; selected: string; onSelect: (t: string) => void; onNext: () => void; onBack: () => void;
}) {
  return (
    <div style={pageStyle}>
      <button onClick={onBack} style={backBtn}>← Back</button>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={pageTitle}>🧠 Choose a Topic</h1>
        <p style={pageSub}>What do you want to be quizzed on?</p>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginBottom: '1.5rem' }}>
        {topics.map((t) => (
          <button key={t} onClick={() => onSelect(t)} style={{
            background: selected === t ? 'rgba(79,195,247,0.1)' : 'white',
            border: `2px solid ${selected === t ? 'var(--color-sky-blue)' : 'rgba(79,195,247,0.15)'}`,
            borderRadius: '16px', padding: '0.9rem 1.1rem', cursor: 'pointer',
            textAlign: 'left', color: selected === t ? 'var(--color-sky-blue)' : 'var(--color-text-primary)',
            fontWeight: selected === t ? 800 : 600, fontSize: '0.95rem', fontFamily: 'var(--font-body)',
            boxShadow: selected === t ? '0 4px 16px rgba(79,195,247,0.2)' : '0 2px 8px rgba(79,195,247,0.06)',
            transition: 'all 0.15s', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            minHeight: '60px',
          }}
            onMouseEnter={(e) => { if (selected !== t) { e.currentTarget.style.borderColor = 'var(--color-sky-blue)'; e.currentTarget.style.background = '#F0F9FF'; e.currentTarget.style.transform = 'translateX(4px)'; } }}
            onMouseLeave={(e) => { if (selected !== t) { e.currentTarget.style.borderColor = 'rgba(79,195,247,0.15)'; e.currentTarget.style.background = 'white'; e.currentTarget.style.transform = ''; } }}
          >
            {t}
            {selected === t && <span style={{ animation: 'bounceIn 0.4s ease', display: 'inline-block' }}>✓</span>}
          </button>
        ))}
      </div>
      <GlassButton variant="primary" fullWidth onClick={onNext} disabled={!selected} style={{ padding: '0.85rem', fontSize: '1rem' }}>
        Next →
      </GlassButton>
    </div>
  );
}

function DifficultyPicker({ selected, onSelect, onStart, onBack, error }: {
  selected: string; onSelect: (d: 'easy' | 'medium' | 'hard') => void; onStart: () => void; onBack: () => void; error: string;
}) {
  return (
    <div style={pageStyle}>
      <button onClick={onBack} style={backBtn}>← Back</button>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={pageTitle}>⚡ Pick Difficulty</h1>
        <p style={pageSub}>How hard do you want it?</p>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem' }}>
        {DIFFICULTIES.map((d) => (
          <button key={d.value} onClick={() => onSelect(d.value)} style={{
            background: selected === d.value ? `${d.color}15` : 'white',
            border: `2px solid ${selected === d.value ? d.color : 'rgba(79,195,247,0.15)'}`,
            borderRadius: '16px', padding: '1rem 1.1rem', cursor: 'pointer',
            textAlign: 'left', fontFamily: 'var(--font-body)',
            boxShadow: selected === d.value ? `0 6px 20px ${d.color}30` : '0 2px 8px rgba(79,195,247,0.06)',
            transition: 'all 0.15s', display: 'flex', alignItems: 'center', gap: '0.85rem',
            minHeight: '60px',
          }}>
            <span style={{ fontSize: '1.75rem' }}>{d.emoji}</span>
            <div>
              <p style={{ fontWeight: 800, fontSize: '0.95rem', color: selected === d.value ? d.color : 'var(--color-text-primary)' }}>{d.label}</p>
              <p style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)', marginTop: '2px', fontWeight: 600 }}>{d.desc}</p>
            </div>
            {selected === d.value && <span style={{ marginLeft: 'auto', color: d.color, fontSize: '1.1rem', animation: 'bounceIn 0.4s ease', display: 'inline-block' }}>✓</span>}
          </button>
        ))}
      </div>
      {error && <p style={{ color: 'var(--color-coral)', fontSize: '0.85rem', marginBottom: '1rem', textAlign: 'center', fontWeight: 700 }}>{error}</p>}
      <GlassButton variant="primary" fullWidth onClick={onStart} style={{ padding: '0.85rem', fontSize: '1rem' }}>
        Generate Quiz 🚀
      </GlassButton>
    </div>
  );
}

function LoadingScreen() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1rem', background: 'var(--color-bg-main)' }}>
      <div className="dots-loader"><span /><span /><span /></div>
      <p style={{ fontWeight: 800, color: 'var(--color-text-primary)', fontSize: '1.1rem' }}>Lexi is making your quiz...</p>
      <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', fontWeight: 600 }}>Fresh questions just for you</p>
    </div>
  );
}

function QuestionScreen({ question, index, total, onAnswer }: {
  question: { text: string; options: string[]; correctIndex: number; explanation: string; legalConcept: string };
  index: number; total: number; onAnswer: (selectedIndex: number, timeTakenMs: number) => void;
}) {
  const [selected, setSelected] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);
  const [shakeIdx, setShakeIdx] = useState<number | null>(null);
  const startTime = useRef(Date.now());
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    setSelected(null); setRevealed(false); setTimeLeft(30); setShakeIdx(null);
    startTime.current = Date.now();
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) { clearInterval(timerRef.current!); handlePick(-1); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current!);
  }, [index]);

  function handlePick(idx: number) {
    if (revealed) return;
    clearInterval(timerRef.current!);
    setSelected(idx);
    setRevealed(true);
    if (idx !== -1 && idx !== question.correctIndex) {
      setShakeIdx(idx);
      setTimeout(() => setShakeIdx(null), 400);
    }
  }

  function handleNext() {
    const timeTakenMs = Date.now() - startTime.current;
    onAnswer(selected ?? -1, timeTakenMs);
  }

  const progress = (index / total) * 100;
  const timerPct = (timeLeft / 30) * 100;
  const timerColor = timeLeft <= 5 ? 'var(--color-coral)' : timeLeft <= 10 ? 'var(--color-peach)' : 'var(--color-mint-green)';

  return (
    <div style={pageStyle}>
      {/* Question number badge + progress */}
      <div style={{ marginBottom: '1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
          <span style={{ background: 'var(--color-sky-blue)', color: 'white', borderRadius: '100px', padding: '2px 12px', fontSize: '0.72rem', fontWeight: 800 }}>
            Q{index + 1} of {total}
          </span>
          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-text-muted)', background: 'rgba(79,195,247,0.1)', borderRadius: '100px', padding: '2px 10px' }}>
            {question.legalConcept}
          </span>
        </div>
        <div style={{ height: '6px', background: 'rgba(79,195,247,0.1)', borderRadius: '100px', overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${progress}%`, background: 'linear-gradient(90deg, var(--color-candy-pink), var(--color-lavender))', borderRadius: '100px', transition: 'width 0.4s ease' }} />
        </div>
      </div>

      {/* Timer bar */}
      <div style={{ marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
          <span style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)', fontWeight: 700 }}>Time</span>
          <span style={{ fontSize: '0.72rem', fontWeight: 800, color: timerColor }}>{timeLeft}s</span>
        </div>
        <div style={{ height: '10px', background: 'rgba(79,195,247,0.1)', borderRadius: '100px', overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${timerPct}%`, background: timerColor, borderRadius: '100px', transition: 'width 1s linear, background 0.3s' }} />
        </div>
      </div>

      {/* Question card */}
      <div style={{ ...kidCard, padding: '1.5rem', marginBottom: '1.1rem', borderTop: '6px solid var(--color-sky-blue)' }}>
        <p style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--color-text-primary)', lineHeight: 1.55 }}>
          {question.text}
        </p>
      </div>

      {/* Options */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '1.1rem' }}>
        {question.options.map((opt, i) => {
          let bg = 'white';
          let border = '2.5px solid rgba(79,195,247,0.1)';
          let color = 'var(--color-text-primary)';
          let extraAnim = '';

          if (revealed) {
            if (i === question.correctIndex) {
              bg = '#E8F5E9'; border = '2.5px solid var(--color-mint-green)'; color = 'var(--color-mint-green)';
              extraAnim = 'bounceIn 0.4s ease';
            } else if (i === selected) {
              bg = '#FFF0F0'; border = '2.5px solid var(--color-coral)'; color = 'var(--color-coral)';
            }
          } else if (selected === i) {
            bg = 'rgba(79,195,247,0.08)'; border = '2.5px solid var(--color-sky-blue)'; color = 'var(--color-sky-blue)';
          }

          return (
            <button key={i} onClick={() => handlePick(i)} disabled={revealed} style={{
              background: bg, border, borderRadius: '16px',
              padding: '0.9rem 1.1rem', minHeight: '60px',
              cursor: revealed ? 'default' : 'pointer',
              textAlign: 'left', color, fontWeight: 700,
              fontSize: '0.92rem', fontFamily: 'var(--font-body)',
              transition: 'all 0.15s',
              display: 'flex', alignItems: 'center', gap: '0.75rem',
              boxShadow: '0 2px 8px rgba(79,195,247,0.06)',
              animation: shakeIdx === i ? 'shake 0.3s ease' : extraAnim || 'none',
            }}
              onMouseEnter={(e) => {
                if (revealed || selected === i) return;
                e.currentTarget.style.borderColor = 'var(--color-sky-blue)';
                e.currentTarget.style.background = '#F0F9FF';
                e.currentTarget.style.transform = 'translateX(4px)';
              }}
              onMouseLeave={(e) => {
                if (revealed || selected === i) return;
                e.currentTarget.style.borderColor = 'rgba(79,195,247,0.1)';
                e.currentTarget.style.background = 'white';
                e.currentTarget.style.transform = '';
              }}
            >
              <span style={{ width: '28px', height: '28px', borderRadius: '50%', background: revealed && i === question.correctIndex ? 'var(--color-mint-green)' : revealed && i === selected ? 'var(--color-coral)' : 'rgba(79,195,247,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 800, flexShrink: 0, color: revealed && (i === question.correctIndex || i === selected) ? 'white' : 'var(--color-sky-blue)' }}>
                {revealed && i === question.correctIndex ? '✓' : revealed && i === selected && i !== question.correctIndex ? '✗' : String.fromCharCode(65 + i)}
              </span>
              {opt}
            </button>
          );
        })}
      </div>

      {/* Explanation toast */}
      {revealed && (
        <div style={{
          background: selected === question.correctIndex ? 'var(--color-mint-green)' : 'var(--color-coral)',
          borderRadius: '16px', padding: '1rem 1.1rem', marginBottom: '1.1rem',
          animation: 'bounceIn 0.4s ease',
        }}>
          <p style={{ fontSize: '0.75rem', fontWeight: 800, color: 'white', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            {selected === question.correctIndex ? '✓ Correct!' : '✗ Not quite'}
          </p>
          <p style={{ fontSize: '0.85rem', color: 'white', lineHeight: 1.55 }}>
            {question.explanation}
          </p>
        </div>
      )}

      {revealed && (
        <GlassButton variant="primary" fullWidth onClick={handleNext} style={{ padding: '0.85rem' }}>
          {index === 9 ? 'See Results 🏆' : 'Next Question →'}
        </GlassButton>
      )}
    </div>
  );
}

function ResultScreen({ result, onRetry, onBack }: {
  result: { score: number; correct: number; total: number; xpEarned: number; weakTopics: string[]; leveledUp: boolean };
  onRetry: () => void; onBack: () => void;
}) {
  const pct = result.score;
  const stars = pct >= 80 ? 3 : pct >= 50 ? 2 : 1;
  const emoji = pct === 100 ? '🏆' : pct >= 80 ? '🌟' : pct >= 60 ? '👍' : '💪';
  const msg   = pct === 100 ? 'Perfect score!' : pct >= 80 ? 'Great job!' : pct >= 60 ? 'Good effort!' : 'Keep practising!';
  const color = pct === 100 ? 'var(--color-sunny-yellow)' : pct >= 80 ? 'var(--color-mint-green)' : pct >= 60 ? 'var(--color-sky-blue)' : 'var(--color-peach)';

  // Animated XP counter
  const [displayXP, setDisplayXP] = useState(0);
  useEffect(() => {
    let start = 0;
    const end = result.xpEarned;
    const duration = 1200;
    const step = end / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= end) { setDisplayXP(end); clearInterval(timer); }
      else setDisplayXP(Math.round(start));
    }, 16);
    return () => clearInterval(timer);
  }, [result.xpEarned]);

  return (
    <div style={pageStyle}>
      {/* Score card */}
      <div style={{ ...kidCard, padding: '2rem', textAlign: 'center', marginBottom: '1.25rem', borderTop: `6px solid ${color}` }}>
        <div style={{ fontSize: '3.5rem', marginBottom: '0.5rem', animation: 'bounceIn 0.4s ease', display: 'inline-block' }}>{emoji}</div>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 900, color }}>{pct}%</h1>
        <p style={{ fontWeight: 800, color: 'var(--color-text-primary)', fontSize: '1.1rem', marginTop: '0.25rem' }}>{msg}</p>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', marginTop: '0.35rem', fontWeight: 600 }}>
          {result.correct} / {result.total} correct
        </p>
        {/* Stars */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginTop: '1rem' }}>
          {[1,2,3].map((s) => (
            <span key={s} style={{
              fontSize: '1.75rem',
              filter: s <= stars ? 'none' : 'grayscale(100%) opacity(0.3)',
              animation: s <= stars ? `starSpin 0.8s ease ${(s-1) * 0.2}s` : 'none',
              display: 'inline-block',
            }}>⭐</span>
          ))}
        </div>
      </div>

      {/* XP earned */}
      <div style={{ ...kidCard, padding: '1rem 1.25rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontWeight: 700, color: 'var(--color-text-primary)' }}>XP Earned</span>
        <span style={{ fontWeight: 900, fontSize: '1.2rem', color: 'var(--color-sunny-yellow)' }}>+{displayXP} XP</span>
      </div>

      {result.leveledUp && (
        <div style={{ ...kidCard, padding: '1rem 1.25rem', marginBottom: '1rem', borderTop: '4px solid var(--color-sunny-yellow)', textAlign: 'center', animation: 'bounceIn 0.4s ease' }}>
          <p style={{ fontWeight: 900, color: 'var(--color-sunny-yellow)', fontSize: '1rem' }}>🎉 Level Up!</p>
        </div>
      )}

      {result.weakTopics.length > 0 && (
        <div style={{ ...kidCard, padding: '1rem 1.25rem', marginBottom: '1.25rem' }}>
          <p style={{ fontWeight: 800, color: 'var(--color-peach)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.6rem' }}>
            📚 Topics to review
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
            {result.weakTopics.map((t, i) => (
              <span key={`${t}-${i}`} style={{ background: 'rgba(255,179,71,0.1)', border: '1px solid rgba(255,179,71,0.3)', borderRadius: '100px', padding: '2px 10px', fontSize: '0.75rem', color: 'var(--color-peach)', fontWeight: 700 }}>
                {t}
              </span>
            ))}
          </div>
        </div>
      )}

      <div style={{ display: 'flex', gap: '0.75rem' }}>
        <GlassButton variant="ghost" onClick={onBack} style={{ flex: 1, padding: '0.8rem' }}>← Back to World</GlassButton>
        <GlassButton variant="primary" onClick={onRetry} style={{ flex: 1, padding: '0.8rem' }}>Try Again 🔄</GlassButton>
      </div>
    </div>
  );
}

const pageStyle: React.CSSProperties = { minHeight: '100vh', padding: '1.5rem', maxWidth: '560px', margin: '0 auto', background: 'var(--color-bg-main)', animation: 'slideUpFade 0.25s ease' };
const kidCard: React.CSSProperties = { background: 'white', borderRadius: '24px', boxShadow: '0 8px 24px rgba(79,195,247,0.12)', border: '1.5px solid rgba(79,195,247,0.1)' };
const backBtn: React.CSSProperties = { background: 'white', border: '1.5px solid rgba(79,195,247,0.2)', borderRadius: '12px', color: 'var(--color-text-secondary)', padding: '0.4rem 0.8rem', cursor: 'pointer', fontSize: '0.85rem', marginBottom: '1.25rem', display: 'block', fontFamily: 'var(--font-body)', fontWeight: 700, boxShadow: '0 2px 8px rgba(79,195,247,0.08)' };
const pageTitle: React.CSSProperties = { fontSize: '22px', fontWeight: 800, color: 'var(--color-text-primary)' };
const pageSub: React.CSSProperties = { color: 'var(--color-text-secondary)', fontSize: '0.88rem', marginTop: '4px', fontWeight: 600 };
