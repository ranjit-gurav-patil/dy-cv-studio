import { create } from 'zustand';
import { api, setAccessToken } from '@/services/api';
import type { AuthUser } from '@shared/types';

interface AuthState {
  user: AuthUser | null;
  loading: boolean;
  initialized: boolean;
  setUser: (user: AuthUser | null, token?: string | null) => void;
  bootstrap: (force?: boolean) => Promise<void>;
  logout: () => Promise<void>;
}

let inFlightBootstrap: Promise<void> | null = null;
let authEpoch = 0;

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  loading: false,
  initialized: false,
  setUser: (user, token) => {
    authEpoch += 1;
    if (token !== undefined) setAccessToken(token);
    set({ user, loading: false, initialized: true });
  },
  bootstrap: async (force = false) => {
    if (!force && get().initialized) return;
    if (inFlightBootstrap) return inFlightBootstrap;

    const myEpoch = authEpoch;
    set({ loading: true });

    inFlightBootstrap = api
      .post('/auth/refresh')
      .then((res) => {
        if (myEpoch !== authEpoch) return;
        const { user, accessToken } = res.data.data;
        setAccessToken(accessToken);
        set({ user, loading: false, initialized: true });
      })
      .catch(() => {
        if (myEpoch !== authEpoch) return;
        setAccessToken(null);
        set({ user: null, loading: false, initialized: true });
      })
      .finally(() => {
        inFlightBootstrap = null;
      });

    return inFlightBootstrap;
  },
  logout: async () => {
    authEpoch += 1;
    try {
      await api.post('/auth/logout');
    } catch {
      // ignore
    }
    setAccessToken(null);
    set({ user: null, loading: false, initialized: true });
  },
}));
