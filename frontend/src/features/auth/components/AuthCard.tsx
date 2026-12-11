import type { ReactNode } from 'react';

import { env } from '@/config/env';

interface AuthCardProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}

export function AuthCard({ title, subtitle, children, footer }: AuthCardProps) {
  return (
    <div className="bg-secondary-50 flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <p className="text-primary-600 text-center text-sm font-semibold">{env.VITE_APP_NAME}</p>
        <h1 className="text-secondary-900 mt-2 text-center text-2xl font-semibold">{title}</h1>
        <p className="text-secondary-600 mt-1 text-center">{subtitle}</p>
        <div className="mt-8 rounded-xl bg-white p-8 shadow-sm">{children}</div>
        <p className="text-secondary-600 mt-6 text-center text-sm">{footer}</p>
      </div>
    </div>
  );
}
