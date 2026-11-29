import { useQuery } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { api } from "../api/axios";
import { useAuthStore } from "../stores/authToken";

export interface PublicUser {
  email: string;
  fullName: string | null;
  phoneNumber: string | null;
  profileCompleted: boolean;
  bvnVerified: boolean;
}

export function useCurrentUser() {
  const accessToken = useAuthStore((state) => state.accessToken);

  return useQuery<PublicUser | null>({
    queryKey: ["currentUser"],
    queryFn: async () => {
      try {
        const { data: resBody } = await api.get("/user/me");
        return resBody.data.user;
      } catch (error) {
        const axiosError = error as AxiosError;
        if (axiosError.response?.status === 401) {
          return null;
        }
        throw error;
      }
    },
    enabled: Boolean(accessToken),
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
}
