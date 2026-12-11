import { Navigate, Outlet } from 'react-router';

import { getAccessToken } from '@/features/auth/session';

export function GuestRoute() {
  if (getAccessToken()) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
