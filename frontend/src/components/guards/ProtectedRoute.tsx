import { Navigate, Outlet, useLocation } from 'react-router';

import { getAccessToken } from '@/features/auth/session';

export function ProtectedRoute() {
  const location = useLocation();

  if (!getAccessToken()) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}
