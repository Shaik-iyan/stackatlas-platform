import api from "./api";
import { setAccessToken, clearAccessToken } from "./token";

export { refreshAccessToken } from "./api";

export const getCurrentUser = async () => {
  const response = await api.get("/api/auth/me");

  return response.data.user;
};
export const loginUser = async (
  email: string,
  password: string
) => {
  const response = await api.post("/api/auth/login", {
    email,
    password,
  });

  const { token, user } = response.data;

  setAccessToken(token);

  return user;
};

export const signupUser = async (
  name: string,
  email: string,
  password: string,
  organizationName?: string
) => {
  const response = await api.post("/api/auth/signup", {
    name,
    email,
    password,
    organizationName,
  });

  return response.data;
};

export const logoutUser = async () => {
  try {
    await api.post("/api/auth/logout");
  } finally {
    clearAccessToken();
  }
};

export const requestPasswordReset = async (email: string): Promise<string> => {
  const { data } = await api.post<{ message: string }>("/api/auth/forgot-password", { email });
  return data.message;
};

export const resetPassword = async (token: string, newPassword: string): Promise<void> => {
  await api.post("/api/auth/reset-password", { token, newPassword });
};

export const logoutAllDevices = async (): Promise<void> => {
  await api.post("/api/auth/logout-all");
  // Cleared only after success, so a failed request can be retried.
  clearAccessToken();
};
