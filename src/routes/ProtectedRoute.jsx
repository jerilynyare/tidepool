import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../features/auth/AuthContext";

export default function ProtectedRoute() {
  const { user, isAdmin, loading } = useAuth();

  if (loading || (user && !isAdmin)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-obsidian text-seafoam">
        Checking administrator access...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/admin/login" replace />;
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
