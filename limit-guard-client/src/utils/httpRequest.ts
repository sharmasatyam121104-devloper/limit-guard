import axios from "axios";
import { useAuthStore } from "../store/authStore";
import { navigateTo } from "./navigation";

const API_URL = import.meta.env.VITE_SERVER_URL;

const httpRequest = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  // Generous timeout so a sleeping Render instance can cold-start, but a
  // truly stalled request cannot hang the UI forever.
  timeout: 30000,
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
  const { setUser, setLoading } = useAuthStore.getState();
  setUser(null);
  // Clear the global loading flag too: if a route guard unmounts mid-request
  // this prevents every other guard from being stuck on the loading screen.
  setLoading(false);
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
      originalRequest &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true;

      try {
        await refreshAccessToken();
      } catch {
        // Refresh may have failed because ANOTHER tab rotated the shared
        // refresh cookie first. Give the browser a moment to apply the new
        // cookies, then retry the original request with them before giving up.
        await new Promise((resolve) => setTimeout(resolve, 400));
      }

      try {
        return await httpRequest(originalRequest);
      } catch (retryError) {
        const retryStatus = (
          retryError as { response?: { status?: number } }
        )?.response?.status;

        // Only log out when the retried request is genuinely unauthorized.
        // Network/timeout errors are left to the caller to retry.
        if (retryStatus === 401) {
          forceLogout();
        }

        return Promise.reject(retryError);
      }
    }

    return Promise.reject(error);
  }
);

export default httpRequest;
