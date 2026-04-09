import { create } from 'zustand';

interface UserInfo {
  id: string;
  username: string;
  age: number;
  xp: number;
  level: number;
  streakCount: number;
  avatarConfig: {
    skin: string;
    hair: string;
    outfit: string;
    accessories: string;
    badgeFrame: string;
  };
}

interface AuthState {
  accessToken: string | null;
  user: UserInfo | null;
  setAuth: (token: string, user: UserInfo) => void;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  user: null,
  setAuth: (accessToken, user) => set({ accessToken, user }),
  clearAuth: () => set({ accessToken: null, user: null }),
}));
