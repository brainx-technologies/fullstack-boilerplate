import { QueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';

const isClientError = (error: unknown) =>
  error instanceof AxiosError &&
  error.response !== undefined &&
  error.response.status >= 400 &&
  error.response.status < 500;

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      // Retry network and 5xx errors, never 4xx: they will not succeed on retry.
      retry: (failureCount, error) => !isClientError(error) && failureCount < 2,
    },
    mutations: {
      retry: false,
    },
  },
});
