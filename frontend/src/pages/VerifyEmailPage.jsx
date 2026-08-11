import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import authService from '@/services/authService';
import Spinner from '@/components/common/Spinner';

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const [status, setStatus] = useState('verifying'); // 'verifying' | 'success' | 'error'
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setErrorMsg('Verification token is missing.');
      return;
    }

    authService.verifyEmail(token)
      .then(() => {
        setStatus('success');
      })
      .catch((err) => {
        setStatus('error');
        setErrorMsg(err.response?.data?.message || err.message || 'Verification failed.');
      });
  }, [token]);

  return (
    <div style={{ textAlign: 'center', padding: '1rem 0' }}>
      {status === 'verifying' && (
        <div>
          <Spinner size="lg" style={{ margin: '0 auto 1rem auto' }} />
          <h2 style={{ fontSize: '1.25rem', color: 'var(--color-text-hi)' }}>
            Verifying your email...
          </h2>
        </div>
      )}

      {status === 'success' && (
        <div>
          <div style={{
            fontSize: '3rem',
            color: 'var(--color-warning)',
            marginBottom: '0.5rem',
          }}>
            ✓
          </div>
          <h2 style={{ fontSize: '1.5rem', color: 'var(--color-text-hi)', marginBottom: '0.5rem' }}>
            Email Verified!
          </h2>
          <p style={{ color: 'var(--color-text-mid)', marginBottom: '1.5rem' }}>
            Your account is now fully verified. You can explore and build projects.
          </p>
          <Link
            to="/login"
            style={{
              display: 'inline-block',
              background: 'var(--color-cyan)',
              color: 'white',
              padding: '0.75rem 1.5rem',
              borderRadius: 'var(--radius-md)',
              fontWeight: 600,
            }}
          >
            Continue to Login
          </Link>
        </div>
      )}

      {status === 'error' && (
        <div>
          <div style={{
            fontSize: '3rem',
            color: 'var(--color-error)',
            marginBottom: '0.5rem',
          }}>
            ✕
          </div>
          <h2 style={{ fontSize: '1.5rem', color: 'var(--color-text-hi)', marginBottom: '0.5rem' }}>
            Verification Failed
          </h2>
          <p style={{ color: 'var(--color-error)', marginBottom: '1.5rem' }}>
            {errorMsg}
          </p>
          <Link to="/login" style={{ color: 'var(--color-cyan)' }}>
            Return to Login
          </Link>
        </div>
      )}
    </div>
  );
}
