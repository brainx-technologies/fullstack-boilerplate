import { useMe } from '@/features/auth/hooks';
import { getErrorMessage } from '@/lib/api-client';

export function DashboardPage() {
  const { data: user, isPending, isError, error, refetch } = useMe();

  if (isPending) {
    return <p className="text-secondary-500">Loading your profile...</p>;
  }

  if (isError) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6">
        <p className="text-sm text-red-700">{getErrorMessage(error)}</p>
        <button type="button" className="btn-secondary mt-4" onClick={() => void refetch()}>
          Try again
        </button>
      </div>
    );
  }

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-secondary-900 text-2xl font-semibold">Welcome, {user.name}</h1>
        <p className="text-secondary-600 mt-1">
          You are signed in. Build your first feature under <code>src/features</code>.
        </p>
      </div>

      <dl className="grid gap-4 rounded-xl bg-white p-6 shadow-sm sm:grid-cols-3">
        <div>
          <dt className="text-secondary-500 text-xs font-medium uppercase">Email</dt>
          <dd className="text-secondary-900 mt-1">{user.email}</dd>
        </div>
        <div>
          <dt className="text-secondary-500 text-xs font-medium uppercase">Role</dt>
          <dd className="text-secondary-900 mt-1 capitalize">{user.role}</dd>
        </div>
        <div>
          <dt className="text-secondary-500 text-xs font-medium uppercase">Member since</dt>
          <dd className="text-secondary-900 mt-1">
            {new Date(user.createdAt).toLocaleDateString()}
          </dd>
        </div>
      </dl>
    </section>
  );
}
