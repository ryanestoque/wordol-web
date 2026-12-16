import { Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Spinner } from "@/components/ui/spinner";

export function AuthLoadingScreen() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-dvh flex flex-col items-center justify-center gap-3 p-4"
    >
      <img
        src="/images/wordol_logo.svg"
        alt=""
        width={48}
        height={48}
        className="size-12"
      />
      <Spinner
        aria-hidden="true"
        role={undefined}
        aria-label={undefined}
        className="size-5 text-muted-foreground"
      />
      <span className="sr-only">Loading Wordol...</span>
    </div>
  );
}

/** Redirects unauthenticated users to /login */
export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) return <AuthLoadingScreen />;

  if (!user) return <Navigate to="/login" replace />;

  return <>{children}</>;
}

/** Redirects already-authenticated users away from auth pages (e.g. /login) */
export function PublicRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) return <AuthLoadingScreen />;

  if (user) return <Navigate to="/home" replace />;

  return <>{children}</>;
}
