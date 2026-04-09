import { useRef, useEffect, useState, FormEvent } from 'react';
import { useCompanionStore } from '../../store/useCompanionStore';
import { useAuthStore } from '../../store/useAuthStore';
import LexiAvatar from '../../components/LexiAvatar';
import { useVoice } from '../../hooks/useVoice';
import api from '../../lib/api';

export default function LexiDrawer() {
  const { open, messages, lexiState, setOpen, addMessage, appendToLast, setLexiState, finishStreaming } = useCompanionStore();
  const user = useAuthStore((s) => s.user);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [analyzingImage, setAnalyzingImage] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { voiceState, toggleRecording, speakText, setVoiceState } = useVoice(
    async (transcript) => {
      addMessage({ role: 'user', content: `🎙️ ${transcript}` });
      addMessage({ role: 'assistant', content: '', streaming: true });
      setLexiState('thinking');
      try {
        const history = messages.filter((m) => m.content).map((m) => ({ role: m.role, content: m.content }));
        const { data } = await api.post('/voice/respond', { text: transcript, history });
        appendToLast(data.reply ?? '');
        finishStreaming();
        await speakText(data.reply ?? '');
      } catch {
        finishStreaming();
        setVoiceState('idle');
      }
    }
  );

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);
  useEffect(() => { if (open) setTimeout(() => inputRef.current?.focus(), 300); }, [open]);

  useEffect(() => {
    if (voiceState === 'speaking') setLexiState('talking');
    else if (voiceState === 'processing') setLexiState('thinking');
    else if (voiceState === 'idle' && lexiState === 'talking') setLexiState('happy');
  }, [voiceState]);

  async function handleSend(e: FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || sending) return;
    setInput('');
    setSending(true);
    setLexiState('thinking');
    addMessage({ role: 'user', content: text });
    addMessage({ role: 'assistant', content: '', streaming: true });
    try {
      const history = messages.filter((m) => m.content).map((m) => ({ role: m.role, content: m.content }));
      const response = await fetch('/api/companion/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${useAuthStore.getState().accessToken}` },
        body: JSON.stringify({ message: text, history }),
      });
      if (!response.ok || !response.body) throw new Error('Stream failed');
      setLexiState('talking');
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        for (const line of decoder.decode(value).split('\n')) {
          if (!line.startsWith('data: ')) continue;
          const payload = line.slice(6).trim();
          if (payload === '[DONE]') break;
          try { const { chunk } = JSON.parse(payload); if (chunk) appendToLast(chunk); } catch { /* skip */ }
        }
      }
      finishStreaming();
    } catch {
      finishStreaming();
      appendToLast("Oops, I had a hiccup! Try asking me again 😅");
    } finally {
      setSending(false);
    }
  }

  async function handleImageSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';

    const compressImage = (file: File): Promise<{ base64: string; dataUrl: string; mimeType: string }> =>
      new Promise((resolve) => {
        const img = new Image();
        const url = URL.createObjectURL(file);
        img.onload = () => {
          const MAX = 800;
          const scale = Math.min(1, MAX / Math.max(img.width, img.height));
          const canvas = document.createElement('canvas');
          canvas.width  = Math.round(img.width  * scale);
          canvas.height = Math.round(img.height * scale);
          canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
          URL.revokeObjectURL(url);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
          resolve({ base64: dataUrl.split(',')[1], dataUrl, mimeType: 'image/jpeg' });
        };
        img.src = url;
      });

    const { base64, dataUrl, mimeType } = await compressImage(file);
    addMessage({ role: 'user', content: '🔍 Spot the Law Break — analyzing this image...', imagePreview: dataUrl });
    addMessage({ role: 'assistant', content: '', streaming: true });
    setLexiState('thinking');
    setAnalyzingImage(true);

    try {
      const response = await fetch('/api/companion/analyze-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${useAuthStore.getState().accessToken}` },
        body: JSON.stringify({ imageBase64: base64, mimeType }),
      });
      if (!response.ok || !response.body) throw new Error('Analysis failed');
      setLexiState('talking');
      const streamReader = response.body.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await streamReader.read();
        if (done) break;
        for (const line of decoder.decode(value).split('\n')) {
          if (!line.startsWith('data: ')) continue;
          const payload = line.slice(6).trim();
          if (payload === '[DONE]') break;
          try { const { chunk } = JSON.parse(payload); if (chunk) appendToLast(chunk); } catch { /* skip */ }
        }
      }
      finishStreaming();
    } catch {
      finishStreaming();
      appendToLast("I couldn't analyze that image. Try sending it again! 😊");
    } finally {
      setAnalyzingImage(false);
    }
  }

  if (!open) return null;

  const isVoiceActive = voiceState !== 'idle';
  const isBusy = sending || analyzingImage || isVoiceActive;
  const micColor = voiceState === 'recording' ? 'var(--color-coral)' : voiceState === 'processing' ? 'var(--color-peach)' : voiceState === 'speaking' ? 'var(--color-mint-green)' : 'var(--color-lavender)';

  return (
    <>
      <div onClick={() => setOpen(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(45,45,91,0.4)', zIndex: 998, backdropFilter: 'blur(4px)' }} />

      <div style={{
        position: 'fixed', bottom: 0, right: 0,
        width: '100%', maxWidth: '420px',
        height: '75vh', maxHeight: '620px',
        zIndex: 999,
        background: 'linear-gradient(180deg, #F8F0FF 0%, #F0F8FF 100%)',
        border: '1.5px solid rgba(179,157,219,0.3)', borderBottom: 'none',
        borderRadius: '24px 24px 0 0',
        display: 'flex', flexDirection: 'column',
        boxShadow: '0 -8px 48px rgba(255,107,157,0.15)',
        animation: 'slideUp 0.35s cubic-bezier(0.34,1.56,0.64,1)',
      }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '1rem 1.25rem', borderBottom: '1.5px solid rgba(179,157,219,0.15)', flexShrink: 0 }}>
          <LexiAvatar state={voiceState === 'speaking' ? 'talking' : analyzingImage ? 'thinking' : lexiState} size={40} />
          <div style={{ flex: 1 }}>
            <p style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--color-text-primary)' }}>Lexi</p>
            <p style={{ fontSize: '0.72rem', color: 'var(--color-text-secondary)', marginTop: '1px' }}>
              {analyzingImage ? '🔍 Analysing image...' : voiceState === 'recording' ? '🔴 Recording...' : voiceState === 'processing' ? '⏳ Processing...' : voiceState === 'speaking' ? '🔊 Speaking...' : lexiState === 'thinking' ? 'Thinking...' : 'Your AI legal guide'}
            </p>
          </div>
          <button onClick={() => setOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--color-text-muted)', cursor: 'pointer', fontSize: '1.25rem', padding: '4px', lineHeight: 1 }}>✕</button>
        </div>

        {/* Messages */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {messages.length === 0 && <WelcomeMessage username={user?.username} />}
          {messages.map((msg, i) => <MessageBubble key={i} msg={msg} />)}
          <div ref={bottomRef} />
        </div>

        {/* Input row */}
        <form onSubmit={handleSend} style={{ padding: '0.85rem 1rem', borderTop: '1.5px solid rgba(179,157,219,0.15)', display: 'flex', gap: '0.5rem', flexShrink: 0, alignItems: 'center', background: 'white', borderRadius: '0 0 0 0' }}>
          <input ref={fileInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleImageSelect} />

          <button type="button" onClick={() => fileInputRef.current?.click()} disabled={isBusy} title="Spot the Law Break — upload an image"
            style={{
              width: '38px', height: '38px', borderRadius: '12px', flexShrink: 0,
              background: analyzingImage ? 'rgba(255,214,10,0.15)' : 'rgba(79,195,247,0.1)',
              border: `1.5px solid ${analyzingImage ? 'var(--color-sunny-yellow)' : 'rgba(79,195,247,0.2)'}`,
              cursor: isBusy ? 'not-allowed' : 'pointer', fontSize: '1rem',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              opacity: isBusy && !analyzingImage ? 0.5 : 1,
              transition: 'all 0.15s',
            }}>
            {analyzingImage ? '⏳' : '📷'}
          </button>

          <button type="button" onClick={toggleRecording} disabled={sending || analyzingImage} title={voiceState === 'recording' ? 'Click to stop' : 'Click to speak'}
            style={{
              width: '38px', height: '38px', borderRadius: '50%', flexShrink: 0,
              background: voiceState === 'recording' ? 'rgba(255,107,107,0.15)' : 'rgba(179,157,219,0.15)',
              border: `1.5px solid ${micColor}`,
              cursor: 'pointer', fontSize: '1rem',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: voiceState === 'recording' ? '0 0 12px rgba(255,107,107,0.3)' : 'none',
              transition: 'all 0.15s',
              animation: voiceState === 'recording' ? 'pulse 1s ease-in-out infinite' : 'none',
            }}>
            {voiceState === 'recording' ? '🔴' : voiceState === 'processing' ? '⏳' : voiceState === 'speaking' ? '🔊' : '🎙️'}
          </button>

          <input ref={inputRef} value={input} onChange={(e) => setInput(e.target.value)}
            placeholder={isBusy ? 'Lexi is busy...' : 'Ask Lexi anything...'}
            disabled={isBusy}
            style={{
              flex: 1, background: 'white',
              border: '2px solid var(--color-lavender)', borderRadius: '14px',
              padding: '0.65rem 0.9rem', color: 'var(--color-text-primary)',
              fontSize: '0.9rem', fontFamily: 'var(--font-body)', outline: 'none',
              transition: 'border 0.2s, box-shadow 0.2s',
              fontWeight: 600,
            }}
            onFocus={(e) => { e.target.style.border = '2px solid var(--color-candy-pink)'; e.target.style.boxShadow = '0 0 0 3px rgba(255,107,157,0.15)'; }}
            onBlur={(e) => { e.target.style.border = '2px solid var(--color-lavender)'; e.target.style.boxShadow = 'none'; }}
          />
          <button type="submit" disabled={isBusy || !input.trim()} style={{
            background: isBusy || !input.trim() ? 'rgba(179,157,219,0.2)' : 'linear-gradient(135deg, var(--color-candy-pink), var(--color-lavender))',
            border: 'none', borderRadius: '12px',
            padding: '0.65rem 0.9rem', color: 'white',
            cursor: isBusy || !input.trim() ? 'not-allowed' : 'pointer',
            fontSize: '1.1rem', transition: 'all 0.15s', flexShrink: 0,
            boxShadow: isBusy || !input.trim() ? 'none' : '0 4px 12px rgba(255,107,157,0.3)',
          }}>
            {sending ? '⏳' : '➤'}
          </button>
        </form>
      </div>
    </>
  );
}

