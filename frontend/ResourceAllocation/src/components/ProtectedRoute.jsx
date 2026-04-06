import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children, roles }) {
  const { isAuthenticated, role } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  const currentRole = String(role || "").toLowerCase();
  const allowedRoles = (roles || []).map((r) => String(r).toLowerCase());
  if (roles && !allowedRoles.includes(currentRole)) {
    return <Navigate to="/" replace />;
  }
  return children || <Outlet />;
}
