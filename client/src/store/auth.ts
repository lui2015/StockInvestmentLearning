import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '../utils/api';

interface User {
  id: string;
  username: string;
  nickname: string;
  avatar: string;
  bio: string;
  role: string;
  level: number;
  total_points: number;
  level_info?: {
    id: number;
    name: string;
    min_points: number;
    badge_icon: string;
  };
}

interface AuthState {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, password: string, nickname?: string) => Promise<void>;
  logout: () => void;
  fetchUser: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      isAuthenticated: false,

      login: async (username: string, password: string) => {
        const res = await api.post('/auth/login', { username, password });
        set({ token: res.data.token, user: res.data.user, isAuthenticated: true });
      },

      register: async (username: string, password: string, nickname?: string) => {
        const res = await api.post('/auth/register', { username, password, nickname });
        set({ token: res.data.token, user: res.data.user, isAuthenticated: true });
      },

      logout: () => {
        set({ token: null, user: null, isAuthenticated: false });
      },

      fetchUser: async () => {
        try {
          const res = await api.get('/auth/me');
          set({ user: res.data, isAuthenticated: true });
        } catch {
          set({ token: null, user: null, isAuthenticated: false });
        }
      },
    }),
    { name: 'auth-storage' }
  )
);
