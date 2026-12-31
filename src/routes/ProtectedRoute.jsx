import { Navigate, useLocation } from "react-router";
import { useAuth } from "@/context/AuthContext";
import { ErrorState } from "@/components/ui/ErrorState";
import { CardSkeleton, Skeleton } from "@/components/ui/Skeleton";

const sidebarBarStyle = { backgroundColor: "rgb(255 255 255 / 0.15)" };

/**
 * Session-restore skeleton mirroring the real AppLayout geometry: sidebar
 * (hidden on mobile, rail on tablet, full on desktop), header bar, and the
 * 98%/95% page-container content area — no nested wrapper cards.
 */
function AuthLoadingState() {
  return (
    <div className="min-h-screen bg-background" role="status" aria-label="Memuat sesi">
      {/* Sidebar skeleton (md+ only, matching AppLayout rail/full widths) */}
      <div
        aria-hidden="true"
        className="fixed inset-y-0 left-0 z-50 hidden w-20 flex-col border-r border-brand-black bg-brand-black md:flex lg:w-64"
      >
        <div className="flex h-16 shrink-0 items-center gap-3 border-b border-white/10 px-4">
          <Skeleton style={sidebarBarStyle} className="h-8 w-8 shrink-0" />
          <div className="hidden min-w-0 flex-1 flex-col gap-1.5 lg:flex">
            <Skeleton style={sidebarBarStyle} className="h-4 w-20" />
            <Skeleton style={sidebarBarStyle} className="h-3 w-28" />
          </div>
        </div>
        <div className="flex flex-col gap-5 px-3 py-4">
          {Array.from({ length: 4 }).map((_, groupIndex) => (
            <div key={groupIndex} className="flex flex-col gap-1">
              <Skeleton style={sidebarBarStyle} className="mx-3 hidden h-3 w-16 lg:block" />
              {Array.from({ length: 3 }).map((_, itemIndex) => (
                <Skeleton
                  key={itemIndex}
                  style={sidebarBarStyle}
                  className="h-8 rounded-md"
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="flex min-h-screen flex-col md:pl-20 lg:pl-64">
        {/* Header skeleton */}
        <div className="flex h-16 items-center gap-3 border-b border-border bg-surface px-4 sm:px-6">
          <Skeleton className="h-9 w-9 rounded-md md:hidden" />
          <Skeleton className="h-5 w-40" />
          <div className="ml-auto flex items-center gap-2">
            <Skeleton className="h-8 w-8 rounded-full" />
            <Skeleton className="hidden h-4 w-28 sm:block" />
            <Skeleton className="hidden h-4 w-4 sm:block" />
          </div>
        </div>

        {/* Page content skeleton inside the real 98%/95% container */}
        <main className="page-container flex-1 py-6">
          <div className="flex flex-col gap-6">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div className="space-y-2">
                <Skeleton className="h-8 w-72 max-w-full" />
                <Skeleton className="h-4 w-96 max-w-full" />
              </div>
              <Skeleton className="h-9 w-48" />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <CardSkeleton />
              <CardSkeleton />
              <CardSkeleton />
              <CardSkeleton />
            </div>
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
              <CardSkeleton className="xl:col-span-7" lines={5} />
              <CardSkeleton className="xl:col-span-5" lines={5} />
            </div>
            <CardSkeleton lines={6} />
          </div>
        </main>
      </div>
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
  const location = useLocation();

  if (isLoading) return <AuthLoadingState />;
  if (isAuthenticated) {
    const from = location.state?.from?.pathname;
    const target = typeof from === "string" && from.startsWith("/") && from !== "/login" ? from : "/dashboard";
    return <Navigate to={target} replace state={null} />;
  }

  return children;
}

export default ProtectedRoute;
