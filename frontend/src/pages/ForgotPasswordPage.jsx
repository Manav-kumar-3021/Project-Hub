import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link } from 'react-router-dom';
import authService from '@/services/authService';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import { useToast } from '@/components/common/Toast';

const forgotSchema = z.object({
  email: z.string().email('Invalid email address'),
});

export default function ForgotPasswordPage() {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { addToast } = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(forgotSchema),
  });

  const onSubmit = async (data) => {
    setIsLoading(true);
    try {
      await authService.forgotPassword(data.email);
      setIsSubmitted(true);
      addToast('Password reset link sent if account exists.', 'info');
    } catch (err) {
      addToast('Request failed. Please try again.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem', color: 'var(--color-text-hi)' }}>
        Reset Password
      </h2>
      <p style={{ color: 'var(--color-text-mid)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
        Enter your registered email address to receive a recovery link.
      </p>

      {isSubmitted ? (
        <div style={{
          background: 'rgba(34, 211, 238, 0.1)',
          border: '1px solid var(--color-cyan)',
          color: 'var(--color-cyan)',
          padding: '1rem',
          borderRadius: 'var(--radius-md)',
          marginBottom: '1.5rem',
          fontSize: '0.875rem',
        }}>
          If an account exists with that email, we've sent instructions to reset your password. Please check your inbox.
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <Input
            label="Email Address"
            name="email"
            type="email"
            placeholder="developer@projecthub.dev"
            register={register('email')}
            error={errors.email?.message}
            disabled={isLoading}
          />

          <Button type="submit" variant="primary" size="lg" isLoading={isLoading} style={{ marginTop: '0.5rem' }}>
            Send Reset Link
          </Button>
        </form>
      )}

      <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.875rem' }}>
        <Link to="/login" style={{ color: 'var(--color-text-mid)' }}>
          ← Back to Login
        </Link>
      </div>
    </div>
  );
}
