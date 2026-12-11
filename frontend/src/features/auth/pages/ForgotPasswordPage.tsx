import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router';
import { toast } from 'react-toastify';

import { FormField } from '@/components/ui/FormField';
import { getErrorMessage } from '@/lib/api-client';

import { AuthCard } from '../components/AuthCard';
import { useForgotPassword } from '../hooks';
import { forgotPasswordSchema, type ForgotPasswordInput } from '../schemas';

export function ForgotPasswordPage() {
  const forgotPassword = useForgotPassword();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = handleSubmit(({ email }) =>
    forgotPassword.mutate(email, { onError: (error) => toast.error(getErrorMessage(error)) }),
  );

  return (
    <AuthCard
      title="Reset your password"
      subtitle="We will send you a link to choose a new password"
      footer={
        <Link to="/login" className="text-primary-600 hover:text-primary-700 font-medium">
          Back to sign in
        </Link>
      }
    >
      {forgotPassword.isSuccess ? (
        <p className="text-secondary-700" role="status">
          {forgotPassword.data.message}
        </p>
      ) : (
        <form onSubmit={onSubmit} noValidate className="space-y-5">
          <FormField
            label="Email"
            type="email"
            autoComplete="email"
            error={errors.email?.message}
            {...register('email')}
          />
          <button type="submit" className="btn-primary w-full" disabled={forgotPassword.isPending}>
            {forgotPassword.isPending ? 'Sending...' : 'Send reset link'}
          </button>
        </form>
      )}
    </AuthCard>
  );
}
