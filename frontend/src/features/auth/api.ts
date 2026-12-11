import { apiClient } from '@/lib/api-client';
import type { AuthResponse, MessageResponse, User } from '@/types/api';

import type { LoginInput, SignupInput } from './schemas';

export async function login(input: LoginInput): Promise<AuthResponse> {
  const { data } = await apiClient.post<AuthResponse>('auth/login', input);
  return data;
}

export async function signup(input: SignupInput): Promise<AuthResponse> {
  const { name, email, password } = input;
  const { data } = await apiClient.post<AuthResponse>('auth/signup', { name, email, password });
  return data;
}

export async function getMe(): Promise<User> {
  const { data } = await apiClient.get<User>('auth/me');
  return data;
}

export async function forgotPassword(email: string): Promise<MessageResponse> {
  const { data } = await apiClient.post<MessageResponse>('auth/forgot-password', { email });
  return data;
}

export async function resetPassword(token: string, password: string): Promise<MessageResponse> {
  const { data } = await apiClient.post<MessageResponse>('auth/reset-password', {
    token,
    password,
  });
  return data;
}
