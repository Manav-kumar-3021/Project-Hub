import { Suspense, lazy } from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import useAuthStore from '@/stores/authStore';
import Button from '@/components/common/Button';
import ThemeToggle from '@/components/common/ThemeToggle';
import ReplayTimelineHero from '@/components/features/timeline/ReplayTimelineHero';

const AmbientBackground = lazy(() => import('@/components/three/AmbientBackground'));

const PRINCIPLES = [
  {
    title: 'Living Project Entities',
    desc: 'Projects evolve through milestones, timeline updates, and branch histories — not static posts on a feed.',
    marker: 'cyan',
  },
  {
    title: 'Dual-Backend Parity',
    desc: 'Identical REST contracts served by Express and FastAPI, with automatic failover between them.',
    marker: 'cyan',
  },
  {
    title: 'Real Milestones, Tracked',
    desc: "Every shipped milestone is a moment on the record — replayable, not buried in a chat log.",
    marker: 'warning',
  },
];

export default function LandingPage() {
  const { isAuthenticated, user } = useAuthStore();

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-ink-950)', color: 'var(--color-text-hi)' }}>
      {/* Navigation Bar */}
      <nav className="ph-landing-nav" style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '1.25rem 2rem',
        borderBottom: '1px solid var(--color-border-subtle)',
        backdropFilter: 'blur(10px)',
        position: 'sticky',
        top: 0,
        zIndex: 50,
        background: 'color-mix(in srgb, var(--color-ink-950) 82%, transparent)',
      }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', textDecoration: 'none' }}>
          <div style={{
            width: '32px',
            height: '32px',
            borderRadius: 'var(--radius-md)',
            backgroundImage: 'var(--gradient-primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: 'var(--font-heading)',
            fontWeight: 800,
            color: '#fff',
            fontSize: '1rem',
            boxShadow: 'var(--shadow-glow-primary)',
          }}>
            P
          </div>
          <span className="ph-logo-text gradient-text" style={{ fontFamily: 'var(--font-heading)', fontSize: '1.25rem', fontWeight: 800 }}>
            ProjectHub
          </span>
        </Link>

        <div className="ph-landing-nav-actions" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <ThemeToggle />
          {isAuthenticated ? (
            <Link to="/dashboard">
              <Button variant="primary">Dashboard ({user?.displayName})</Button>
            </Link>
          ) : (
            <>
              <Link to="/login">
                <Button variant="ghost">Log In</Button>
              </Link>
              <Link to="/register">
                <Button variant="primary">Get Started</Button>
              </Link>
            </>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section
        className="ph-hero-grid"
        style={{
          position: 'relative',
          display: 'grid',
          gridTemplateColumns: 'minmax(320px, 0.85fr) minmax(360px, 1fr)',
          alignItems: 'center',
          gap: '3rem',
          padding: 'clamp(2rem, 5vw, 4rem) 2rem',
          maxWidth: '1320px',
          margin: '0 auto',
          overflow: 'hidden',
        }}
      >
        <Suspense fallback={null}>
          <AmbientBackground />
        </Suspense>

        {/* Left Column Text */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          style={{ position: 'relative', zIndex: 1 }}
        >
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            padding: '0.25rem 0.75rem',
            borderRadius: 'var(--radius-full)',
            background: 'color-mix(in srgb, var(--color-cyan) 10%, transparent)',
            border: '1px solid color-mix(in srgb, var(--color-cyan) 45%, transparent)',
            color: 'var(--color-cyan)',
            fontSize: '0.78rem',
            fontFamily: 'var(--font-mono)',
            fontWeight: 500,
            marginBottom: '1.25rem',
          }}>
            PROJECTS AS THE PRIMARY ENTITY
          </div>

          <h1 style={{
            fontFamily: 'var(--font-heading)',
            fontSize: 'clamp(2.5rem, 5vw, 3.75rem)',
            fontWeight: 700,
            lineHeight: 1.08,
            marginBottom: '1.25rem',
          }}>
            What is this project <span className="gradient-text">becoming?</span>
          </h1>

          <p style={{
            fontSize: '1.1rem',
            color: 'var(--color-text-mid)',
            marginBottom: '2rem',
            maxWidth: '48ch',
            lineHeight: 1.6,
          }}>
            ProjectHub tracks the build, not the profile. Milestones, timelines, and
            architecture live at the center — scrub the replay on the right to see
            three months of a real project's history.
          </p>

          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <Link to="/register">
              <Button variant="primary" size="lg">
                Start a project →
              </Button>
            </Link>
            <Link to="/explore">
              <Button variant="secondary" size="lg">
                Explore projects
              </Button>
            </Link>
          </div>
        </motion.div>

        {/* Right Column — the signature Replay Timeline */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          style={{ position: 'relative', zIndex: 1 }}
        >
          <ReplayTimelineHero />
        </motion.div>
      </section>

      {/* Principles — threaded along a glowing spine, not a generic 3-card grid */}
      <section style={{
        padding: '5rem 2rem',
        borderTop: '1px solid var(--color-border-subtle)',
        background: 'var(--color-ink-900)',
      }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.75rem', fontWeight: 700, marginBottom: '3rem' }}>
            Built on core engineering principles
          </h2>

          <div style={{ paddingLeft: '1.75rem', borderLeft: '1px solid var(--color-border-default)', marginLeft: '4px' }}>
            {PRINCIPLES.map((p, i) => (
              <motion.div
                key={p.title}
                initial={{ opacity: 0, x: -12 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.12 }}
                style={{ position: 'relative', paddingBottom: i === PRINCIPLES.length - 1 ? 0 : '2.5rem' }}
              >
                <span style={{
                  position: 'absolute',
                  left: '-1.8rem',
                  top: '0.35rem',
                  width: '10px',
                  height: '10px',
                  borderRadius: '50%',
                  background: `var(--color-${p.marker})`,
                  boxShadow: `0 0 10px var(--color-${p.marker})`,
                }} />
                <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.5rem', color: 'var(--color-text-hi)' }}>{p.title}</h3>
                <p style={{ color: 'var(--color-text-mid)', fontSize: '0.95rem', maxWidth: '60ch', lineHeight: 1.6 }}>{p.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{
        padding: '2rem',
        textAlign: 'center',
        borderTop: '1px solid var(--color-border-subtle)',
        color: 'var(--color-text-low)',
        fontSize: '0.875rem',
      }}>
        ProjectHub © {new Date().getFullYear()}
      </footer>

      <style>{`
        @media (max-width: 860px) {
          .ph-hero-grid {
            grid-template-columns: 1fr !important;
          }
        }
        @media (max-width: 480px) {
          .ph-logo-text {
            display: none;
          }
          .ph-landing-nav {
            padding-left: 1rem !important;
            padding-right: 1rem !important;
            gap: 0.5rem !important;
          }
          .ph-landing-nav-actions {
            gap: 0.5rem !important;
          }
          .ph-landing-nav-actions a button,
          .ph-landing-nav-actions button {
            padding: 0.45rem 0.7rem !important;
            font-size: var(--font-sm) !important;
            white-space: nowrap;
          }
        }
      `}</style>
    </div>
  );
}
