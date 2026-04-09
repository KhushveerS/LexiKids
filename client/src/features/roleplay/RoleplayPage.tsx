import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../lib/api';
import { useGamificationStore } from '../../store/useGamificationStore';
import { useVoice } from '../../hooks/useVoice';
import GlassButton from '../../components/GlassButton';

interface Template {
  templateId: string; name: string; kidRole: string; aiCharacter: string;
  aiCharacterEmoji: string; openingLine: string; scenarioGoal: string;
  topic: string; color: string; glow: string;
}
interface TranscriptEntry { role: 'user' | 'assistant'; content: string; }
type Phase = 'templates' | 'intro' | 'session' | 'ending' | 'summary';

export default function RoleplayPage() {
  const navigate = useNavigate();
  const { applyXPEvent } = useGamificationStore();

  const [phase, setPhase] = useState<Phase>('templates');
  const [templates, setTemplates] = useState<Template[]>([]);
  const [selected, setSelected] = useState<Template | null>(null);
  const [sessionId, setSessionId] = useState('');
  const [transcript, setTranscript] = useState<TranscriptEntry[]>([]);
  const [summary, setSummary] = useState('');
  const [xpEarned, setXpEarned] = useState(0);
  const [aiSpeaking, setAiSpeaking] = useState(false);
  const [permissionError, setPermissionError] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  // Always-current refs to avoid stale closures in the voice callback
  const transcriptRef = useRef<TranscriptEntry[]>([]);
  const sessionIdRef = useRef('');
  const aiSpeakingRef = useRef(false);

  // Keep refs in sync with state
  useEffect(() => { transcriptRef.current = transcript; }, [transcript]);
  useEffect(() => { sessionIdRef.current = sessionId; }, [sessionId]);
  useEffect(() => { aiSpeakingRef.current = aiSpeaking; }, [aiSpeaking]);

  useEffect(() => { api.get('/roleplay/templates').then(({ data }) => setTemplates(data)); }, []);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [transcript]);

  // Stable callback — reads from refs so it never goes stale
  const handleTranscript = useCallback(async (userLine: string) => {
    if (!sessionIdRef.current) return;

    const latest = transcriptRef.current;
    const newTranscript: TranscriptEntry[] = [...latest, { role: 'user', content: userLine }];
    setTranscript(newTranscript);
    transcriptRef.current = newTranscript;

    try {
      const { data } = await api.post('/roleplay/turn', {
        sessionId: sessionIdRef.current,
        userLine,
        transcript: newTranscript,
      });
      const aiLine: string = data.aiLine;
      const withAI: TranscriptEntry[] = [...newTranscript, { role: 'assistant', content: aiLine }];
      setTranscript(withAI);
      transcriptRef.current = withAI;

      aiSpeakingRef.current = true;
      setAiSpeaking(true);
      await speakText(aiLine);
      aiSpeakingRef.current = false;
      setAiSpeaking(false);
    } catch {
      aiSpeakingRef.current = false;
      setAiSpeaking(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { voiceState, toggleRecording, speakText, setVoiceState } = useVoice(handleTranscript);

  // Wrap toggleRecording to catch microphone permission errors gracefully
  async function handleMicClick() {
    setPermissionError('');
    try {
      // Check permission before toggling — gives a clear error message
      if (voiceState === 'idle') {
        const perm = await navigator.permissions.query({ name: 'microphone' as PermissionName });
        if (perm.state === 'denied') {
          setPermissionError('Microphone access is blocked. Please allow it in your browser settings and reload.');
          return;
        }
      }
      toggleRecording();
    } catch {
      // permissions API not supported — just try anyway
      toggleRecording();
    }
  }

  async function startSession(template: Template) { setSelected(template); setPhase('intro'); }

  async function beginSession() {
    if (!selected) return;
    try {
      const { data } = await api.post('/roleplay/start', { templateId: selected.templateId });
      setSessionId(data.sessionId);
      sessionIdRef.current = data.sessionId;
      const opening: TranscriptEntry[] = [{ role: 'assistant', content: data.openingLine }];
      setTranscript(opening);
      transcriptRef.current = opening;
      aiSpeakingRef.current = true;
      setAiSpeaking(true);
      await speakText(data.openingLine);
      aiSpeakingRef.current = false;
      setAiSpeaking(false);
      setPhase('session');
    } catch { setPhase('templates'); }
  }

  async function endSession() {
    setPhase('ending');
    try {
      const { data } = await api.post('/roleplay/end', { sessionId: sessionIdRef.current });
      setSummary(data.summary); setXpEarned(data.xpEarned);
      applyXPEvent({ amount: data.xpEarned, newXp: data.newXp, newLevel: data.newLevel, leveledUp: data.leveledUp });
      setPhase('summary');
    } catch { setPhase('summary'); }
  }

  /* ── Templates ── */
  if (phase === 'templates') return (
    <div style={pageStyle}>
      <button onClick={() => navigate('/home')} style={backBtn}>← Home</button>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '22px', fontWeight: 800, color: 'var(--color-text-primary)' }}>🎙️ Roleplay Mode</h1>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.88rem', marginTop: '4px', fontWeight: 600 }}>
          Practice real conversations with AI characters
        </p>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        {templates.map((t) => (
          <button key={t.templateId} onClick={() => startSession(t)} style={{
            background: 'white', border: '1.5px solid rgba(79,195,247,0.12)',
            borderRadius: '24px', padding: '1.25rem', cursor: 'pointer', textAlign: 'left',
            fontFamily: 'var(--font-body)', transition: 'transform 0.15s, box-shadow 0.15s',
            boxShadow: '0 4px 16px rgba(79,195,247,0.08)',
          }}
            onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 12px 32px rgba(79,195,247,0.18)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 4px 16px rgba(79,195,247,0.08)'; }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', marginBottom: '0.6rem' }}>
              <span style={{ fontSize: '2.25rem' }}>{t.aiCharacterEmoji}</span>
              <div>
                <p style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--color-candy-pink)' }}>{t.name}</p>
                <p style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)', marginTop: '2px', fontWeight: 600 }}>{t.topic}</p>
              </div>
            </div>
            <p style={{ fontSize: '0.82rem', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
              <span style={{ fontWeight: 800, color: 'var(--color-sky-blue)' }}>You are: </span>{t.kidRole}
            </p>
            <p style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)', marginTop: '4px', lineHeight: 1.4, fontWeight: 600 }}>
              🎯 Goal: {t.scenarioGoal}
            </p>
          </button>
        ))}
      </div>
    </div>
  );

  /* ── Intro ── */
  if (phase === 'intro' && selected) return (
    <div style={{ ...pageStyle, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
      <div style={{ ...kidCard, padding: '2.5rem', maxWidth: '400px', width: '100%', borderTop: '6px solid var(--color-candy-pink)' }}>
        <div style={{ fontSize: '4rem', marginBottom: '1rem', animation: 'floatUp 3s ease infinite', display: 'inline-block' }}>{selected.aiCharacterEmoji}</div>
        <h2 style={{ fontSize: '22px', fontWeight: 800, color: 'var(--color-candy-pink)', marginBottom: '0.5rem' }}>{selected.name}</h2>
        <div style={{ background: 'rgba(255,107,157,0.06)', border: '1.5px solid rgba(255,107,157,0.15)', borderRadius: '14px', padding: '0.85rem', margin: '1rem 0', textAlign: 'left' }}>
          <p style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-candy-pink)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '4px' }}>You are</p>
          <p style={{ fontSize: '0.88rem', color: 'var(--color-text-secondary)', lineHeight: 1.5, fontWeight: 600 }}>{selected.kidRole}</p>
        </div>
        <div style={{ background: 'rgba(79,195,247,0.06)', border: '1.5px solid rgba(79,195,247,0.15)', borderRadius: '14px', padding: '0.85rem', margin: '0 0 1.25rem', textAlign: 'left' }}>
          <p style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-sky-blue)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '4px' }}>🎯 Your goal</p>
          <p style={{ fontSize: '0.88rem', color: 'var(--color-text-secondary)', lineHeight: 1.5, fontWeight: 600 }}>{selected.scenarioGoal}</p>
        </div>
        {/* Mic permission hint */}
        <div style={{ background: 'rgba(78,205,196,0.06)', border: '1.5px solid rgba(78,205,196,0.2)', borderRadius: '12px', padding: '0.65rem 0.9rem', marginBottom: '1.25rem', textAlign: 'left' }}>
          <p style={{ fontSize: '0.75rem', color: 'var(--color-mint-green)', fontWeight: 700 }}>
            🎙️ Your browser will ask for microphone permission — tap Allow to speak.
          </p>
        </div>
        <GlassButton variant="primary" fullWidth onClick={beginSession} style={{ padding: '0.9rem', fontSize: '1rem' }}>
          Start Roleplay 🎙️
        </GlassButton>
        <button onClick={() => setPhase('templates')} style={{ marginTop: '0.75rem', background: 'none', border: 'none', color: 'var(--color-text-muted)', cursor: 'pointer', fontSize: '0.85rem', fontFamily: 'var(--font-body)', fontWeight: 600 }}>
          ← Choose different scenario
        </button>
      </div>
    </div>
  );

  /* ── Session ── */
  if ((phase === 'session' || phase === 'ending') && selected) {
    const micColor = voiceState === 'recording' ? 'var(--color-coral)' : voiceState === 'processing' ? 'var(--color-peach)' : 'var(--color-lavender)';
    const isDisabled = aiSpeaking || phase === 'ending' || voiceState === 'processing';

    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', maxWidth: '520px', margin: '0 auto', padding: '1.25rem', background: 'transparent' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
          <span style={{ fontSize: '2rem' }}>{selected.aiCharacterEmoji}</span>
          <div style={{ flex: 1 }}>
            <p style={{ fontWeight: 800, fontSize: '0.95rem', color: 'var(--color-candy-pink)' }}>{selected.aiCharacter}</p>
            <p style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)', fontWeight: 600 }}>
              {aiSpeaking ? '🔊 Speaking...'
                : voiceState === 'recording' ? '🔴 Listening...'
                : voiceState === 'processing' ? '⏳ Transcribing...'
                : 'Tap the mic to speak'}
            </p>
          </div>
          <GlassButton variant="danger" onClick={endSession} disabled={phase === 'ending'} style={{ padding: '0.4rem 0.85rem', fontSize: '0.8rem' }}>
            {phase === 'ending' ? 'Ending...' : 'End Session'}
          </GlassButton>
        </div>

        {/* Transcript */}
        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1rem', paddingRight: '4px' }}>
          {transcript.length === 0 && (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-text-muted)', fontSize: '0.85rem', fontWeight: 600 }}>
              Tap the mic button below to start speaking 👇
            </div>
          )}
          {transcript.map((entry, i) => {
            const isUser = entry.role === 'user';
            return (
              <div key={i} style={{ display: 'flex', justifyContent: isUser ? 'flex-end' : 'flex-start', gap: '0.5rem', alignItems: 'flex-end', animation: 'slideUpFade 0.2s ease' }}>
                {!isUser && <span style={{ fontSize: '1.5rem', flexShrink: 0 }}>{selected.aiCharacterEmoji}</span>}
                <div style={{
                  maxWidth: '78%',
                  background: isUser ? 'linear-gradient(135deg, var(--color-sky-blue), var(--color-mint-green))' : 'white',
                  border: isUser ? 'none' : '1.5px solid var(--color-lavender)',
                  borderLeft: isUser ? undefined : '3px solid var(--color-candy-pink)',
                  borderRadius: isUser ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                  padding: '0.65rem 0.9rem',
                  fontSize: '0.88rem',
                  color: isUser ? 'white' : 'var(--color-text-primary)',
                  lineHeight: 1.55, fontWeight: 600,
                  boxShadow: isUser ? '0 4px 12px rgba(79,195,247,0.2)' : '0 2px 8px rgba(179,157,219,0.15)',
                }}>
                  {entry.content}
                </div>
              </div>
            );
          })}
          <div ref={bottomRef} />
        </div>

        {/* Permission error */}
        {permissionError && (
          <div style={{ background: 'rgba(255,107,107,0.08)', border: '1.5px solid var(--color-coral)', borderRadius: '14px', padding: '0.75rem 1rem', marginBottom: '0.75rem' }}>
            <p style={{ fontSize: '0.8rem', color: 'var(--color-coral)', fontWeight: 700 }}>⚠️ {permissionError}</p>
          </div>
        )}

        {/* Mic button */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', paddingBottom: '0.5rem' }}>
          <button
            onClick={handleMicClick}
            disabled={isDisabled}
            aria-label={voiceState === 'recording' ? 'Stop recording' : 'Start recording'}
            style={{
              width: '80px', height: '80px', borderRadius: '50%',
              background: voiceState === 'recording'
                ? 'linear-gradient(135deg, var(--color-coral), #ff4444)'
                : isDisabled
                ? 'rgba(160,160,192,0.3)'
                : 'linear-gradient(135deg, var(--color-candy-pink), var(--color-lavender))',
              border: `3px solid ${micColor}`,
              cursor: isDisabled ? 'not-allowed' : 'pointer',
              fontSize: '2.2rem',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: voiceState === 'recording'
                ? '0 0 0 8px rgba(255,107,107,0.2), 0 8px 28px rgba(255,107,107,0.4)'
                : isDisabled
                ? 'none'
                : '0 8px 28px rgba(255,107,157,0.4)',
              transition: 'all 0.2s ease',
              animation: voiceState === 'recording' ? 'pulse 0.8s ease-in-out infinite' : 'none',
              opacity: isDisabled && voiceState !== 'recording' ? 0.5 : 1,
            }}
          >
            {voiceState === 'recording' ? '⏹️'
              : voiceState === 'processing' ? '⏳'
              : aiSpeaking ? '🔊'
              : '🎙️'}
          </button>

          <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', textAlign: 'center', fontWeight: 700 }}>
            {voiceState === 'recording'
              ? 'Recording... tap to stop'
              : voiceState === 'processing'
              ? 'Transcribing your speech...'
              : aiSpeaking
              ? 'AI is speaking...'
              : 'Tap to speak'}
          </p>

          {/* Visual recording indicator */}
          {voiceState === 'recording' && (
            <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
              {[0, 1, 2, 3, 4].map((i) => (
                <div key={i} style={{
                  width: '4px',
                  borderRadius: '2px',
                  background: 'var(--color-coral)',
                  animation: `dotBounce 0.8s ease-in-out ${i * 0.1}s infinite`,
                  height: `${8 + (i % 3) * 6}px`,
                }} />
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  /* ── Summary ── */
  if (phase === 'summary') return (
    <div style={{ ...pageStyle, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ ...kidCard, padding: '2.5rem', maxWidth: '420px', width: '100%', textAlign: 'center', borderTop: '6px solid var(--color-lavender)', animation: 'bounceIn 0.4s ease' }}>
        <div style={{ fontSize: '3.5rem', marginBottom: '0.75rem' }}>🌟</div>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--color-lavender)', marginBottom: '1rem' }}>Session Complete!</h1>
        <div style={{ background: 'rgba(179,157,219,0.08)', border: '1.5px solid rgba(179,157,219,0.2)', borderRadius: '16px', padding: '1rem', marginBottom: '1.25rem', textAlign: 'left' }}>
          <p style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-lavender)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.5rem' }}>📋 How you did</p>
          <p style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)', lineHeight: 1.6, fontWeight: 600 }}>
            {summary || 'Great job completing the roleplay session!'}
          </p>
        </div>
        <div style={{ ...kidCard, padding: '0.85rem 1.25rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontWeight: 700, color: 'var(--color-text-primary)' }}>XP Earned</span>
          <span style={{ fontWeight: 900, fontSize: '1.2rem', color: 'var(--color-sunny-yellow)' }}>+{xpEarned} XP</span>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <GlassButton variant="ghost" onClick={() => navigate('/home')} style={{ flex: 1, padding: '0.75rem' }}>← Home</GlassButton>
          <GlassButton variant="primary" onClick={() => {
            setPhase('templates');
            setTranscript([]); transcriptRef.current = [];
            setSummary(''); setSessionId(''); sessionIdRef.current = '';
          }} style={{ flex: 1, padding: '0.75rem' }}>
            Play Again
          </GlassButton>
        </div>
      </div>
    </div>
  );

  return null;
}

const pageStyle: React.CSSProperties = {
  minHeight: '100vh', padding: '1.5rem', maxWidth: '560px', margin: '0 auto',
  background: 'transparent', animation: 'slideUpFade 0.25s ease',
};
const kidCard: React.CSSProperties = {
  background: 'white', borderRadius: '24px',
  boxShadow: '0 8px 24px rgba(79,195,247,0.12)', border: '1.5px solid rgba(79,195,247,0.1)',
};
const backBtn: React.CSSProperties = {
  background: 'white', border: '1.5px solid rgba(79,195,247,0.2)', borderRadius: '12px',
  color: 'var(--color-text-secondary)', padding: '0.4rem 0.8rem', cursor: 'pointer',
  fontSize: '0.85rem', marginBottom: '1.25rem', display: 'block',
  fontFamily: 'var(--font-body)', fontWeight: 700, boxShadow: '0 2px 8px rgba(79,195,247,0.08)',
};
