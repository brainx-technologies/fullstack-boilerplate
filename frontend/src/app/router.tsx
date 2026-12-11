import { createBrowserRouter } from 'react-router';

import { GuestRoute } from '@/components/guards/GuestRoute';
import { ProtectedRoute } from '@/components/guards/ProtectedRoute';
import { AppLayout } from '@/components/layout/AppLayout';

/**
 * Pages are lazy loaded so each route ships as its own chunk.
 * Add new routes the same way: `lazy: () => import(...).then((m) => ({ Component: m.Page }))`.
 */
export const router = createBrowserRouter([
  {
    Component: GuestRoute,
    children: [
      {
        path: '/login',
        lazy: () =>
          import('@/features/auth/pages/LoginPage').then((m) => ({ Component: m.LoginPage })),
      },
      {
        path: '/signup',
        lazy: () =>
          import('@/features/auth/pages/SignupPage').then((m) => ({ Component: m.SignupPage })),
      },
      {
        path: '/forgot-password',
        lazy: () =>
          import('@/features/auth/pages/ForgotPasswordPage').then((m) => ({
            Component: m.ForgotPasswordPage,
          })),
      },
      {
        path: '/reset-password',
        lazy: () =>
          import('@/features/auth/pages/ResetPasswordPage').then((m) => ({
            Component: m.ResetPasswordPage,
          })),
      },
    ],
  },
  {
    Component: ProtectedRoute,
    children: [
      {
        Component: AppLayout,
        children: [
          {
            index: true,
            lazy: () =>
              import('@/pages/DashboardPage').then((m) => ({ Component: m.DashboardPage })),
          },
        ],
      },
    ],
  },
  {
    path: '*',
    lazy: () => import('@/pages/NotFoundPage').then((m) => ({ Component: m.NotFoundPage })),
  },
]);
