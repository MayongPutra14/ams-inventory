import { Navigate, useLocation } from "react-router";
import { useAuth } from "@/context/AuthContext";
import { ErrorState } from "@/components/ui/ErrorState";
import { Skeleton, TableSkeleton } from "@/components/ui/Skeleton";

function AuthLoadingState() {
  return (
    <div className="page-container space-y-4 py-6" role="status" aria-label="Memuat sesi">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-4 w-64" />
      <TableSkeleton rows={5} columns={4} />
    </div>
  );
}

/** Requires authentication; shows a skeleton while the session is restored. */
export function ProtectedRoute({ children }) {
  const { isAuthenticated, isLoading, authError, retryRestore, token, user } = useAuth();
  const location = useLocation();

  if (isLoading) return <AuthLoadingState />;

  // Session restore failed for a non-401 reason and no cached user is available.
  if (authError && token && !user) {
    return (
      <div className="page-container py-6">
        <ErrorState
          title="Sesi tidak dapat dipulihkan"
          message={authError.message ?? "Terjadi kesalahan. Silakan coba lagi."}
          onRetry={retryRestore}
        />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return children;
}

/** Guest-only route (e.g. /login): authenticated users go to the dashboard. */
export function PublicRoute({ children }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) return <AuthLoadingState />;
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;

  return children;
}

export default ProtectedRoute;
