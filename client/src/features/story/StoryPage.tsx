import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../lib/api';
import { useGamificationStore } from '../../store/useGamificationStore';
import GlassButton from '../../components/GlassButton';
import GlassInput from '../../components/GlassInput';

interface StoryData {
  story: string; legalConceptsCovered: string[];
  endQuizQuestion: { text: string; options: string[]; correctIndex: number; explanation: string };
  characterName: string; setting: string; problem: string;
}

type Phase = 'form' | 'generating' | 'reading' | 'quiz' | 'result';

const SETTINGS = [
  { value: 'school',   label: 'School',   emoji: '🏫', accent: 'var(--world-school-accent)' },
  { value: 'internet', label: 'Internet', emoji: '🌐', accent: 'var(--world-internet-accent)' },
  { value: 'home',     label: 'Home',     emoji: '🏠', accent: 'var(--world-home-accent)' },
  { value: 'court',    label: 'Court',    emoji: '⚖️', accent: 'var(--world-court-accent)' },
];

const GENERATING_MESSAGES = [
  'Lexi is writing your story...',
  'Adding some legal twists...',
  'Making it exciting...',
  'Almost ready!',
];

export default function StoryPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { applyXPEvent } = useGamificationStore();

  const [phase, setPhase] = useState<Phase>('form');
  const [form, setForm] = useState({ characterName: '', setting: slug ?? 'school', problem: '' });
  const [storyData, setStoryData] = useState<StoryData | null>(null);
  const [paragraphs, setParagraphs] = useState<string[]>([]);
  const [pageIndex, setPageIndex] = useState(0);
  const [quizAnswer, setQuizAnswer] = useState<number | null>(null);
  const [quizRevealed, setQuizRevealed] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (storyData) {
      const paras = storyData.story.split('\n').map((p) => p.trim()).filter((p) => p.length > 0);
      setParagraphs(paras); setPageIndex(0);
    }
  }, [storyData]);

  async function handleGenerate() {
    if (!form.characterName.trim() || !form.problem.trim()) return;
    setError(''); setPhase('generating');
    try {
      const { data } = await api.post('/story/generate', form);
      setStoryData(data); setPhase('reading');
    } catch {
      setError('Failed to generate story. Please try again.'); setPhase('form');
    }
  }

  async function handleSave(xpEarned: number) {
    if (!storyData || saved) return;
    try {
      const { data } = await api.post('/story/save', { ...storyData, xpEarned });
      applyXPEvent({ amount: xpEarned, newXp: data.newXp, newLevel: data.newLevel, leveledUp: data.leveledUp });
      setSaved(true);
    } catch { /* silent */ }
  }

  if (phase === 'form') return (
    <StoryForm form={form} onChange={(f) => setForm(f)} onGenerate={handleGenerate} onBack={() => navigate(`/worlds/${slug}`)} error={error} />
  );
  if (phase === 'generating') return <GeneratingScreen />;
  if (phase === 'reading' && storyData && paragraphs.length > 0) return (
    <StoryReader storyData={storyData} paragraphs={paragraphs} pageIndex={pageIndex}
      onNext={() => { if (pageIndex < paragraphs.length - 1) setPageIndex((i) => i + 1); else setPhase('quiz'); }}
      onPrev={() => setPageIndex((i) => Math.max(0, i - 1))}
    />
  );
  if (phase === 'quiz' && storyData) return (
    <StoryQuiz question={storyData.endQuizQuestion} characterName={storyData.characterName}
      selected={quizAnswer} revealed={quizRevealed}
      onSelect={(i) => { if (!quizRevealed) setQuizAnswer(i); }}
      onReveal={() => setQuizRevealed(true)}
      onFinish={() => { const correct = quizAnswer === storyData.endQuizQuestion.correctIndex; handleSave(25 + (correct ? 20 : 0)); setPhase('result'); }}
    />
  );
  if (phase === 'result' && storyData) return (
    <StoryResult storyData={storyData} quizCorrect={quizAnswer === storyData.endQuizQuestion.correctIndex}
      saved={saved} onSave={() => handleSave(25)}
      onNew={() => { setPhase('form'); setStoryData(null); setQuizAnswer(null); setQuizRevealed(false); setSaved(false); }}
      onLibrary={() => navigate('/story/library')} onBack={() => navigate(`/worlds/${slug}`)}
    />
  );
  return null;
}

