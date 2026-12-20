import { create } from 'zustand';

interface ThemeState {
  dark: boolean;
  toggle: () => void;
  setDark: (v: boolean) => void;
}

const initialDark = typeof window !== 'undefined' && localStorage.getItem('dy_theme') === 'dark';

if (typeof document !== 'undefined' && initialDark) {
  document.documentElement.classList.add('dark');
}

export const useThemeStore = create<ThemeState>((set) => ({
  dark: initialDark,
  toggle: () =>
    set((s) => {
      const next = !s.dark;
      localStorage.setItem('dy_theme', next ? 'dark' : 'light');
      document.documentElement.classList.toggle('dark', next);
      return { dark: next };
    }),
  setDark: (v) => {
    localStorage.setItem('dy_theme', v ? 'dark' : 'light');
    document.documentElement.classList.toggle('dark', v);
    set({ dark: v });
  },
}));
