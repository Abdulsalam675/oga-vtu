import { create } from "zustand";

export type AuthStatus =
  | "loading"
  | "authenticated"
  | "unauthenticated"
  | "error";

interface AuthState {
  accessToken: string | null;
  status: AuthStatus;
}

export const useAuthStore = create<AuthState>(() => ({
  accessToken: null,
  status: "loading",
}));

export const getAccessToken = (): string | null => {
  return useAuthStore.getState().accessToken;
};

export const setAccessToken = (token: string): void => {
  useAuthStore.setState({ accessToken: token, status: "authenticated" });
};

export const clearAccessToken = (): void => {
  useAuthStore.setState({ accessToken: null, status: "unauthenticated" });
};

export const setAuthStatus = (status: AuthStatus): void => {
  useAuthStore.setState({ status });
};
