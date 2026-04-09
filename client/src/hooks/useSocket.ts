import { useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '../store/useAuthStore';
import { useGamificationStore } from '../store/useGamificationStore';

let socket: Socket | null = null;

export function useSocket() {
  const user = useAuthStore((s) => s.user);
  const { applyXPEvent, showBadgeToast, setBadges } = useGamificationStore();
  const connected = useRef(false);

  useEffect(() => {
    if (!user || connected.current) return;

    socket = io('', {
      path: '/socket.io',
      withCredentials: true,
      reconnectionAttempts: 5,      // stop after 5 tries instead of infinite
      reconnectionDelay: 3000,       // wait 3s between attempts
      timeout: 5000,
    });

    connected.current = true;

    socket.on('connect', () => {
      socket!.emit('join', user.id);
    });

    socket.on('xp_awarded', (data) => {
      applyXPEvent(data);
    });

    socket.on('badge_unlocked', (badge) => {
      showBadgeToast(badge);
      import('../lib/api').then(({ default: api }) => {
        api.get('/gamification/badges').then(({ data }) => setBadges(data));
      });
    });

    // Silence connection errors — they just mean server is down
    socket.on('connect_error', () => { /* silent */ });

    return () => {
      socket?.disconnect();
      connected.current = false;
      socket = null;
    };
  }, [user]);
}
