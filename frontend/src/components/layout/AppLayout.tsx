import { Outlet } from 'react-router';

import { Header } from './Header';

export function AppLayout() {
  return (
    <div className="bg-secondary-50 min-h-screen">
      <Header />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <Outlet />
      </main>
    </div>
  );
}
