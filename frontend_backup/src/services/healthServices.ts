import api from "../api/axios";

export const checkBackendHealth = async () => {
  const response = await api.get("/v1/health");

  return response.data;
};