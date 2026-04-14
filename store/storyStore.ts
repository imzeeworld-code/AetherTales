import { create } from 'zustand';
import type { StoryRequest, StoryResponse } from '@/lib/ai';

interface GenerationState {
  isGenerating: boolean;
  progress: number; // 0-100
  currentRequest: StoryRequest | null;
  lastGenerated: StoryResponse | null;
  error: string | null;

  startGeneration: (req: StoryRequest) => void;
  setProgress: (n: number) => void;
  setResult: (r: StoryResponse) => void;
  setError: (e: string | null) => void;
  reset: () => void;
}

export const useStoryStore = create<GenerationState>((set) => ({
  isGenerating: false,
  progress: 0,
  currentRequest: null,
  lastGenerated: null,
  error: null,

  startGeneration: (req) => set({ isGenerating: true, progress: 0, currentRequest: req, error: null }),
  setProgress: (progress) => set({ progress }),
  setResult: (lastGenerated) => set({ isGenerating: false, progress: 100, lastGenerated }),
  setError: (error) => set({ isGenerating: false, error }),
  reset: () => set({ isGenerating: false, progress: 0, currentRequest: null, lastGenerated: null, error: null }),
}));
