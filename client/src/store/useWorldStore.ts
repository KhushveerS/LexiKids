import { create } from 'zustand';

export interface World {
  id: string;
  slug: string;
  name: string;
  theme: string;
  description: string;
  emoji: string;
  unlockedAtLevel: number;
  topics: string[];
  modules: string[];
  unlocked: boolean;
  progress: number;
  totalModules: number;
}

interface WorldState {
  worlds: World[];
  setWorlds: (worlds: World[]) => void;
}

export const useWorldStore = create<WorldState>((set) => ({
  worlds: [],
  setWorlds: (worlds) => set({ worlds }),
}));
