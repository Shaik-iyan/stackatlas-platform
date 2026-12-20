import api from "./api";
import { setAccessToken ,clearAccessToken} from "./token";

export const refreshAccessToken = async () => {
  const response = await api.post("/api/auth/refresh");

  const token = response.data.token;

  setAccessToken(token);

  return token;
};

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
