import React, { useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';

import useAuthStore from '@/stores/authStore';
import NotificationCenter from '@/components/features/social/NotificationCenter';
import ThemeToggle from '@/components/common/ThemeToggle';
import Avatar from '@/components/common/Avatar';

export default function MainLayout() {
  const { isAuthenticated, user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (q.length >= 2) {
      navigate(`/search?q=${encodeURIComponent(q)}`);
      setMobileMenuOpen(false);
    }
  };

  const headerStyle = {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    height: '64px',
    background: 'color-mix(in srgb, var(--color-ink-950) 78%, transparent)',
    backdropFilter: 'blur(var(--elevation-glass-blur))',
    WebkitBackdropFilter: 'blur(var(--elevation-glass-blur))',
    borderBottom: '1px solid var(--color-border-subtle)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 var(--space-6)',
    zIndex: 50,
  };

  const navLinksStyle = { display: 'flex', gap: 'var(--space-4)', alignItems: 'center' };

  const linkStyle = {
    color: 'var(--color-text-hi)',
    textDecoration: 'none',
    fontWeight: '500',
    fontSize: 'var(--font-sm)',
  };

  const searchStyle = {
    padding: 'var(--space-2) var(--space-4)',
    borderRadius: 'var(--radius-full)',
    border: '1px solid var(--color-border-default)',
    backgroundColor: 'var(--color-ink-900)',
    color: 'var(--color-text-hi)',
    outline: 'none',
    width: '250px',
    fontSize: 'var(--font-sm)',
  };

  const contentStyle = {
    marginTop: '64px',
    minHeight: 'calc(100vh - 64px)',
    backgroundColor: 'var(--color-ink-950)',
  };

  const navLinks = [
    { to: '/explore', label: 'Explore' },
    { to: '/create', label: 'Create' },
    { to: '/recruiter', label: 'Recruiter' },
    ...(isAuthenticated ? [{ to: '/dashboard', label: 'Dashboard' }] : []),
  ];

  const isActive = (to) => location.pathname === to || location.pathname.startsWith(`${to}/`);

  const NavLink = ({ to, label }) => {
    const active = isActive(to);
    return (
      <motion.div whileHover={{ y: -2 }} style={{ position: 'relative', padding: '4px 0' }}>
        <Link to={to} style={{ ...linkStyle, color: active ? 'var(--color-text-hi)' : 'var(--color-text-mid)' }}>
          {label}
        </Link>
        {active && (
          <motion.div
            layoutId="ph-active-nav-glow"
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: -8,
              height: '2px',
              borderRadius: 'var(--radius-full)',
              backgroundImage: 'var(--gradient-primary)',
              boxShadow: 'var(--shadow-glow-primary)',
            }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          />
        )}
      </motion.div>
    );
  };

  return (
    <div style={{ fontFamily: 'var(--font-sans)' }}>
      <header style={headerStyle}>
        <div style={navLinksStyle}>
          <Link to="/" className="gradient-text" style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--font-lg)', fontWeight: 800, textDecoration: 'none' }}>
            ProjectHub
          </Link>
          <form onSubmit={handleSearch} className="ph-desktop-only" style={{ display: 'flex', alignItems: 'center' }}>
            <input
              type="text"
              placeholder="Search projects..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={searchStyle}
              aria-label="Search projects"
            />
          </form>
        </div>

        {/* Desktop nav — hidden below 768px, replaced by the hamburger panel */}
        <nav className="ph-desktop-only" style={navLinksStyle}>
          {navLinks.map((l) => <NavLink key={l.to} {...l} />)}

          <ThemeToggle />

          {isAuthenticated ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <NotificationCenter />
              <div style={{ position: 'relative' }}>
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  aria-label="Account menu"
                  aria-expanded={dropdownOpen}
                  className="focus-ring"
                  style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, borderRadius: '50%' }}
                >
                  <Avatar name={user?.name || user?.username || 'U'} size={32} />
                </button>

                <AnimatePresence>
                  {dropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6, scale: 0.97 }}
                      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                      className="glass"
                      style={{
                        position: 'absolute',
                        right: 0,
                        top: '100%',
                        marginTop: 'var(--space-2)',
                        borderRadius: 'var(--radius-lg)',
                        padding: 'var(--space-2) 0',
                        minWidth: '170px',
                        boxShadow: 'var(--elevation-floating-shadow)',
                        backdropFilter: 'blur(var(--elevation-floating-blur))',
                        WebkitBackdropFilter: 'blur(var(--elevation-floating-blur))',
                      }}
                    >
                      <Link to={`/u/${user?.username}`} style={{ display: 'block', padding: 'var(--space-2) var(--space-4)', ...linkStyle }}>Profile</Link>
                      <Link to="/settings" style={{ display: 'block', padding: 'var(--space-2) var(--space-4)', ...linkStyle }}>Settings</Link>
                      {user?.roles?.some(r => ['Administrator', 'Super Administrator', 'Moderator'].includes(r)) && (
                        <Link to="/admin" style={{ display: 'block', padding: 'var(--space-2) var(--space-4)', ...linkStyle }}>⚙ Admin</Link>
                      )}
                      <button onClick={logout} style={{ display: 'block', width: '100%', textAlign: 'left', padding: 'var(--space-2) var(--space-4)', background: 'none', border: 'none', cursor: 'pointer', ...linkStyle }}>
                        Logout
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          ) : (
            <>
              <motion.div whileHover={{ y: -2 }}><Link to="/login" style={linkStyle}>Login</Link></motion.div>
              <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
                <Link to="/register" style={{ ...linkStyle, backgroundImage: 'var(--gradient-primary)', color: '#fff', padding: 'var(--space-2) var(--space-4)', borderRadius: 'var(--radius-md)' }}>
                  Register
                </Link>
              </motion.div>
            </>
          )}
        </nav>

        {/* Mobile controls — visible only below 768px */}
        <div className="ph-mobile-only" style={{ display: 'none', alignItems: 'center', gap: '0.5rem' }}>
          <ThemeToggle />
          {isAuthenticated && <NotificationCenter />}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            className="focus-ring"
            style={{
              width: '36px',
              height: '36px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--color-border-default)',
              background: 'var(--color-ink-900)',
              color: 'var(--color-text-hi)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            {mobileMenuOpen ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M18 6L6 18M6 6l12 12" /></svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M3 6h18M3 12h18M3 18h18" /></svg>
            )}
          </button>
        </div>
      </header>

      {/* Mobile slide-down panel */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="glass"
            style={{
              position: 'fixed',
              top: '64px',
              left: 0,
              right: 0,
              zIndex: 49,
              borderBottom: '1px solid var(--color-border-subtle)',
              overflow: 'hidden',
            }}
          >
            <div style={{ padding: 'var(--space-4) var(--space-6)', display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              <form onSubmit={handleSearch}>
                <input
                  type="text"
                  placeholder="Search projects..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{ ...searchStyle, width: '100%' }}
                  aria-label="Search projects"
                />
              </form>

              {navLinks.map((l) => (
                <Link key={l.to} to={l.to} style={{ ...linkStyle, fontSize: 'var(--font-base)' }} onClick={() => setMobileMenuOpen(false)}>
                  {l.label}
                </Link>
              ))}

              {isAuthenticated ? (
                <>
                  <Link to={`/u/${user?.username}`} style={{ ...linkStyle, fontSize: 'var(--font-base)' }} onClick={() => setMobileMenuOpen(false)}>Profile</Link>
                  <Link to="/settings" style={{ ...linkStyle, fontSize: 'var(--font-base)' }} onClick={() => setMobileMenuOpen(false)}>Settings</Link>
                  {user?.roles?.some(r => ['Administrator', 'Super Administrator', 'Moderator'].includes(r)) && (
                    <Link to="/admin" style={{ ...linkStyle, fontSize: 'var(--font-base)' }} onClick={() => setMobileMenuOpen(false)}>⚙ Admin</Link>
                  )}
                  <button
                    onClick={() => { logout(); setMobileMenuOpen(false); }}
                    style={{ textAlign: 'left', background: 'none', border: 'none', cursor: 'pointer', padding: 0, ...linkStyle, fontSize: 'var(--font-base)' }}
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" style={{ ...linkStyle, fontSize: 'var(--font-base)' }} onClick={() => setMobileMenuOpen(false)}>Login</Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    style={{
                      ...linkStyle,
                      fontSize: 'var(--font-base)',
                      backgroundImage: 'var(--gradient-primary)',
                      color: '#fff',
                      padding: 'var(--space-2) var(--space-4)',
                      borderRadius: 'var(--radius-md)',
                      display: 'inline-block',
                      width: 'fit-content',
                    }}
                  >
                    Register
                  </Link>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <main style={contentStyle}>
        <Outlet />
      </main>

      <style>{`
        @media (max-width: 768px) {
          .ph-desktop-only { display: none !important; }
          .ph-mobile-only { display: flex !important; }
        }
      `}</style>
    </div>
  );
}