function StoryForm({ form, onChange, onGenerate, onBack, error }: {
  form: { characterName: string; setting: string; problem: string };
  onChange: (f: typeof form) => void; onGenerate: () => void; onBack: () => void; error: string;
}) {
  return (
    <div style={pageStyle}>
      <button onClick={onBack} style={backBtn}>← Back</button>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={pageTitle}>📖 Story Generator</h1>
        <p style={pageSub}>Create your own legal adventure story</p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem', marginBottom: '1.5rem' }}>
        <GlassInput id="charName" label="Character Name" placeholder="e.g. Aisha, Rohan, Maya..." value={form.characterName} onChange={(e) => onChange({ ...form, characterName: e.target.value })} />

        <div>
          <label style={{ fontWeight: 700, fontSize: '13px', color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: '0.03em', display: 'block', marginBottom: '8px' }}>
            Setting
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: '0.6rem' }}>
            {SETTINGS.map((s) => (
              <button key={s.value} onClick={() => onChange({ ...form, setting: s.value })} style={{
                background: form.setting === s.value ? `${s.accent}12` : 'white',
                border: `2px solid ${form.setting === s.value ? s.accent : 'rgba(79,195,247,0.15)'}`,
                borderRadius: '14px', padding: '0.75rem',
                cursor: 'pointer', fontFamily: 'var(--font-body)',
                display: 'flex', alignItems: 'center', gap: '0.5rem',
                color: form.setting === s.value ? s.accent : 'var(--color-text-primary)',
                fontWeight: form.setting === s.value ? 800 : 600, fontSize: '0.88rem',
                boxShadow: form.setting === s.value ? `0 4px 12px ${s.accent}25` : '0 2px 6px rgba(79,195,247,0.06)',
                transition: 'all 0.15s',
              }}>
                <span style={{ fontSize: '1.25rem' }}>{s.emoji}</span>
                {s.label}
                {form.setting === s.value && <span style={{ marginLeft: 'auto', fontSize: '0.8rem' }}>✓</span>}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label style={{ fontWeight: 700, fontSize: '13px', color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: '0.03em', display: 'block', marginBottom: '8px' }}>
            Problem they're facing
          </label>
          <textarea
            placeholder="e.g. Someone is spreading rumours about them online..."
            value={form.problem}
            onChange={(e) => onChange({ ...form, problem: e.target.value })}
            rows={3}
            style={{
              width: '100%', background: 'white',
              border: '2px solid #E0E0F0', borderRadius: '14px',
              padding: '0.8rem 1rem', color: 'var(--color-text-primary)',
              fontSize: '0.92rem', fontFamily: 'var(--font-body)',
              resize: 'none', outline: 'none', fontWeight: 600,
              transition: 'border 0.2s, box-shadow 0.2s',
            }}
            onFocus={(e) => { e.target.style.border = '2px solid var(--color-candy-pink)'; e.target.style.boxShadow = '0 0 0 3px rgba(255,107,157,0.12)'; }}
            onBlur={(e) => { e.target.style.border = '2px solid #E0E0F0'; e.target.style.boxShadow = 'none'; }}
          />
        </div>
      </div>

      {error && <p style={{ color: 'var(--color-coral)', fontSize: '0.85rem', marginBottom: '1rem', textAlign: 'center', fontWeight: 700 }}>{error}</p>}

      <GlassButton variant="primary" fullWidth onClick={onGenerate} disabled={!form.characterName.trim() || !form.problem.trim()} style={{ padding: '0.9rem', fontSize: '1rem' }}>
        Generate Story ✨
      </GlassButton>
    </div>
  );
}

function GeneratingScreen() {
  const [msgIdx, setMsgIdx] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setMsgIdx((i) => (i + 1) % GENERATING_MESSAGES.length), 2000);
    return () => clearInterval(t);
  }, []);
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1rem', background: 'var(--color-bg-main)' }}>
      <div className="dots-loader"><span /><span /><span /></div>
      <p style={{ fontWeight: 800, color: 'var(--color-text-primary)', fontSize: '1.1rem', animation: 'fadeIn 0.3s ease' }} key={msgIdx}>
        {GENERATING_MESSAGES[msgIdx]}
      </p>
    </div>
  );
}

