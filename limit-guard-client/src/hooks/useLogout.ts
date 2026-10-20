import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuthStore } from "../store/authStore";
import httpRequest from "../utils/httpRequest";
import clientCatchError from "../utils/clientCatchError";

// Shared logout logic used by both Header and Sidebar
export const useLogout = () => {
  const [logoutLoading, setLogoutLoading] = useState(false);
  const setUser = useAuthStore((state) => state.setUser);
  const navigate = useNavigate();

  const logout = async () => {
    if (logoutLoading) return;

    try {
      setLogoutLoading(true);
      const { data } = await httpRequest.post("/user/logout");
      toast.success(data.message);
      setUser(null);
      navigate("/login", { replace: true });
    } catch (error) {
      clientCatchError(error);
    } finally {
      setLogoutLoading(false);
    }
  };

  return { logout, logoutLoading };
};
