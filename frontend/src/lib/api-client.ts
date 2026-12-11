import axios, { AxiosError } from 'axios';

import { env } from '@/config/env';
import { clearSession, getAccessToken } from '@/features/auth/session';
import type { ApiError } from '@/types/api';

/** Requests where a 401 means "wrong credentials", not "session expired". */
const AUTH_ENDPOINTS = ['auth/login', 'auth/signup'];

export const apiClient = axios.create({
  baseURL: env.VITE_API_BASE_URL.replace(/\/?$/, '/'),
  headers: { 'Content-Type': 'application/json' },
  timeout: 15_000,
});

apiClient.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`);
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (error instanceof AxiosError && error.response?.status === 401) {
      const url = error.config?.url ?? '';
      const isAuthEndpoint = AUTH_ENDPOINTS.some((endpoint) => url.includes(endpoint));
      if (!isAuthEndpoint) {
        clearSession();
        if (window.location.pathname !== '/login') {
          window.location.assign('/login');
        }
      }
    }
    return Promise.reject(error);
  },
);

/** Turns any thrown value into a readable message, using the backend error shape when present. */
export function getErrorMessage(error: unknown, fallback = 'Something went wrong'): string {
  if (error instanceof AxiosError) {
    const data = error.response?.data as Partial<ApiError> | undefined;
    if (data?.message) {
      return Array.isArray(data.message) ? data.message.join(', ') : data.message;
    }
    if (error.code === AxiosError.ECONNABORTED) return 'The request timed out';
    if (!error.response) return 'Cannot reach the server';
    return error.message || fallback;
  }
  if (error instanceof Error) return error.message;
  return fallback;
}
