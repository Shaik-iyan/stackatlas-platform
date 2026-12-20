import api from "../api/axios";

// Types
export interface User {
  id: string;
  name: string;
  email: string;
}

export interface SignupData {
  name: string;
  email: string;
  password: string;
  organizationName?: string;
}

export interface LoginData {
  email: string;
  password: string;
}

// Signup
export const signup = async (data: SignupData) => {
  const response = await api.post("/auth/signup", data);
  return response.data;
};

// Login
export const login = async (data: LoginData) => {
  const response = await api.post("/auth/login", data);
  return response.data;
};

// Get current user
export const getCurrentUser = async () => {
  const response = await api.get("/auth/me");
  return response.data;
};

// Refresh access token
export const refreshToken = async () => {
  const response = await api.post("/auth/refresh");
  return response.data;
};

// Logout
export const logout = async () => {
  const response = await api.post("/auth/logout");
  return response.data;
};

// Logout from all devices
export const logoutAll = async () => {
  const response = await api.post("/auth/logout-all");
  return response.data;
};

// Forgot password
export const forgotPassword = async (email: string) => {
  const response = await api.post("/auth/forgot-password", {
    email,
  });

  return response.data;
};

// Reset password
export const resetPassword = async (
  token: string,
  newPassword: string
) => {
  const response = await api.post("/auth/reset-password", {
    token,
    newPassword,
  });

  return response.data;
};