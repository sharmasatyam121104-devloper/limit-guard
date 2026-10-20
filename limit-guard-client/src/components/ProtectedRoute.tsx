import { useEffect } from "react";
import { useAuthStore } from "../store/authStore";
import httpRequest from "../utils/httpRequest";
import clientCatchError from "../utils/clientCatchError";
import { Navigate, Outlet } from "react-router-dom";
import LoadingPage from "./common/LoadingPage";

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
                const { data } = await httpRequest.get("/user/getMe");

                if (!cancelled) {
                    setUser(data?.data ?? null);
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
                if (!cancelled) {
                    setLoading(false);
                }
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
