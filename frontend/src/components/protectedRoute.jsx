import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <p className="text-lg font-semibold text-gray-700">Checking access...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    if (user.role === "patient") return <Navigate to="/patient" replace />;
    if (user.role === "doctor") return <Navigate to="/doctor" replace />;
    if (user.role === "admin") return <Navigate to="/admin" replace />;

    return <Navigate to="/login" replace />;
  }

  return children;
}