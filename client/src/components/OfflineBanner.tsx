import { useEffect, useState } from 'react';

export default function OfflineBanner() {
  const [offline, setOffline] = useState(!navigator.onLine);

  useEffect(() => {
    const on  = () => setOffline(false);
    const off = () => setOffline(true);
    window.addEventListener('online',  on);
    window.addEventListener('offline', off);
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); };
  }, []);

  if (!offline) return null;

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 9999,
      background: 'linear-gradient(135deg, var(--color-peach), var(--color-coral))',
      padding: '0.6rem 1.25rem',
      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
      animation: 'slideUpFade 0.3s ease',
      boxShadow: '0 4px 16px rgba(255,107,107,0.3)',
    }}>
      <span style={{ fontSize: '1rem' }}>📡</span>
      <p style={{ fontWeight: 700, fontSize: '0.82rem', color: 'white' }}>
        You're offline — Cards are still available, other features need internet
      </p>
    </div>
  );
}
