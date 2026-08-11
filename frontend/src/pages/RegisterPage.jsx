import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import useAuthStore from '@/stores/authStore';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import { useToast } from '@/components/common/Toast';

const registerSchema = z.object({
  username: z.string()
    .min(3, 'Username must be at least 3 characters')
    .max(30, 'Username must be at most 30 characters')
    .regex(/^[a-zA-Z0-9_]+$/, 'Alphanumeric and underscores only'),
  displayName: z.string().min(2, 'Display name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export default function RegisterPage() {
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const registerUser = useAuthStore((state) => state.register);
  const navigate = useNavigate();
  const { addToast } = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data) => {
    setIsLoading(true);
    setErrorMsg('');
    try {
      await registerUser(data);
      addToast('Account created! Verification email sent.', 'success');
      navigate('/dashboard');
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Registration failed.';
      setErrorMsg(msg);
      addToast(msg, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem', color: 'var(--color-text-hi)' }}>
        Join ProjectHub
      </h2>
      <p style={{ color: 'var(--color-text-mid)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
        Start building projects as living entities.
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
          label="Username"
          name="username"
          type="text"
          placeholder="janesmith"
          register={register('username')}
          error={errors.username?.message}
          disabled={isLoading}
        />

        <Input
          label="Display Name"
          name="displayName"
          type="text"
          placeholder="Jane Smith"
          register={register('displayName')}
          error={errors.displayName?.message}
          disabled={isLoading}
        />

        <Input
          label="Email Address"
          name="email"
          type="email"
          placeholder="jane@example.com"
          register={register('email')}
          error={errors.email?.message}
          disabled={isLoading}
        />

        <Input
          label="Password"
          name="password"
          type="password"
          placeholder="At least 8 characters"
          register={register('password')}
          error={errors.password?.message}
          disabled={isLoading}
        />

        <Button type="submit" variant="primary" size="lg" isLoading={isLoading} style={{ marginTop: '0.5rem' }}>
          Create Account
        </Button>
      </form>

      <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.875rem', color: 'var(--color-text-mid)' }}>
        Already have an account?{' '}
        <Link to="/login" style={{ color: 'var(--color-cyan)', fontWeight: 600 }}>
          Log In
        </Link>
      </div>
    </div>
  );
}
