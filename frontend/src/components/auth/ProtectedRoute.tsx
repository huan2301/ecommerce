import { useAuthStore } from "@/stores/useAuthStore";
import { Navigate, Outlet } from "react-router";

interface ProtectedRouteProps {
  adminOnly?: boolean;
}


const ProtectedRoute = ({ adminOnly = false }: ProtectedRouteProps) => {
  const { accessToken, user } = useAuthStore();

  if (!accessToken) {
    return <Navigate to="/signin" replace />;
  }

  if (adminOnly && !user?.admin) {
    return <Navigate to="/403" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;