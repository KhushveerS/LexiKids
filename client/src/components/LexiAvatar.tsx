type LexiState = 'idle' | 'thinking' | 'talking' | 'happy';

const STATE_CONFIG: Record<LexiState, { emoji: string; bg: string; border: string; animation: string }> = {
  idle:     { emoji: '🤖', bg: 'linear-gradient(135deg, var(--color-candy-pink), var(--color-lavender))', border: 'var(--color-candy-pink)', animation: 'none' },
  thinking: { emoji: '🤔', bg: 'linear-gradient(135deg, var(--color-sky-blue), var(--color-lavender))',   border: 'var(--color-sky-blue)',   animation: 'pulse 1.2s ease-in-out infinite' },
  talking:  { emoji: '💬', bg: 'linear-gradient(135deg, var(--color-mint-green), var(--color-sky-blue))', border: 'var(--color-mint-green)', animation: 'bounce 0.6s ease-in-out infinite alternate' },
  happy:    { emoji: '😊', bg: 'linear-gradient(135deg, var(--color-sunny-yellow), var(--color-peach))',  border: 'var(--color-sunny-yellow)', animation: 'bounceIn 0.4s ease' },
};

export default function LexiAvatar({ state, size = 44 }: { state: LexiState; size?: number }) {
  const cfg = STATE_CONFIG[state];
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%',
      background: cfg.bg,
      border: `2px solid ${cfg.border}`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: size * 0.5,
      boxShadow: `0 4px 16px rgba(255,107,157,0.25)`,
      animation: cfg.animation,
      flexShrink: 0,
      transition: 'box-shadow 0.3s',
    }}>
      {cfg.emoji}
    </div>
  );
}
