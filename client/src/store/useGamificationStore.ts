import { create } from 'zustand';

export interface BadgeData {
  id: string;
  name: string;
  description: string;
  iconUrl: string;
  earned: boolean;
}

interface XPEvent {
  amount: number;
  newXp: number;
  newLevel: number;
  leveledUp: boolean;
}

interface GamificationState {
  xp: number;
  level: number;
  streakCount: number;
  badges: BadgeData[];
  // Toast queue for badge unlocks
  badgeToast: BadgeData | null;
  // XP animation trigger
  xpFlash: XPEvent | null;

  setXP: (xp: number, level: number, streak: number) => void;
  setBadges: (badges: BadgeData[]) => void;
  applyXPEvent: (event: XPEvent) => void;
  showBadgeToast: (badge: BadgeData) => void;
  clearBadgeToast: () => void;
  clearXPFlash: () => void;
}

export const useGamificationStore = create<GamificationState>((set) => ({
  xp: 0,
  level: 1,
  streakCount: 0,
  badges: [],
  badgeToast: null,
  xpFlash: null,

  setXP: (xp, level, streakCount) => set({ xp, level, streakCount }),
  setBadges: (badges) => set({ badges }),

  applyXPEvent: (event) =>
    set({ xp: event.newXp, level: event.newLevel, xpFlash: event }),

  showBadgeToast: (badge) => set({ badgeToast: badge }),
  clearBadgeToast: () => set({ badgeToast: null }),
  clearXPFlash: () => set({ xpFlash: null }),
}));
