import { create } from 'zustand';

interface AppState {
  serverAlive: boolean;
  setServerAlive: (val: boolean) => void;
}

export const useAppStore = create<AppState>((set) => ({
  serverAlive: false,
  setServerAlive: (val) => set({ serverAlive: val }),
}));
