import { Navigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

// Protects routes like /profile so unauthenticated visitors are guided to /login
export default function ProtectedRoute({ children }) {
  const { isAuthenticated, authLoading } = useAuth();

  if (authLoading) {
    return (
      <section className="mx-auto max-w-4xl px-4 py-16 text-center text-sm text-[#607064]">
        Restoring your farmer session...
      </section>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ redirectedFromProfile: true }} />;
  }

  return children;
}
