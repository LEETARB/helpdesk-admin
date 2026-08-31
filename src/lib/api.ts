import axios from "axios";

const baseURL = import.meta.env.VITE_API_BASE_URL || "";
const TOKEN_KEY = "helpdesk_admin_token";

export const api = axios.create({ baseURL, headers: { "Content-Type": "application/json" } });

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (t: string | null) => (t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY));

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401 && getToken()) {
      setToken(null);
      if (!location.pathname.endsWith("/login")) location.href = `${import.meta.env.BASE_URL}login`;
    }
    return Promise.reject(err);
  }
);

export function apiErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as { message?: string; details?: Record<string, unknown> } | undefined;
    if (data?.message) {
      if (data.details) {
        const parts = Object.entries(data.details).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : v}`);
        return `${data.message} (${parts.join("; ")})`;
      }
      return data.message;
    }
    if (err.code === "ERR_NETWORK") return "Cannot reach the server.";
  }
  return "Something went wrong.";
}

export const API_BASE = baseURL;
