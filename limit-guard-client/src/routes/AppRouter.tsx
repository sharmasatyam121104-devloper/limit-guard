import { Suspense, lazy, type ReactNode } from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";

import PublicRoutes from "../components/PublicRoutes";
import ProtectedRoute from "../components/ProtectedRoute";
import UserDashboardLayout from "../layouts/UserDashboardLayout";
import LoadingPage from "../components/common/LoadingPage";
import RouteError from "../pages/RouteError";
import { setRouter } from "../utils/navigation";

// Route-level code splitting keeps the initial bundle small
const Login = lazy(() => import("../pages/auth/Login"));
const NotFound = lazy(() => import("../pages/NotFound"));
const Dashboard = lazy(() => import("../pages/dashboard/Dashboard"));
const Signup = lazy(() => import("../pages/auth/Signup"));
const Profile = lazy(() => import("../pages/dashboard/Profile"));
const ApiPlayground = lazy(() => import("../pages/dashboard/ApiPlayground"));
const Usage = lazy(() => import("../pages/dashboard/Usage"));
const RateLimit = lazy(() => import("../pages/dashboard/RateLimit"));
const Activity = lazy(() => import("../pages/dashboard/Activity"));
const Notification = lazy(() => import("../pages/dashboard/Notification"));

// Keep the Suspense boundary INSIDE the router tree. LoadingPage renders
// Logo -> <Link>, which needs router context; mounting it outside
// <RouterProvider> crashes with "basename of useContext(...) is null".
const withSuspense = (element: ReactNode) => (
  <Suspense fallback={<LoadingPage />}>{element}</Suspense>
);

const router = createBrowserRouter([
  {
    element: <PublicRoutes />,
    errorElement: <RouteError />,
    children: [
      {
        path: "/login",
        element: withSuspense(<Login />),
      },
      {
        path: "/signup",
        element: withSuspense(<Signup />),
      },
    ],
  },
  {
    element: <ProtectedRoute />,
    errorElement: <RouteError />,
    children: [
      {
        path: "/",
        element: <UserDashboardLayout />,
        children: [
          {
            index: true,
            element: withSuspense(<Dashboard />),
          },
          {
            path: "/profile",
            element: withSuspense(<Profile />),
          },
          {
            path: "/playground",
            element: withSuspense(<ApiPlayground />),
          },
          {
            path: "/usage",
            element: withSuspense(<Usage />),
          },
          {
            path: "/rate-limit",
            element: withSuspense(<RateLimit />),
          },
          {
            path: "/activity",
            element: withSuspense(<Activity />),
          },
          {
            path: "/notification",
            element: withSuspense(<Notification />),
          },
        ],
      },
    ],
  },
  {
    path: "*",
    element: withSuspense(<NotFound />),
    errorElement: <RouteError />,
  },
]);

// Allow the axios interceptor to redirect without a full page reload
setRouter(router);

const AppRouter = () => {
  return <RouterProvider router={router} />;
};

export default AppRouter;
