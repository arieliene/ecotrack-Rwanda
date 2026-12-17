import { Navigate } from "react-router-dom";
import useAuth from "../context/useAuth";

export default function DashboardRedirect() {
  const { user } = useAuth();
  const path = user?.role === "admin"
    ? "/admin"
    : user?.role === "collector"
      ? "/collector"
      : "/resident";
  return <Navigate to={path} replace />;
}
