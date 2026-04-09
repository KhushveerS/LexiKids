import { create } from 'zustand';

export interface CompanionMessage {
  role: 'user' | 'assistant';
  content: string;
  streaming?: boolean;
  imagePreview?: string; // base64 data URL for image bubbles
}

interface CompanionState {
  open: boolean;
  messages: CompanionMessage[];
  lexiState: 'idle' | 'thinking' | 'talking' | 'happy';
  setOpen: (open: boolean) => void;
  toggle: () => void;
  addMessage: (msg: CompanionMessage) => void;
  appendToLast: (chunk: string) => void;
  setLexiState: (state: CompanionState['lexiState']) => void;
  finishStreaming: () => void;
}

export const useCompanionStore = create<CompanionState>((set) => ({
  open: false,
  messages: [],
  lexiState: 'idle',

  setOpen: (open) => set({ open }),
  toggle: () => set((s) => ({ open: !s.open })),

  addMessage: (msg) => set((s) => ({ messages: [...s.messages, msg] })),

  appendToLast: (chunk) =>
    set((s) => {
      const msgs = [...s.messages];
      const last = msgs[msgs.length - 1];
      if (last && last.role === 'assistant') {
        msgs[msgs.length - 1] = { ...last, content: last.content + chunk, streaming: true };
      }
      return { messages: msgs };
    }),

  setLexiState: (lexiState) => set({ lexiState }),

  finishStreaming: () =>
    set((s) => {
      const msgs = [...s.messages];
      const last = msgs[msgs.length - 1];
      if (last) msgs[msgs.length - 1] = { ...last, streaming: false };
      return { messages: msgs, lexiState: 'happy' };
    }),
}));
