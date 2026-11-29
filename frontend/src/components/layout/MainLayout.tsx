import { memo } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { TransactionsProvider } from "../../context/TransactionsContext";
import { useCurrentUser } from "../../hooks/useCurrentUser";

function MainLayout() {
  const { data: user, isLoading } = useCurrentUser();

  if (!isLoading && !user) {
    return <Navigate to="/signin" replace />;
  }

  return (
    <div className="flex h-svh w-full min-w-0 flex-col overflow-hidden bg-gray-extra-light text-gray-dark antialiased">
      <TransactionsProvider isLoading={isLoading}>
        <main className="min-h-0 min-w-0 w-full max-w-full flex-1 overflow-x-hidden overflow-y-auto overscroll-y-contain px-3 py-4 sm:px-4 sm:py-5">
          <Outlet context={{ isLoadingUser: isLoading }} />
        </main>
      </TransactionsProvider>
    </div>
  );
}

export default memo(MainLayout);
