import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import useAuthStore from '@/stores/authStore';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import { useToast } from '@/components/common/Toast';

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export default function LoginPage() {
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const login = useAuthStore((state) => state.login);
  const navigate = useNavigate();
  const { addToast } = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data) => {
    setIsLoading(true);
    setErrorMsg('');
    try {
      await login(data);
      addToast('Successfully authenticated. Welcome back!', 'success');
      navigate('/dashboard');
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Login failed. Please check credentials.';
      setErrorMsg(msg);
      addToast(msg, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem', color: 'var(--color-text-hi)' }}>
        Welcome Back
      </h2>
      <p style={{ color: 'var(--color-text-mid)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
        Log in to continue evolving your projects.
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
          label="Email Address"
          name="email"
          type="email"
          placeholder="developer@projecthub.dev"
          register={register('email')}
          error={errors.email?.message}
          disabled={isLoading}
        />

        <div>
          <Input
            label="Password"
            name="password"
            type="password"
            placeholder="••••••••"
            register={register('password')}
            error={errors.password?.message}
            disabled={isLoading}
          />
          <div style={{ textAlign: 'right', marginTop: '0.25rem' }}>
            <Link to="/forgot-password" style={{ fontSize: '0.8rem', color: 'var(--color-text-mid)' }}>
              Forgot Password?
            </Link>
          </div>
        </div>

        <Button type="submit" variant="primary" size="lg" isLoading={isLoading} style={{ marginTop: '0.5rem' }}>
          Log In
        </Button>
      </form>

      <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.875rem', color: 'var(--color-text-mid)' }}>
        Don't have an account?{' '}
        <Link to="/register" style={{ color: 'var(--color-cyan)', fontWeight: 600 }}>
          Create ProjectHub Account
        </Link>
      </div>
    </div>
  );
}
