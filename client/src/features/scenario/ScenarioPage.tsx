import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../lib/api';
import { useGamificationStore } from '../../store/useGamificationStore';
import GlassButton from '../../components/GlassButton';
import CertificateButton from '../../components/CertificateButton';

interface ScenarioOption { text: string; isCorrect: boolean; }
interface ScenarioStep   { situation: string; options: ScenarioOption[]; }
interface DecisionResult {
  wasCorrect: boolean; consequence: string; legalAngle: string;
  triggerRealityCheck: boolean; realityCheckNarrative?: string;
  nextStep?: ScenarioStep; isComplete: boolean;
}
interface DecisionLog { option: string; wasCorrect: boolean; consequence: string; }
interface SessionResult { outcome: string; xpEarned: number; correctCount: number; total: number; leveledUp: boolean; }

type Phase = 'loading' | 'decision' | 'consequence' | 'reality_check' | 'complete';
const TOTAL_DECISIONS = 4;

export default function ScenarioPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { applyXPEvent } = useGamificationStore();

  const [phase, setPhase] = useState<Phase>('loading');
  const [currentStep, setCurrentStep] = useState<ScenarioStep | null>(null);
  const [firstSituation, setFirstSituation] = useState('');
  const [decisionNumber, setDecisionNumber] = useState(1);
  const [lastResult, setLastResult] = useState<DecisionResult | null>(null);
  const [decisionsLog, setDecisionsLog] = useState<DecisionLog[]>([]);
  const [sessionResult, setSessionResult] = useState<SessionResult | null>(null);
  const [evaluating, setEvaluating] = useState(false);

  useEffect(() => { loadScenario(); }, []);

  async function loadScenario() {
    setPhase('loading');
    try {
      const { data } = await api.post('/scenario/generate', { worldId: slug });
      setCurrentStep(data); setFirstSituation(data.situation); setPhase('decision');
    } catch { navigate(`/worlds/${slug}`); }
  }

  async function handleChoice(option: ScenarioOption) {
    if (!currentStep || evaluating) return;
    setEvaluating(true);
    try {
      const { data }: { data: DecisionResult } = await api.post('/scenario/decision', {
        situation: currentStep.situation, chosenOption: option.text,
        isCorrect: option.isCorrect, decisionNumber, totalDecisions: TOTAL_DECISIONS,
      });
      setLastResult(data);
      setDecisionsLog((prev) => [...prev, { option: option.text, wasCorrect: data.wasCorrect, consequence: data.consequence }]);
      setPhase(data.triggerRealityCheck ? 'reality_check' : 'consequence');
    } catch { setEvaluating(false); }
  }

  async function handleContinue() {
    if (!lastResult) return;
    if (lastResult.isComplete || decisionNumber >= TOTAL_DECISIONS) { await finishSession(); return; }
    if (lastResult.nextStep) {
      setCurrentStep(lastResult.nextStep); setDecisionNumber((n) => n + 1);
      setLastResult(null); setEvaluating(false); setPhase('decision');
    } else { await finishSession(); }
  }

  async function finishSession() {
    try {
      const { data } = await api.post('/scenario/complete', { worldId: slug, scenarioText: firstSituation, decisionsLog });
      setSessionResult(data);
      applyXPEvent({ amount: data.xpEarned, newXp: data.newXp, newLevel: data.newLevel, leveledUp: data.leveledUp });
      setPhase('complete');
    } catch { setPhase('complete'); }
  }

  if (phase === 'loading') return <LoadingScreen />;
  if (phase === 'decision' && currentStep) return (
    <DecisionScreen step={currentStep} decisionNumber={decisionNumber} total={TOTAL_DECISIONS} evaluating={evaluating} onChoice={handleChoice} onBack={() => navigate(`/worlds/${slug}`)} />
  );
  if ((phase === 'consequence' || phase === 'reality_check') && lastResult) return (
    <ConsequenceScreen result={lastResult} showRealityCheck={phase === 'reality_check'} decisionNumber={decisionNumber} total={TOTAL_DECISIONS} onContinue={handleContinue} />
  );
  if (phase === 'complete' && sessionResult) return (
    <CompleteScreen result={sessionResult} worldSlug={slug ?? 'school'} onReplay={loadScenario} onBack={() => navigate(`/worlds/${slug}`)} />
  );
  return null;
}

