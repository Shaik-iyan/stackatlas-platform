import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";
import { clearAccessToken, getAccessToken, setAccessToken } from "./token";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
});

const notifyAuthExpired = () => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("auth:expired"));
  }
};

api.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let refreshPromise: Promise<string> | null = null;

const performRefresh = async (): Promise<string> => {
  const { data } = await api.post<{ token: string }>("/api/auth/refresh");
  setAccessToken(data.token);
  return data.token;
};

export const refreshAccessToken = (): Promise<string> => {
  refreshPromise ??= (async () => {
    try {
      // Web Locks prevent multiple tabs from refreshing at the same time.
      // Browsers without Web Locks can still refresh using the shared promise
      // above to deduplicate requests within this tab.
      if (typeof navigator !== "undefined" && navigator.locks?.request) {
        return await navigator.locks.request("auth-refresh", performRefresh);
      }

      return await performRefresh();
    } catch (error) {
      clearAccessToken();
      notifyAuthExpired();
      throw error;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
};

type RetryConfig = InternalAxiosRequestConfig & { _retried?: boolean };

const NO_RETRY = ["/api/auth/login", "/api/auth/signup", "/api/auth/refresh"];

api.interceptors.response.use(undefined, async (error: AxiosError) => {
  const request = error.config as RetryConfig | undefined;

  if (
    error.response?.status !== 401 ||
    !request ||
    request._retried ||
    NO_RETRY.includes(request.url ?? "")
  ) {
    throw error;
  }

  request._retried = true;

  try {
    await refreshAccessToken();
  } catch {
    throw error;
  }

  return api(request);
});

export const getErrorMessage = (error: unknown): string =>
  (axios.isAxiosError<{ message?: string }>(error) &&
    error.response?.data?.message) ||
  "Something went wrong. Please try again.";

export default api;
