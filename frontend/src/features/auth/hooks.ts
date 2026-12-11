import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';

import type { AuthResponse } from '@/types/api';

import { forgotPassword, getMe, login, resetPassword, signup } from './api';
import { clearSession, getAccessToken, setSession } from './session';

export const authKeys = {
  me: ['auth', 'me'] as const,
};

function useAuthSuccess() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return ({ accessToken, user }: AuthResponse) => {
    setSession({ accessToken, user });
    queryClient.setQueryData(authKeys.me, user);
    void navigate('/', { replace: true });
  };
}

export function useLogin() {
  const onSuccess = useAuthSuccess();
  return useMutation({ mutationFn: login, onSuccess });
}

export function useSignup() {
  const onSuccess = useAuthSuccess();
  return useMutation({ mutationFn: signup, onSuccess });
}

export function useMe() {
  return useQuery({
    queryKey: authKeys.me,
    queryFn: getMe,
    enabled: Boolean(getAccessToken()),
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return () => {
    clearSession();
    queryClient.clear();
    void navigate('/login', { replace: true });
  };
}

export function useForgotPassword() {
  return useMutation({ mutationFn: forgotPassword });
}

export function useResetPassword() {
  return useMutation({
    mutationFn: ({ token, password }: { token: string; password: string }) =>
      resetPassword(token, password),
  });
}
