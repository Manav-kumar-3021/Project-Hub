import { Suspense, lazy } from 'react';
import { Outlet, Link } from 'react-router-dom';
import { motion } from 'motion/react';

const AmbientBackground = lazy(() => import('@/components/three/AmbientBackground'));

export default function AuthLayout({ children }) {
  const containerStyle = {
    position: 'relative',
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'var(--color-ink-950)',
    padding: 'var(--space-4)',
    fontFamily: 'var(--font-sans)',
    overflow: 'hidden',
  };

  const cardStyle = {
    position: 'relative',
    zIndex: 1,
    width: '100%',
    maxWidth: '440px',
    borderRadius: 'var(--radius-2xl)',
    padding: 'var(--space-8)',
    boxShadow: 'var(--elevation-raised-shadow)',
    backdropFilter: 'blur(var(--elevation-glass-blur))',
    WebkitBackdropFilter: 'blur(var(--elevation-glass-blur))',
  };

  const logoStyle = { textAlign: 'center', marginBottom: 'var(--space-6)' };

  return (
    <div style={containerStyle}>
      <Suspense fallback={null}>
        <AmbientBackground />
      </Suspense>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="glass"
        style={cardStyle}
      >
        <div style={logoStyle}>
          <Link to="/" style={{ textDecoration: 'none' }}>
            <h1 className="gradient-text" style={{ fontSize: 'var(--font-2xl)', fontFamily: 'var(--font-heading)', fontWeight: 800, margin: 0 }}>
              ProjectHub
            </h1>
          </Link>
        </div>
        {children || <Outlet />}
      </motion.div>
    </div>
  );
}
