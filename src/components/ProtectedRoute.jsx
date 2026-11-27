import { Navigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

// Protects routes like /profile so unauthenticated visitors are guided to /login
export default function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ redirectedFromProfile: true }} />;
  }

  return children;
}
