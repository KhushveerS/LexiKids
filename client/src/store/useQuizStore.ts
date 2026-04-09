import { create } from 'zustand';

export interface QuizQuestion {
  text: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  legalConcept: string;
}

export interface QuizResult {
  score: number;
  correct: number;
  total: number;
  xpEarned: number;
  weakTopics: string[];
  newXp: number;
  newLevel: number;
  leveledUp: boolean;
}

interface QuizState {
  questions: QuizQuestion[];
  currentIndex: number;
  answers: { questionIndex: number; selectedIndex: number; timeTakenMs: number }[];
  result: QuizResult | null;
  topic: string;
  difficulty: 'easy' | 'medium' | 'hard';

  setQuiz: (questions: QuizQuestion[], topic: string, difficulty: 'easy' | 'medium' | 'hard') => void;
  recordAnswer: (selectedIndex: number, timeTakenMs: number) => void;
  setResult: (result: QuizResult) => void;
  reset: () => void;
}

export const useQuizStore = create<QuizState>((set, get) => ({
  questions: [],
  currentIndex: 0,
  answers: [],
  result: null,
  topic: '',
  difficulty: 'easy',

  setQuiz: (questions, topic, difficulty) =>
    set({ questions, topic, difficulty, currentIndex: 0, answers: [], result: null }),

  recordAnswer: (selectedIndex, timeTakenMs) => {
    const { currentIndex, answers } = get();
    set({
      answers: [...answers, { questionIndex: currentIndex, selectedIndex, timeTakenMs }],
      currentIndex: currentIndex + 1,
    });
  },

  setResult: (result) => set({ result }),
  reset: () => set({ questions: [], currentIndex: 0, answers: [], result: null, topic: '', difficulty: 'easy' }),
}));
