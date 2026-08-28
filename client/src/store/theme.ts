import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type ThemeName = 'cyberpunk' | 'default' | 'dark' | 'nature';

interface ThemeState {
  theme: ThemeName;
  setTheme: (theme: ThemeName) => void;
}

export const themes: Record<ThemeName, { label: string; preview: string }> = {
  cyberpunk: { label: '赛博朋克', preview: '🌆' },
  default: { label: '经典白', preview: '☀️' },
  dark: { label: '暗夜模式', preview: '🌙' },
  nature: { label: '自然绿', preview: '🌿' },
};

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      theme: 'cyberpunk',
      setTheme: (theme: ThemeName) => {
        set({ theme });
        document.documentElement.setAttribute('data-theme', theme);
      },
    }),
    { name: 'theme-storage' }
  )
);

function readSavedTheme(): ThemeName {
  try {
    const raw = localStorage.getItem('theme-storage');
    const parsed = raw ? JSON.parse(raw) : {};
    const theme = parsed?.state?.theme as ThemeName | undefined;
    return theme && theme in themes ? theme : 'cyberpunk';
  } catch {
    return 'cyberpunk';
  }
}

document.documentElement.setAttribute('data-theme', readSavedTheme());
