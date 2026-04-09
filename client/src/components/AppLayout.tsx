import { ReactNode, useEffect, useRef } from 'react';
import XPBar from './XPBar';
import BadgeToast from './BadgeToast';
import LexiButton from '../features/companion/LexiButton';
import LexiDrawer from '../features/companion/LexiDrawer';
import OfflineBanner from './OfflineBanner';
import LevelUpModal from './LevelUpModal';
import { useSocket } from '../hooks/useSocket';
import { useGamificationStore } from '../store/useGamificationStore';
import { useAuthStore } from '../store/useAuthStore';
import { useAvatarStore } from '../store/useAvatarStore';
import api from '../lib/api';

// ── Cartoon decoration images from jdecked/twemoji (MIT-licensed SVGs)
// via jsDelivr CDN — child-friendly, colourful, non-interactive
const BASE = 'https://cdn.jsdelivr.net/gh/jdecked/twemoji@15.1.0/assets/svg';

const DECO_ITEMS: {
  src: string;
  size: number;
  top?: string; bottom?: string;
  left?: string; right?: string;
  delay: number;
  duration: number;
}[] = [
  // 🌈 Rainbow — top-left area
  { src: `${BASE}/1f308.svg`, size: 110, top: '6%',  left: '2%',  delay: 0,   duration: 6   },
  // ⭐ Star — top-right
  { src: `${BASE}/2b50.svg`,  size: 72,  top: '3%',  right: '8%', delay: 0.8, duration: 5   },
  // 🎈 Balloon — left mid
  { src: `${BASE}/1f388.svg`, size: 80,  top: '30%', left: '1%',  delay: 1.2, duration: 7   },
  // 🦋 Butterfly — right mid-upper
  { src: `${BASE}/1f98b.svg`, size: 68,  top: '22%', right: '2%', delay: 0.4, duration: 5.5 },
  // 🌸 Cherry blossom — bottom-left
  { src: `${BASE}/1f338.svg`, size: 76,  bottom: '18%', left: '2%',  delay: 1.6, duration: 6.5 },
  // 🎀 Ribbon — bottom-right
  { src: `${BASE}/1f380.svg`, size: 64,  bottom: '12%', right: '3%', delay: 0.6, duration: 5   },
  // 🌟 Glowing star — centre-right
  { src: `${BASE}/1f31f.svg`, size: 56,  top: '52%', right: '1%',  delay: 2,   duration: 6   },
  // 🍭 Lollipop — bottom-centre-left
  { src: `${BASE}/1f36d.svg`, size: 60,  bottom: '5%',  left: '18%', delay: 1,   duration: 7   },
  // 🎵 Music note — top-centre
  { src: `${BASE}/1f3b5.svg`, size: 52,  top: '8%',  left: '42%', delay: 1.8, duration: 5.5 },
  // � Crescent moon — right lower
  { src: `${BASE}/1f319.svg`, size: 58,  bottom: '28%', right: '2%', delay: 0.3, duration: 8   },
];

/** Floating cartoon background decorations — purely visual, pointer-events: none */
function BackgroundDecorations() {
  return (
    <>
      {/* Extra colour blobs */}
      <div className="bg-blob-mid" />
      <div className="bg-blob-top-left" />

      {/* Cartoon emoji images */}
      {DECO_ITEMS.map((item, i) => (
        <div
          key={i}
          className="bg-deco"
          style={{
            width: item.size,
            height: item.size,
            top: item.top,
            bottom: item.bottom,
            left: item.left,
            right: item.right,
            animation: `floatDrift ${item.duration}s ease-in-out ${item.delay}s infinite`,
          }}
        >
          <img src={item.src} alt="" aria-hidden="true" draggable={false} />
        </div>
      ))}
    </>
  );
}

/** Floating "+XP" pill that rises and fades — reads from existing xpFlash store, no new state */
function XPPill() {
  const xpFlash = useGamificationStore((s) => s.xpFlash);
  const prevAmountRef = useRef<number | null>(null);

  useEffect(() => {
    if (!xpFlash || xpFlash.amount === prevAmountRef.current) return;
    prevAmountRef.current = xpFlash.amount;

    const pill = document.createElement('div');
    pill.className = 'xp-pill';
    pill.textContent = `+${xpFlash.amount} XP`;
    document.body.appendChild(pill);
    setTimeout(() => pill.remove(), 1500);
  }, [xpFlash]);

  return null;
}

export default function AppLayout({ children }: { children: ReactNode }) {
  useSocket();

  const user = useAuthStore((s) => s.user);
  const { setXP, setBadges } = useGamificationStore();
  const { setConfig: setAvatarConfig } = useAvatarStore();

  useEffect(() => {
    if (!user) return;
    api.get('/gamification/xp').then(({ data }) => setXP(data.xp, data.level, data.streakCount));
    api.get('/gamification/badges').then(({ data }) => setBadges(data));
    api.get('/user/me').then(({ data }) => { if (data.avatarConfig) setAvatarConfig(data.avatarConfig); });
  }, [user]);

  return (
    <>
      <BackgroundDecorations />
      <OfflineBanner />
      <XPBar />
      {children}
      <BadgeToast />
      <LevelUpModal />
      <XPPill />
      <LexiButton />
      <LexiDrawer />
    </>
  );
}
