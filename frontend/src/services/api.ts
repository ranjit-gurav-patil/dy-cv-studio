import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

export const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

let memoryAccessToken: string | null = null;
export function setAccessToken(token: string | null) {
  memoryAccessToken = token;
}
export function getAccessToken() {
  return memoryAccessToken;
}

api.interceptors.request.use((config) => {
  if (memoryAccessToken) {
    config.headers.Authorization = `Bearer ${memoryAccessToken}`;
  }
  return config;
});

let refreshingPromise: Promise<string | null> | null = null;

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const isAuthEndpoint = original?.url?.includes('/auth/login') || original?.url?.includes('/auth/register') || original?.url?.includes('/auth/refresh');
    if (error.response?.status === 401 && !original?._retry && !isAuthEndpoint) {
      original._retry = true;
      try {
        if (!refreshingPromise) {
          refreshingPromise = axios
            .post(`${API_BASE}/auth/refresh`, {}, { withCredentials: true })
            .then((res) => {
              const tok = res.data?.data?.accessToken || null;
              setAccessToken(tok);
              return tok;
            })
            .catch(() => {
              setAccessToken(null);
              return null;
            })
            .finally(() => {
              refreshingPromise = null;
            });
        }
        const newTok = await refreshingPromise;
        if (newTok) {
          original.headers.Authorization = `Bearer ${newTok}`;
          return api(original);
        }
      } catch {
        setAccessToken(null);
      }
    }
    return Promise.reject(error);
  }
);

export function extractErrorMessage(err: any, fallback = 'Something went wrong.'): string {
  return err?.response?.data?.error?.message || err?.message || fallback;
}