function WelcomeMessage({ username }: { username?: string }) {
  return (
    <div style={{
      background: 'white',
      border: '1.5px solid rgba(179,157,219,0.3)',
      borderLeft: '3px solid var(--color-candy-pink)',
      borderRadius: '18px 18px 18px 4px',
      padding: '1rem', textAlign: 'center',
      animation: 'slideUpFade 0.2s ease',
    }}>
      <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>👋</div>
      <p style={{ fontWeight: 800, color: 'var(--color-text-primary)', fontSize: '0.95rem' }}>Hey {username ?? 'there'}!</p>
      <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.82rem', marginTop: '0.35rem', lineHeight: 1.5 }}>
        Type, tap 🎙️ to speak, or tap 📷 to spot legal issues in an image!
      </p>
    </div>
  );
}

function MessageBubble({ msg }: { msg: { role: string; content: string; streaming?: boolean; imagePreview?: string } }) {
  const isUser = msg.role === 'user';
  return (
    <div style={{ display: 'flex', justifyContent: isUser ? 'flex-end' : 'flex-start', gap: '0.5rem', alignItems: 'flex-end', animation: 'slideUpFade 0.2s ease' }}>
      {!isUser && <LexiAvatar state="idle" size={28} />}
      <div style={{ maxWidth: '78%', display: 'flex', flexDirection: 'column', gap: '4px', alignItems: isUser ? 'flex-end' : 'flex-start' }}>
        {msg.imagePreview && (
          <img src={msg.imagePreview} alt="Uploaded" style={{
            maxWidth: '200px', maxHeight: '150px', borderRadius: '12px',
            border: '2px solid rgba(255,214,10,0.3)',
            objectFit: 'cover',
          }} />
        )}
        {(msg.content || msg.streaming) && (
          <div style={{
            background: isUser
              ? 'linear-gradient(135deg, var(--color-sky-blue), var(--color-mint-green))'
              : 'white',
            border: isUser ? 'none' : '1.5px solid var(--color-lavender)',
            borderLeft: isUser ? undefined : '3px solid var(--color-candy-pink)',
            borderRadius: isUser ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
            padding: '0.65rem 0.9rem', fontSize: '0.88rem',
            color: isUser ? 'white' : 'var(--color-text-primary)',
            lineHeight: 1.55, wordBreak: 'break-word',
            fontWeight: 600,
            boxShadow: isUser ? '0 4px 12px rgba(79,195,247,0.2)' : '0 2px 8px rgba(179,157,219,0.15)',
          }}>
            {msg.content || (msg.streaming ? <TypingDots /> : '')}
          </div>
        )}
      </div>
    </div>
  );
}

function TypingDots() {
  return (
    <span style={{ display: 'inline-flex', gap: '4px', alignItems: 'center', height: '16px' }}>
      {[0, 1, 2].map((i) => (
        <span key={i} style={{
          width: '6px', height: '6px', borderRadius: '50%',
          display: 'inline-block',
          background: ['var(--color-candy-pink)', 'var(--color-sky-blue)', 'var(--color-sunny-yellow)'][i],
          animation: `dotBounce 1.2s ease-in-out ${i * 0.2}s infinite`,
        }} />
      ))}
    </span>
  );
}
