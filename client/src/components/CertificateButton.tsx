import { useState } from 'react';
import { useAuthStore } from '../store/useAuthStore';

interface Props {
  achievementType: 'world' | 'level';
  achievementId: string; // world slug or level number as string
  achievementLabel: string; // e.g. "Internet World" or "Level 5"
}

export default function CertificateButton({ achievementType, achievementId, achievementLabel }: Props) {
  const user = useAuthStore((s) => s.user);
  const [loading, setLoading] = useState(false);
  const [shared, setShared] = useState(false);
  const [certBlob, setCertBlob] = useState<Blob | null>(null);

  async function handleDownload() {
    if (!user) return;
    setLoading(true);
    try {
      const token = useAuthStore.getState().accessToken;
      const res = await fetch(`/api/certificate/${achievementType}/${achievementId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error('Certificate generation failed');

      const blob = await res.blob();
      setCertBlob(blob);

      // Trigger download
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `lexkids-certificate-${achievementId}.png`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleShare() {
    const shareText = `I just ${achievementType === 'world' ? 'completed ' + achievementLabel : 'reached ' + achievementLabel} on LexKids! 🏆⚖️ Learn your legal rights at lexkids.app`;

    if (certBlob && navigator.share && navigator.canShare) {
      try {
        const file = new File([certBlob], 'lexkids-certificate.png', { type: 'image/png' });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: 'My LexKids Certificate', text: shareText });
          setShared(true);
          return;
        }
      } catch { /* fall through to clipboard */ }
    }

    // Fallback — copy text to clipboard
    try {
      await navigator.clipboard.writeText(shareText);
      setShared(true);
      setTimeout(() => setShared(false), 3000);
    } catch { /* silent */ }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
      <button
        onClick={handleDownload}
        disabled={loading}
        style={{
          background: loading ? 'rgba(201,184,0,0.1)' : 'rgba(201,184,0,0.15)',
          border: '1px solid rgba(201,184,0,0.35)',
          borderRadius: '12px',
          padding: '0.85rem 1.25rem',
          cursor: loading ? 'not-allowed' : 'pointer',
          fontFamily: 'var(--font-sans)',
          fontWeight: 800, fontSize: '0.9rem',
          color: '#f0dc00',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
          transition: 'all 0.15s',
          boxShadow: loading ? 'none' : '0 0 16px rgba(201,184,0,0.12)',
          width: '100%',
        }}
        onMouseEnter={(e) => { if (!loading) e.currentTarget.style.background = 'rgba(201,184,0,0.22)'; }}
        onMouseLeave={(e) => { if (!loading) e.currentTarget.style.background = 'rgba(201,184,0,0.15)'; }}
      >
        {loading ? (
          <>
            <span style={{ animation: 'spin 1s linear infinite', display: 'inline-block' }}>⏳</span>
            Creating your certificate...
          </>
        ) : (
          <>🎓 Get Your Certificate</>
        )}
      </button>

      {/* Share button — appears after download */}
      {certBlob && !loading && (
        <button
          onClick={handleShare}
          style={{
            background: shared ? 'rgba(22,163,74,0.15)' : 'rgba(124,58,237,0.12)',
            border: `1px solid ${shared ? 'rgba(22,163,74,0.35)' : 'rgba(124,58,237,0.3)'}`,
            borderRadius: '12px',
            padding: '0.75rem 1.25rem',
            cursor: 'pointer',
            fontFamily: 'var(--font-sans)',
            fontWeight: 700, fontSize: '0.85rem',
            color: shared ? '#4ade80' : '#c4b5fd',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
            transition: 'all 0.2s',
            width: '100%',
            animation: 'fadeIn 0.3s ease',
          }}
        >
          {shared ? '✅ Shared!' : '📤 Share your achievement'}
        </button>
      )}
    </div>
  );
}
