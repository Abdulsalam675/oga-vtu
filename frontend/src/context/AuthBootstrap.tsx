import axios from "axios";
import type { ReactNode } from "react";
import { useEffect } from "react";
import {
  clearAccessToken,
  setAccessToken,
  setAuthStatus,
  useAuthStore,
} from "../stores/authToken";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

let restorePromise: Promise<void> | null = null;

function restoreSession(): Promise<void> {
  if (!restorePromise) {
    setAuthStatus("loading");
    restorePromise = axios
      .post(`${BASE_URL}/auth/refresh`, {}, { withCredentials: true })
      .then(({ data }) => {
        const accessToken: unknown = data?.data?.accessToken;
        if (typeof accessToken !== "string" || !accessToken) {
          throw new Error(
            "Session refresh response did not contain an access token.",
          );
        }
        setAccessToken(accessToken);
      })
      .catch((error: unknown) => {
        if (
          axios.isAxiosError(error) &&
          error.response?.status === 401
        ) {
          clearAccessToken();
          return;
        }

        console.error("Unable to restore the authentication session.", error);
        setAuthStatus("error");
      });
  }

  return restorePromise;
}

export function retrySessionRestore(): Promise<void> {
  restorePromise = null;
  return restoreSession();
}

export default function AuthBootstrap({
  children,
}: {
  children: ReactNode;
}) {
  const status = useAuthStore((state) => state.status);

  useEffect(() => {
    void restoreSession();
  }, []);

  if (status === "loading") {
    return (
      <div className="flex min-h-svh items-center justify-center">
        <p>Restoring your session...</p>
      </div>
    );
  }

  return children;
}
