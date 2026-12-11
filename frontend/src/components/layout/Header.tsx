import { Link } from 'react-router';

import { env } from '@/config/env';
import { useLogout, useMe } from '@/features/auth/hooks';

export function Header() {
  const { data: user } = useMe();
  const logout = useLogout();

  return (
    <header className="border-secondary-200 border-b bg-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="text-secondary-900 text-lg font-semibold">
          {env.VITE_APP_NAME}
        </Link>

        <div className="flex items-center gap-4">
          {user && (
            <div className="hidden text-right sm:block">
              <p className="text-secondary-900 text-sm font-medium">{user.name}</p>
              <p className="text-secondary-500 text-xs">{user.email}</p>
            </div>
          )}
          <button type="button" className="btn-secondary" onClick={logout}>
            Sign out
          </button>
        </div>
      </div>
    </header>
  );
}
