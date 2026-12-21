import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";
import { clearAccessToken, getAccessToken, setAccessToken } from "./token";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true, // send the HttpOnly refresh cookie
});

api.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let refreshPromise: Promise<string> | null = null;

export const refreshAccessToken = (): Promise<string> => {
  refreshPromise ??= navigator.locks
    .request("auth-refresh", async () => {
      const { data } = await api.post<{ token: string }>("/api/auth/refresh");
      setAccessToken(data.token);
      return data.token;
    })
    .finally(() => {
      refreshPromise = null;
    });
  return refreshPromise;
};

type RetryConfig = InternalAxiosRequestConfig & { _retried?: boolean };

// A 401 from these does not mean "access token expired"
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
    clearAccessToken();
    throw error;
  }

  return api(request);
});

export const getErrorMessage = (error: unknown): string =>
  (axios.isAxiosError<{ message?: string }>(error) &&
    error.response?.data?.message) ||
  "Something went wrong. Please try again.";

export default api;