function StoryReader({ storyData, paragraphs, pageIndex, onNext, onPrev }: {
  storyData: StoryData; paragraphs: string[]; pageIndex: number; onNext: () => void; onPrev: () => void;
}) {
  const isLast = pageIndex === paragraphs.length - 1;
  const progress = ((pageIndex + 1) / paragraphs.length) * 100;
  const activeSetting = SETTINGS.find((s) => s.value === storyData.setting);
  const accent = activeSetting?.accent ?? 'var(--color-lavender)';

  return (
    <div style={pageStyle}>
      <div style={{ marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 800, color: accent }}>📖 {storyData.characterName}'s Story</h2>
          <span style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)', fontWeight: 700 }}>{pageIndex + 1} / {paragraphs.length}</span>
        </div>
        {/* Page indicator dots */}
        <div style={{ display: 'flex', gap: '4px', justifyContent: 'center', marginBottom: '6px' }}>
          {paragraphs.map((_, i) => (
            <div key={i} style={{ width: i === pageIndex ? '16px' : '6px', height: '6px', borderRadius: '100px', background: i === pageIndex ? accent : 'rgba(79,195,247,0.2)', transition: 'all 0.3s ease' }} />
          ))}
        </div>
        <div style={{ height: '4px', background: 'rgba(79,195,247,0.1)', borderRadius: '100px', overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${progress}%`, background: accent, borderRadius: '100px', transition: 'width 0.4s ease' }} />
        </div>
      </div>

      {/* Story card */}
      <div style={{ ...kidCard, padding: '1.75rem', marginBottom: '1.25rem', minHeight: '220px', borderTop: `6px solid ${accent}`, display: 'flex', alignItems: 'center', animation: 'fadeIn 0.35s ease' }}>
        <p style={{ fontSize: '1.05rem', color: 'var(--color-text-primary)', lineHeight: 1.75, fontWeight: 600 }}>
          {paragraphs[pageIndex]}
        </p>
      </div>

      {storyData.legalConceptsCovered.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '1.25rem' }}>
          {storyData.legalConceptsCovered.map((c, i) => (
            <span key={`${c}-${i}`} style={{ background: `${accent}12`, border: `1px solid ${accent}25`, borderRadius: '100px', padding: '2px 10px', fontSize: '0.7rem', fontWeight: 700, color: accent }}>
              ⚖️ {c}
            </span>
          ))}
        </div>
      )}

      <div style={{ display: 'flex', gap: '0.75rem' }}>
        {pageIndex > 0 && (
          <GlassButton variant="ghost" onClick={onPrev} style={{ flex: 1, padding: '0.8rem' }}>← Previous</GlassButton>
        )}
        <GlassButton variant="primary" onClick={onNext} style={{ flex: 1, padding: '0.8rem' }}>
          {isLast ? 'Take the Quiz →' : 'Next →'}
        </GlassButton>
      </div>
    </div>
  );
}

function StoryQuiz({ question, characterName, selected, revealed, onSelect, onReveal, onFinish }: {
  question: { text: string; options: string[]; correctIndex: number; explanation: string };
  characterName: string; selected: number | null; revealed: boolean;
  onSelect: (i: number) => void; onReveal: () => void; onFinish: () => void;
}) {
  return (
    <div style={pageStyle}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={pageTitle}>🎯 Quick Quiz</h1>
        <p style={pageSub}>What did {characterName} learn?</p>
      </div>

      <div style={{ ...kidCard, padding: '1.5rem', marginBottom: '1.25rem', borderTop: '6px solid var(--color-sky-blue)' }}>
        <p style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--color-text-primary)', lineHeight: 1.55 }}>{question.text}</p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginBottom: '1.1rem' }}>
        {question.options.map((opt, i) => {
          let bg = 'white', border = '2.5px solid rgba(79,195,247,0.1)', color = 'var(--color-text-primary)';
          let anim = '';
          if (revealed) {
            if (i === question.correctIndex) { bg = '#E8F5E9'; border = '2.5px solid var(--color-mint-green)'; color = 'var(--color-mint-green)'; anim = 'bounceIn 0.4s ease'; }
            else if (i === selected) { bg = '#FFF0F0'; border = '2.5px solid var(--color-coral)'; color = 'var(--color-coral)'; }
          } else if (selected === i) {
            bg = 'rgba(79,195,247,0.08)'; border = '2.5px solid var(--color-sky-blue)'; color = 'var(--color-sky-blue)';
          }
          return (
            <button key={i} onClick={() => onSelect(i)} disabled={revealed} style={{
              background: bg, border, borderRadius: '16px', padding: '0.9rem 1.1rem', minHeight: '60px',
              cursor: revealed ? 'default' : 'pointer', textAlign: 'left', color, fontWeight: 700,
              fontSize: '0.92rem', fontFamily: 'var(--font-body)', transition: 'all 0.15s',
              display: 'flex', alignItems: 'center', gap: '0.75rem',
              boxShadow: '0 2px 8px rgba(79,195,247,0.06)', animation: anim || 'none',
            }}>
              <span style={{ width: '24px', height: '24px', borderRadius: '50%', background: 'rgba(79,195,247,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 800, flexShrink: 0, color: 'var(--color-sky-blue)' }}>
                {revealed && i === question.correctIndex ? '✓' : revealed && i === selected && i !== question.correctIndex ? '✗' : String.fromCharCode(65 + i)}
              </span>
              {opt}
            </button>
          );
        })}
      </div>

      {revealed && (
        <div style={{ background: selected === question.correctIndex ? 'var(--color-mint-green)' : 'var(--color-coral)', borderRadius: '16px', padding: '1rem 1.1rem', marginBottom: '1.1rem', animation: 'bounceIn 0.4s ease' }}>
          <p style={{ fontSize: '0.75rem', fontWeight: 800, color: 'white', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            {selected === question.correctIndex ? '✓ Correct!' : '✗ Not quite'}
          </p>
          <p style={{ fontSize: '0.85rem', color: 'white', lineHeight: 1.55 }}>{question.explanation}</p>
        </div>
      )}

      {!revealed && selected !== null && (
        <GlassButton variant="primary" fullWidth onClick={onReveal} style={{ padding: '0.85rem' }}>Check Answer</GlassButton>
      )}
      {revealed && (
        <GlassButton variant="yellow" fullWidth onClick={onFinish} style={{ padding: '0.85rem' }}>Finish & Save 💾</GlassButton>
      )}
    </div>
  );
}

function StoryResult({ storyData, quizCorrect, saved, onSave, onNew, onLibrary, onBack }: {
  storyData: StoryData; quizCorrect: boolean; saved: boolean;
  onSave: () => void; onNew: () => void; onLibrary: () => void; onBack: () => void;
}) {
  const xp = 25 + (quizCorrect ? 20 : 0);
  const activeSetting = SETTINGS.find((s) => s.value === storyData.setting);
  const accent = activeSetting?.accent ?? 'var(--color-lavender)';

  return (
    <div style={pageStyle}>
      <div style={{ ...kidCard, padding: '2rem', textAlign: 'center', marginBottom: '1.25rem', borderTop: `6px solid ${accent}` }}>
        <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>📖</div>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 900, color: accent }}>Story Complete!</h1>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.88rem', marginTop: '0.35rem', fontWeight: 600 }}>
          {storyData.characterName}'s adventure in {storyData.setting}
        </p>
        <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          {storyData.legalConceptsCovered.map((c, i) => (
            <span key={`${c}-${i}`} style={{ background: `${accent}12`, border: `1px solid ${accent}25`, borderRadius: '100px', padding: '2px 10px', fontSize: '0.72rem', fontWeight: 700, color: accent }}>
              ⚖️ {c}
            </span>
          ))}
        </div>
      </div>

      <div style={{ ...kidCard, padding: '1rem 1.25rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontWeight: 700, color: 'var(--color-text-primary)' }}>XP Earned</span>
        <span style={{ fontWeight: 900, fontSize: '1.2rem', color: 'var(--color-sunny-yellow)' }}>+{xp} XP</span>
      </div>

      {quizCorrect && (
        <div style={{ ...kidCard, padding: '0.85rem 1.25rem', marginBottom: '1rem', borderTop: '4px solid var(--color-mint-green)', textAlign: 'center' }}>
          <p style={{ fontWeight: 700, color: 'var(--color-mint-green)', fontSize: '0.88rem' }}>🎯 +20 bonus XP for getting the quiz right!</p>
        </div>
      )}

      {saved ? (
        <div style={{ background: 'rgba(78,205,196,0.1)', border: '1.5px solid rgba(78,205,196,0.3)', borderRadius: '16px', padding: '0.85rem 1.25rem', marginBottom: '1.25rem', textAlign: 'center', animation: 'bounceIn 0.4s ease' }}>
          <p style={{ fontWeight: 800, color: 'var(--color-mint-green)', fontSize: '0.88rem' }}>✅ Saved to your Story Library!</p>
        </div>
      ) : (
        <GlassButton variant="primary" fullWidth onClick={onSave} style={{ marginBottom: '0.75rem', padding: '0.8rem' }}>💾 Save to Library</GlassButton>
      )}

      <div style={{ display: 'flex', gap: '0.75rem' }}>
        <GlassButton variant="ghost" onClick={onBack} style={{ flex: 1, padding: '0.75rem' }}>← World</GlassButton>
        <GlassButton variant="ghost" onClick={onLibrary} style={{ flex: 1, padding: '0.75rem' }}>📚 Library</GlassButton>
        <GlassButton variant="primary" onClick={onNew} style={{ flex: 1, padding: '0.75rem' }}>New Story</GlassButton>
      </div>
    </div>
  );
}

const pageStyle: React.CSSProperties = { minHeight: '100vh', padding: '1.5rem', maxWidth: '560px', margin: '0 auto', background: 'var(--color-bg-main)', animation: 'slideUpFade 0.25s ease' };
const kidCard: React.CSSProperties = { background: 'white', borderRadius: '24px', boxShadow: '0 8px 24px rgba(79,195,247,0.12)', border: '1.5px solid rgba(79,195,247,0.1)' };
const backBtn: React.CSSProperties = { background: 'white', border: '1.5px solid rgba(79,195,247,0.2)', borderRadius: '12px', color: 'var(--color-text-secondary)', padding: '0.4rem 0.8rem', cursor: 'pointer', fontSize: '0.85rem', marginBottom: '1.25rem', display: 'block', fontFamily: 'var(--font-body)', fontWeight: 700, boxShadow: '0 2px 8px rgba(79,195,247,0.08)' };
const pageTitle: React.CSSProperties = { fontSize: '22px', fontWeight: 800, color: 'var(--color-text-primary)' };
const pageSub: React.CSSProperties = { color: 'var(--color-text-secondary)', fontSize: '0.88rem', marginTop: '4px', fontWeight: 600 };
