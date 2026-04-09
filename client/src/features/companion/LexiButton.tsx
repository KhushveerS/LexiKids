import { useCompanionStore } from '../../store/useCompanionStore';
import LexiAvatar from '../../components/LexiAvatar';

const FEATURE_SHIP_DATE = new Date('2026-04-06');
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
const showNewBadge = Date.now() - FEATURE_SHIP_DATE.getTime() < SEVEN_DAYS_MS;

export default function LexiButton() {
  const { open, toggle, lexiState, messages } = useCompanionStore();
  const unread = !open && messages.length > 0 && messages[messages.length - 1]?.role === 'assistant';
  const isStreaming = lexiState === 'talking' || lexiState === 'thinking';

  return (
    <button
      onClick={toggle}
      aria-label="Open Lexi AI companion"
      style={{
        position: 'fixed', bottom: '1.5rem', right: '1.5rem', zIndex: 997,
        width: '64px', height: '64px', borderRadius: '50%',
        background: 'linear-gradient(135deg, var(--color-candy-pink), var(--color-lavender))',
        border: 'none',
        cursor: 'pointer',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: open
          ? '0 4px 16px rgba(255,107,157,0.3)'
          : '0 8px 28px rgba(79,195,247,0.35)',
        transition: 'transform 0.2s, box-shadow 0.2s',
        animation: open ? 'none' : isStreaming ? 'pulse 0.6s ease infinite' : 'floatUp 3s ease infinite',
      }}
      onMouseEnter={(e) => { e.currentTarget.style.transform = 'scale(1.08)'; }}
      onMouseLeave={(e) => { e.currentTarget.style.transform = ''; }}
    >
      <LexiAvatar state={open ? 'happy' : lexiState} size={38} />

      {/* NEW badge */}
      {showNewBadge && !open && (
        <span style={{
          position: 'absolute', top: '-6px', left: '-6px',
          background: 'var(--color-sunny-yellow)',
          color: '#2D2D5B',
          fontWeight: 900, fontSize: '0.55rem',
          padding: '2px 5px',
          borderRadius: '100px',
          border: '2px solid white',
          boxShadow: '0 2px 8px rgba(255,214,10,0.4)',
          letterSpacing: '0.04em',
          animation: 'pulse 2s ease-in-out infinite',
        }}>
          NEW
        </span>
      )}

      {/* Unread dot — bouncing yellow dot */}
      {unread && !showNewBadge && (
        <span style={{
          position: 'absolute', top: '4px', right: '4px',
          width: '12px', height: '12px',
          background: 'var(--color-sunny-yellow)', borderRadius: '50%',
          border: '2px solid white',
          boxShadow: '0 2px 8px rgba(255,214,10,0.5)',
          animation: 'bounceIn 0.4s ease',
        }} />
      )}
    </button>
  );
}
