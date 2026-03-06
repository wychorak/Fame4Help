import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useLocation } from "wouter";

export function useAuth() {
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();

  const { data: user, isLoading, error } = useQuery({
    queryKey: ["auth"],
    queryFn: api.getMe,
    retry: false,
    staleTime: Infinity,
  });

  const loginMutation = useMutation({
    mutationFn: api.login,
    onSuccess: (data) => {
      queryClient.setQueryData(["auth"], data);
      setLocation("/home");
    },
  });

  const registerMutation = useMutation({
    mutationFn: api.register,
    onSuccess: (data) => {
      queryClient.setQueryData(["auth"], data);
      setLocation("/create-profile");
    },
  });

  const logoutMutation = useMutation({
    mutationFn: api.logout,
    onSuccess: () => {
      queryClient.setQueryData(["auth"], null);
      queryClient.clear();
      setLocation("/role");
    },
  });

  return {
    user: user || null,
    isLoading,
    isAuthenticated: !!user && !error,
    login: loginMutation,
    register: registerMutation,
    logout: logoutMutation,
  };
}