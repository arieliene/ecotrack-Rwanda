import axios from "axios";

export const TOKEN_KEY = "ecotrack_session_token";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:3000",
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && error.config?.headers?.Authorization) {
      sessionStorage.removeItem(TOKEN_KEY);
      window.dispatchEvent(new Event("ecotrack:unauthorized"));
    }
    return Promise.reject(error);
  },
);

export function getApiError(error) {
  const payload = error.response?.data;
  if (!error.response) return "Could not reach EcoTrack. Check that the API is running.";
  if (payload?.details?.fieldErrors) {
    const messages = Object.values(payload.details.fieldErrors).flat().filter(Boolean);
    if (messages.length) return messages.join(" ");
  }
  return payload?.message || payload?.error || "Something went wrong. Please try again.";
}

export default api;
