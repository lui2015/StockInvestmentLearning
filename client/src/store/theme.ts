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

// 初始化时设置主题
const savedTheme = JSON.parse(localStorage.getItem('theme-storage') || '{}')?.state?.theme || 'cyberpunk';
document.documentElement.setAttribute('data-theme', savedTheme);
