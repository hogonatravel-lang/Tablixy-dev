import { Navigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { getRoleRedirect } from "../config/roles";

const ProtectedRoute = ({ children, role, roles }) => {
  const { user, profile, loading } = useAuth();

  if (loading) return null;
  if (!user) return <Navigate to="/" replace />;

  const allowed = roles || (role ? [role] : null);
  if (allowed && !allowed.includes(profile?.role)) {
    return <Navigate to={getRoleRedirect(profile?.role, profile?.hotelId)} replace />;
  }

  return children;
};

export default ProtectedRoute;
