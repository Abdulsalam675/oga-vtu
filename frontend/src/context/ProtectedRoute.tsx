import { useCurrentUser } from "../hooks/useCurrentUser";
import { retrySessionRestore } from "./AuthBootstrap";
import { useAuthStore } from "../stores/authToken";
import { Navigate, Outlet } from "react-router-dom";

export default function ProtectedRoute() {
  const { accessToken, status } = useAuthStore();
  const { data: user, isLoading, isError, refetch } = useCurrentUser();

  if (status === "loading") {
    return <p>Restoring your session...</p>;
  }

  if (status === "error") {
    return (
      <div className="flex min-h-svh flex-col items-center justify-center gap-3 px-4 text-center">
        <p>We couldn&apos;t verify your session. Check your connection and try again.</p>
        <button
          type="button"
          className="rounded-lg bg-primary px-4 py-2 font-semibold text-white"
          onClick={() => void retrySessionRestore()}
        >
          Retry
        </button>
      </div>
    );
  }

  if (status === "unauthenticated" || !accessToken) {
    return <Navigate to="/signin" replace />;
  }

  if (isLoading) {
    return <p>Loading...</p>;
  }

  if (isError) {
    return (
      <div className="flex min-h-svh flex-col items-center justify-center gap-3 px-4 text-center">
        <p>We couldn&apos;t load your account. Please try again.</p>
        <button
          type="button"
          className="rounded-lg bg-primary px-4 py-2 font-semibold text-white"
          onClick={() => void refetch()}
        >
          Retry
        </button>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/signin" replace />;
  }

  return <Outlet />;
}
