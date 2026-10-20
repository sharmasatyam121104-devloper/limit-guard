import axios from "axios";
import { useAuthStore } from "../store/authStore";
import { navigateTo } from "./navigation";

const API_URL = import.meta.env.VITE_SERVER_URL;

const httpRequest = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

// Single-flight refresh: concurrent 401s share one rotate_token call so
// rotating refresh tokens are not invalidated by parallel requests.
let refreshTokenPromise: Promise<unknown> | null = null;

const refreshAccessToken = () => {
  if (!refreshTokenPromise) {
    refreshTokenPromise = httpRequest
      .get("/user/rotate_token")
      .finally(() => {
        refreshTokenPromise = null;
      });
  }
  return refreshTokenPromise;
};

const forceLogout = () => {
  useAuthStore.getState().setUser(null);
  navigateTo("/login");
};

httpRequest.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config;

    const status = error.response?.status;
    const errorCode = error.response?.data?.code;

    // Access token missing
    if (status === 401 && errorCode === "AUTH_TOKEN_MISSING") {
      forceLogout();
      return Promise.reject(error);
    }

    // Access token invalid/expired
    if (
      status === 401 &&
      errorCode === "AUTH_TOKEN_INVALID" &&
      !originalRequest?._retry
    ) {
      originalRequest._retry = true;

      try {
        // Refresh token HTTP-only cookie automatically jayegi
        await refreshAccessToken();

        // New access token ke baad original request retry
        return httpRequest(originalRequest);
      } catch (refreshError) {
        // Refresh token bhi invalid/expired
        forceLogout();

        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default httpRequest;