function LoadingScreen() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1rem', background: 'var(--color-bg-main)' }}>
      <div className="dots-loader"><span /><span /><span /></div>
      <p style={{ fontWeight: 800, color: 'var(--color-text-primary)', fontSize: '1.1rem' }}>Building your scenario...</p>
      <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', fontWeight: 600 }}>Lexi is crafting a real-life situation for you</p>
    </div>
  );
}

function DecisionScreen({ step, decisionNumber, total, evaluating, onChoice, onBack }: {
  step: ScenarioStep; decisionNumber: number; total: number;
  evaluating: boolean; onChoice: (o: ScenarioOption) => void; onBack: () => void;
}) {
  const [shakeIdx, setShakeIdx] = useState<number | null>(null);

  function handleClick(opt: ScenarioOption, i: number) {
    if (!opt.isCorrect) { setShakeIdx(i); setTimeout(() => setShakeIdx(null), 400); }
    onChoice(opt);
  }

  return (
    <div style={pageStyle}>
      <button onClick={onBack} style={backBtn}>← Back</button>

      {/* Progress */}
      <div style={{ marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', fontWeight: 700 }}>Decision {decisionNumber} of {total}</span>
          <span style={{ fontSize: '0.75rem', color: 'var(--color-sky-blue)', fontWeight: 800, background: 'rgba(79,195,247,0.1)', borderRadius: '100px', padding: '1px 8px' }}>🎭 Scenario</span>
        </div>
        <div style={{ height: '6px', background: 'rgba(79,195,247,0.1)', borderRadius: '100px', overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${((decisionNumber - 1) / total) * 100}%`, background: 'linear-gradient(90deg, var(--color-sky-blue), var(--color-lavender))', borderRadius: '100px', transition: 'width 0.4s ease' }} />
        </div>
      </div>

      {/* Situation card */}
      <div style={{ background: 'var(--color-bg-card-alt)', borderLeft: '6px solid var(--color-peach)', borderRadius: '0 24px 24px 0', padding: '1.5rem', marginBottom: '1.25rem', boxShadow: '0 4px 16px rgba(255,179,71,0.1)' }}>
        <p style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-peach)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.6rem' }}>
          📍 What's happening
        </p>
        <p style={{ fontSize: '1rem', color: 'var(--color-text-primary)', lineHeight: 1.6, fontWeight: 600 }}>
          {step.situation}
        </p>
      </div>

      <p style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--color-text-secondary)', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        What do you do?
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
        {step.options.map((opt, i) => (
          <button key={i} onClick={() => handleClick(opt, i)} disabled={evaluating} style={{
            background: 'white',
            border: '2.5px solid rgba(79,195,247,0.1)',
            borderRadius: '16px', padding: '1rem 1.1rem', minHeight: '60px',
            cursor: evaluating ? 'not-allowed' : 'pointer',
            textAlign: 'left', color: 'var(--color-text-primary)',
            fontWeight: 700, fontSize: '0.92rem', fontFamily: 'var(--font-body)',
            opacity: evaluating ? 0.6 : 1,
            transition: 'all 0.15s',
            display: 'flex', alignItems: 'center', gap: '0.75rem',
            boxShadow: '0 2px 8px rgba(79,195,247,0.06)',
            animation: shakeIdx === i ? 'shake 0.3s ease' : 'none',
          }}
            onMouseEnter={(e) => {
              if (evaluating) return;
              e.currentTarget.style.borderColor = 'var(--color-sky-blue)';
              e.currentTarget.style.background = '#F0F9FF';
              e.currentTarget.style.transform = 'translateX(4px)';
            }}
            onMouseLeave={(e) => {
              if (evaluating) return;
              e.currentTarget.style.borderColor = 'rgba(79,195,247,0.1)';
              e.currentTarget.style.background = 'white';
              e.currentTarget.style.transform = '';
            }}
          >
            <span style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'rgba(79,195,247,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 800, flexShrink: 0, color: 'var(--color-sky-blue)' }}>
              {String.fromCharCode(65 + i)}
            </span>
            {opt.text}
          </button>
        ))}
      </div>

      {evaluating && (
        <p style={{ textAlign: 'center', color: 'var(--color-sky-blue)', fontSize: '0.85rem', marginTop: '1rem', fontWeight: 700 }}>
          ⏳ Lexi is thinking...
        </p>
      )}
    </div>
  );
}

function ConsequenceScreen({ result, showRealityCheck, decisionNumber, total, onContinue }: {
  result: DecisionResult; showRealityCheck: boolean; decisionNumber: number; total: number; onContinue: () => void;
}) {
  const isLast = decisionNumber >= total || result.isComplete;

  return (
    <div style={pageStyle}>
      {/* Result banner — slides in from top */}
      <div style={{
        ...kidCard,
        padding: '1.25rem', marginBottom: '1rem',
        borderTop: `4px solid ${result.wasCorrect ? 'var(--color-mint-green)' : 'var(--color-coral)'}`,
        display: 'flex', alignItems: 'center', gap: '0.85rem',
        animation: 'slideUpFade 0.3s ease',
      }}>
        <span style={{ fontSize: '2rem', flexShrink: 0 }}>{result.wasCorrect ? '✅' : '⚠️'}</span>
        <div>
          <p style={{ fontWeight: 800, fontSize: '0.9rem', color: result.wasCorrect ? 'var(--color-mint-green)' : 'var(--color-coral)' }}>
            {result.wasCorrect ? 'Good choice!' : 'Hmm, not quite...'}
          </p>
          <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', marginTop: '3px', lineHeight: 1.5 }}>
            {result.consequence}
          </p>
        </div>
      </div>

      {/* Legal angle */}
      <div style={{ ...kidCard, padding: '1rem 1.25rem', marginBottom: '1rem', borderLeft: '4px solid var(--color-lavender)' }}>
        <p style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-lavender)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '4px' }}>
          ⚖️ Legal angle
        </p>
        <p style={{ fontSize: '0.88rem', color: 'var(--color-text-secondary)', lineHeight: 1.55 }}>
          {result.legalAngle}
        </p>
      </div>

      {/* Reality Check */}
      {showRealityCheck && result.realityCheckNarrative && (
        <div style={{
          background: '#FFF8E1',
          border: '2px dashed var(--color-sunny-yellow)',
          borderRadius: '24px', padding: '1.25rem', marginBottom: '1rem',
          animation: 'slideUpFade 0.4s ease',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.75rem' }}>
            <span style={{ fontSize: '1.4rem', color: 'var(--color-peach)' }}>!</span>
            <p style={{ fontWeight: 900, color: 'var(--color-peach)', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Reality Check — Did you know?
            </p>
          </div>
          <p style={{ fontSize: '0.88rem', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
            {result.realityCheckNarrative}
          </p>
          <div style={{ marginTop: '0.85rem', padding: '0.65rem 0.9rem', background: 'rgba(255,179,71,0.1)', borderRadius: '12px' }}>
            <p style={{ fontSize: '0.78rem', color: 'var(--color-peach)', fontWeight: 800 }}>
              Now you know — this is a learning moment, not a mistake! 💪
            </p>
          </div>
        </div>
      )}

      <GlassButton variant="primary" fullWidth onClick={onContinue} style={{ padding: '0.85rem', fontSize: '1rem' }}>
        {isLast ? 'See Results 🏆' : 'Continue →'}
      </GlassButton>
    </div>
  );
}

function CompleteScreen({ result, worldSlug, onReplay, onBack }: {
  result: SessionResult; worldSlug: string; onReplay: () => void; onBack: () => void;
}) {
  const pct = Math.round((result.correctCount / result.total) * 100);
  const allCorrect = result.correctCount === result.total;
  const passed = result.outcome === 'pass';
  const emoji = allCorrect ? '🏆' : passed ? '🌟' : '💪';
  const color = allCorrect ? 'var(--color-sunny-yellow)' : passed ? 'var(--color-mint-green)' : 'var(--color-peach)';
  const msg   = allCorrect ? 'Perfect run! All correct!' : passed ? 'Great decisions!' : 'Keep practising!';

  const [displayXP, setDisplayXP] = useState(0);
  useEffect(() => {
    let start = 0;
    const end = result.xpEarned;
    const step = end / (1200 / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= end) { setDisplayXP(end); clearInterval(timer); }
      else setDisplayXP(Math.round(start));
    }, 16);
    return () => clearInterval(timer);
  }, [result.xpEarned]);

  return (
    <div style={pageStyle}>
      <div style={{ ...kidCard, padding: '2rem', textAlign: 'center', marginBottom: '1.25rem', borderTop: `6px solid ${color}` }}>
        <div style={{ fontSize: '3.5rem', marginBottom: '0.5rem', animation: 'bounceIn 0.4s ease', display: 'inline-block' }}>{emoji}</div>
        <h1 style={{ fontSize: '2.25rem', fontWeight: 900, color }}>{result.correctCount}/{result.total}</h1>
        <p style={{ fontWeight: 800, color: 'var(--color-text-primary)', fontSize: '1.05rem', marginTop: '0.25rem' }}>{msg}</p>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.82rem', marginTop: '0.3rem', fontWeight: 600 }}>{pct}% correct decisions</p>
      </div>

      <div style={{ ...kidCard, padding: '1rem 1.25rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontWeight: 700, color: 'var(--color-text-primary)' }}>XP Earned</span>
        <span style={{ fontWeight: 900, fontSize: '1.2rem', color: 'var(--color-sunny-yellow)' }}>+{displayXP} XP</span>
      </div>

      {result.leveledUp && (
        <div style={{ ...kidCard, padding: '1rem', marginBottom: '1rem', borderTop: '4px solid var(--color-sunny-yellow)', textAlign: 'center', animation: 'bounceIn 0.4s ease' }}>
          <p style={{ fontWeight: 900, color: 'var(--color-sunny-yellow)', fontSize: '1rem' }}>🎉 Level Up!</p>
        </div>
      )}

      {allCorrect && (
        <div style={{ ...kidCard, padding: '1rem 1.25rem', marginBottom: '1.25rem', borderTop: '4px solid var(--color-sunny-yellow)', textAlign: 'center' }}>
          <p style={{ fontWeight: 800, color: 'var(--color-sunny-yellow)', fontSize: '0.9rem' }}>🌟 Bonus XP awarded for a perfect run!</p>
        </div>
      )}

      <div style={{ marginBottom: '0.75rem' }}>
        <CertificateButton achievementType="world" achievementId={worldSlug} achievementLabel={worldSlug.charAt(0).toUpperCase() + worldSlug.slice(1) + ' World'} />
      </div>

      <div style={{ display: 'flex', gap: '0.75rem' }}>
        <GlassButton variant="ghost" onClick={onBack} style={{ flex: 1, padding: '0.8rem' }}>← Back to World</GlassButton>
        <GlassButton variant="primary" onClick={onReplay} style={{ flex: 1, padding: '0.8rem' }}>New Scenario 🔄</GlassButton>
      </div>
    </div>
  );
}

const pageStyle: React.CSSProperties = { minHeight: '100vh', padding: '1.5rem', maxWidth: '560px', margin: '0 auto', background: 'var(--color-bg-main)', animation: 'slideUpFade 0.25s ease' };
const kidCard: React.CSSProperties = { background: 'white', borderRadius: '24px', boxShadow: '0 8px 24px rgba(79,195,247,0.12)', border: '1.5px solid rgba(79,195,247,0.1)' };
const backBtn: React.CSSProperties = { background: 'white', border: '1.5px solid rgba(79,195,247,0.2)', borderRadius: '12px', color: 'var(--color-text-secondary)', padding: '0.4rem 0.8rem', cursor: 'pointer', fontSize: '0.85rem', marginBottom: '1.25rem', display: 'block', fontFamily: 'var(--font-body)', fontWeight: 700, boxShadow: '0 2px 8px rgba(79,195,247,0.08)' };
