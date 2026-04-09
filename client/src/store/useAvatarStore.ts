import { create } from 'zustand';

export interface AvatarItem {
  itemId: string;
  category: 'skin' | 'hair' | 'outfit' | 'accessory' | 'frame';
  name: string;
  emoji: string;
  unlocked: boolean;
  unlockCondition: {
    type: string;
    threshold?: number;
    badgeName?: string;
    worldSlug?: string;
  };
}

export interface AvatarConfig {
  skin: string;
  hair: string;
  outfit: string;
  accessories: string;
  badgeFrame: string;
}

interface AvatarState {
  items: AvatarItem[];
  config: AvatarConfig;
  setItems: (items: AvatarItem[]) => void;
  setConfig: (config: AvatarConfig) => void;
}

const DEFAULT_CONFIG: AvatarConfig = {
  skin: 'skin_light',
  hair: 'hair_short',
  outfit: 'outfit_casual',
  accessories: 'acc_none',
  badgeFrame: 'frame_none',
};

export const useAvatarStore = create<AvatarState>((set) => ({
  items: [],
  config: DEFAULT_CONFIG,
  setItems: (items) => set({ items }),
  setConfig: (config) => set({ config }),
}));
