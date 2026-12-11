import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { toast } from 'react-toastify';

import { FormField } from '@/components/ui/FormField';
import { getErrorMessage } from '@/lib/api-client';

import { AuthCard } from '../components/AuthCard';
import { useResetPassword } from '../hooks';
import { resetPasswordSchema, type ResetPasswordInput } from '../schemas';

/** Opened from the reset link: /reset-password?token=... */
export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') ?? '';
  const navigate = useNavigate();
  const resetPassword = useResetPassword();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });

  const onSubmit = handleSubmit(({ password }) =>
    resetPassword.mutate(
      { token, password },
      {
        onSuccess: ({ message }) => {
          toast.success(message);
          void navigate('/login', { replace: true });
        },
        onError: (error) => toast.error(getErrorMessage(error)),
      },
    ),
  );

  const footer = (
    <Link to="/login" className="text-primary-600 hover:text-primary-700 font-medium">
      Back to sign in
    </Link>
  );

  if (!token) {
    return (
      <AuthCard title="Invalid link" subtitle="This reset link is incomplete" footer={footer}>
        <p className="text-secondary-700">
          Request a new link from the{' '}
          <Link to="/forgot-password" className="text-primary-600 hover:text-primary-700">
            forgot password
          </Link>{' '}
          page.
        </p>
      </AuthCard>
    );
  }

  return (
    <AuthCard title="Choose a new password" subtitle="Enter it twice to confirm" footer={footer}>
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <FormField
          label="New password"
          type="password"
          autoComplete="new-password"
          error={errors.password?.message}
          {...register('password')}
        />
        <FormField
          label="Confirm new password"
          type="password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />
        <button type="submit" className="btn-primary w-full" disabled={resetPassword.isPending}>
          {resetPassword.isPending ? 'Saving...' : 'Set new password'}
        </button>
      </form>
    </AuthCard>
  );
}
