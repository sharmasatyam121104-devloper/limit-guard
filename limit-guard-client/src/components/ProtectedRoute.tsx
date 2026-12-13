import { useEffect } from "react";
import { useAuthStore } from "../store/authStore";
import httpRequest from "../utils/httpRequest";
import clientCatchError from "../utils/clientCatchError";
import { Navigate, Outlet } from "react-router-dom";
import LoadingPage from "./common/LoadingPage";

// Retry transient (network / timeout / cold-start) failures a couple of
// times before treating the session as invalid.
const isNetworkError = (error: unknown) =>
  typeof error === "object" &&
  error !== null &&
  !("response" in error);

const fetchMe = async (attempt = 0): Promise<unknown> => {
  try {
    return await httpRequest.get("/user/getMe");
  } catch (error) {
    if (isNetworkError(error) && attempt < 2) {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      return fetchMe(attempt + 1);
    }
    throw error;
  }
};

const ProtectedRoute = () => {
  const {
    user,
    isLoading,
    setUser,
    setLoading,
  } = useAuthStore();

    useEffect(() => {
        let cancelled = false;

        const verifySession = async () => {
            // Always validate against the server — a persisted localStorage
            // user must never be trusted on its own.
            setLoading(true);

            try {
                const response = await fetchMe();
                const data = (response as { data?: { data?: unknown } })?.data;

                if (!cancelled) {
                    setUser((data?.data ?? null) as never);
                }
            }
            catch (error) {
                if (!cancelled) {
                    setUser(null);

                    if (error instanceof Error) {
                        clientCatchError(error);
                    }
                }
            }
            finally {
                // Always clear the loading flag, even if this component
                // unmounted mid-request (e.g. forced logout). Otherwise a
                // stale isLoading=true leaves route guards stuck on the
                // loading screen until a full page refresh.
                setLoading(false);
            }
        };

        verifySession();

        return () => {
            cancelled = true;
        };
    }, [setUser, setLoading]);

    if (isLoading) {
        return <LoadingPage/>;
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
};

export default ProtectedRoute;
