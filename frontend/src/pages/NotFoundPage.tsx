import { Link } from 'react-router';

export function NotFoundPage() {
  return (
    <div className="bg-secondary-50 flex min-h-screen flex-col items-center justify-center p-6 text-center">
      <p className="text-primary-600 text-sm font-semibold">404</p>
      <h1 className="text-secondary-900 mt-2 text-2xl font-semibold">Page not found</h1>
      <p className="text-secondary-600 mt-2">The page you are looking for does not exist.</p>
      <Link to="/" className="btn-primary mt-6">
        Go home
      </Link>
    </div>
  );
}
