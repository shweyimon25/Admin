import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { authService } from "@/api-config/services/auth.service";
import { setToken, removeToken, getToken } from "@/lib/cookie";
import type {
  ProfileUpdatePayload,
  SignInPayload,
} from "@/api-config/services/auth.service";
import type { SignInFormValues } from "@/pages/auth/schema/auth.schema";

export const authKeys = {
  profile: ["auth", "profile"] as const,
};

export function useIsAuthenticated() {
  return !!getToken();
}

export function useProfile() {
  return useQuery({
    queryKey: authKeys.profile,
    queryFn: async () => {
      const response = await authService.getProfile();
      return response.data;
    },
    enabled: !!getToken(),
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ProfileUpdatePayload) =>
      authService.updateProfile(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: authKeys.profile });
    },
  });
}

export function useSignIn() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ rememberMe, ...payload }: SignInFormValues) =>
      authService
        .signIn(payload as SignInPayload)
        .then((res) => ({ res, rememberMe })),
    onSuccess: ({ res, rememberMe }) => {
      setToken(res.data.token, rememberMe);
      queryClient.invalidateQueries({ queryKey: authKeys.profile });
      navigate("/", { replace: true });
    },
  });
}

export function useSignOut() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return () => {
    removeToken();
    queryClient.removeQueries({ queryKey: authKeys.profile });
    navigate("/auth/login", { replace: true });
  };
}
