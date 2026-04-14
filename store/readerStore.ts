import { create } from 'zustand';

type ReaderTheme = 'dark' | 'sepia' | 'light' | 'amoled';
type FontFamily = 'serif' | 'sans';

interface ReaderState {
  theme: ReaderTheme;
  fontSize: number;
  lineHeight: number;
  fontFamily: FontFamily;
  autoScroll: boolean;
  autoScrollSpeed: number;
  isTTSActive: boolean;
  showControls: boolean;

  setTheme: (t: ReaderTheme) => void;
  setFontSize: (n: number) => void;
  setLineHeight: (n: number) => void;
  setFontFamily: (f: FontFamily) => void;
  toggleAutoScroll: () => void;
  setAutoScrollSpeed: (n: number) => void;
  toggleTTS: () => void;
  toggleControls: () => void;
}

export const useReaderStore = create<ReaderState>((set) => ({
  theme: 'dark',
  fontSize: 17,
  lineHeight: 1.8,
  fontFamily: 'serif',
  autoScroll: false,
  autoScrollSpeed: 2,
  isTTSActive: false,
  showControls: false,

  setTheme: (theme) => set({ theme }),
  setFontSize: (fontSize) => set({ fontSize }),
  setLineHeight: (lineHeight) => set({ lineHeight }),
  setFontFamily: (fontFamily) => set({ fontFamily }),
  toggleAutoScroll: () => set((s) => ({ autoScroll: !s.autoScroll })),
  setAutoScrollSpeed: (autoScrollSpeed) => set({ autoScrollSpeed }),
  toggleTTS: () => set((s) => ({ isTTSActive: !s.isTTSActive })),
  toggleControls: () => set((s) => ({ showControls: !s.showControls })),
}));
