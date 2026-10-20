import { Suspense, lazy } from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";

import PublicRoutes from "../components/PublicRoutes";
import ProtectedRoute from "../components/ProtectedRoute";
import UserDashboardLayout from "../layouts/UserDashboardLayout";
import LoadingPage from "../components/common/LoadingPage";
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

const router = createBrowserRouter([
  {
    element: <PublicRoutes />,
    children: [
      {
        path: "/login",
        element: <Login />,
      },
      {
        path: "/signup",
        element: <Signup />,
      },
    ],
  },
  {
    element: <ProtectedRoute/>,
    children: [
      {
        path: "/",
        element: <UserDashboardLayout />,
        children: [
          {
            index: true,
            element: <Dashboard />,
          },
          {
            path: '/profile',
            element: <Profile/>
          },
          {
            path: '/playground',
            element: <ApiPlayground/>
          },
          {
            path: '/usage',
            element: <Usage/>
          },
          {
            path: '/rate-limit',
            element: <RateLimit/>
          },
          {
            path: '/activity',
            element: <Activity/>
          },
          {
            path: "/notification",
            element: <Notification />,
          }

        ]
    }
    ],
  }
,
  {
    path: "*",
    element: <NotFound />,
  },
]);

// Allow the axios interceptor to redirect without a full page reload
setRouter(router);

const AppRouter = () => {
  return (
    <Suspense fallback={<LoadingPage />}>
      <RouterProvider router={router} />
    </Suspense>
  );
};

export default AppRouter;
