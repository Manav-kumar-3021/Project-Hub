import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import authService from '@/services/authService';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import { useToast } from '@/components/common/Toast';

const resetSchema = z.object({
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { addToast } = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(resetSchema),
  });

  const onSubmit = async (data) => {
    if (!token) {
      setErrorMsg('Reset token missing from URL.');
      return;
    }
    setIsLoading(true);
    setErrorMsg('');
    try {
      await authService.resetPassword({ token, password: data.password });
      addToast('Password reset successfully. Please log in.', 'success');
      navigate('/login');
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Reset failed.';
      setErrorMsg(msg);
      addToast(msg, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  if (!token) {
    return (
      <div style={{ textAlign: 'center' }}>
        <h2 style={{ fontSize: '1.5rem', color: 'var(--color-error)', marginBottom: '0.5rem' }}>
          Invalid Reset Link
        </h2>
        <p style={{ color: 'var(--color-text-mid)', marginBottom: '1.5rem' }}>
          No password reset token provided.
        </p>
        <Link to="/forgot-password" style={{ color: 'var(--color-cyan)' }}>
          Request a new reset link
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem', color: 'var(--color-text-hi)' }}>
        Set New Password
      </h2>
      <p style={{ color: 'var(--color-text-mid)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
        Choose a strong password for your ProjectHub account.
      </p>

      {errorMsg && (
        <div style={{
          background: 'rgba(244, 63, 94, 0.1)',
          border: '1px solid var(--color-error)',
          color: 'var(--color-error)',
          padding: '0.75rem',
          borderRadius: 'var(--radius-md)',
          marginBottom: '1rem',
          fontSize: '0.875rem',
        }}>
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <Input
          label="New Password"
          name="password"
          type="password"
          placeholder="At least 8 characters"
          register={register('password')}
          error={errors.password?.message}
          disabled={isLoading}
        />

        <Button type="submit" variant="primary" size="lg" isLoading={isLoading} style={{ marginTop: '0.5rem' }}>
          Update Password
        </Button>
      </form>
    </div>
  );
}
