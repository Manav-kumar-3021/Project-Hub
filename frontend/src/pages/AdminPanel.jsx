import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import adminService from '@/services/adminService';
import useAuthStore from '@/stores/authStore';
import Button from '@/components/common/Button';
import { useToast } from '@/components/common/Toast';
import SkeletonLoader from '@/components/common/SkeletonLoader';

function StatTile({ label, value, icon, color }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      style={{
        background: 'var(--color-ink-900)',
        border: `1px solid ${color}30`,
        borderRadius: 'var(--radius-lg)',
        padding: '1.4rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.5rem',
      }}
    >
      <span style={{ fontSize: '1.5rem' }}>{icon}</span>
      <div style={{ fontSize: '2rem', fontWeight: 800, color }}>{value ?? '—'}</div>
      <div style={{ fontSize: '0.8rem', color: 'var(--color-text-low)', fontWeight: 500 }}>{label}</div>
    </motion.div>
  );
}

const ADMIN_ROLES = ['Administrator', 'Super Administrator', 'Moderator'];

export default function AdminPanel() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [slugInput, setSlugInput] = useState('');
  const [isModerating, setIsModerating] = useState(false);
  const { addToast } = useToast();

  const isAdmin = user?.roles?.some(r => ADMIN_ROLES.includes(r));

  useEffect(() => {
    if (!isAdmin) { setIsLoading(false); return; }
    adminService.getAdminStats()
      .then(res => setStats(res.data))
      .catch(() => setStats(null))
      .finally(() => setIsLoading(false));
  }, [isAdmin]);

  const handleModerate = async (action) => {
    if (!slugInput.trim()) { addToast('Enter a project slug first.', 'warning'); return; }
    setIsModerating(true);
    try {
      await adminService.moderateProject(slugInput.trim(), action);
      addToast(`Project ${action.toLowerCase()}d successfully!`, 'success');
      setSlugInput('');
    } catch (err) {
      addToast(err.response?.data?.message || 'Moderation action failed.', 'error');
    } finally {
      setIsModerating(false);
    }
  };

  if (!isAdmin) {
    return (
      <div style={{ maxWidth: '600px', margin: '4rem auto', textAlign: 'center', padding: '2rem' }}>
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔒</div>
        <h2 style={{ color: 'var(--color-text-hi)', fontSize: '1.5rem', marginBottom: '0.5rem' }}>
          Admin Access Required
        </h2>
        <p style={{ color: 'var(--color-text-low)' }}>
          This panel is restricted to Administrators, Super Administrators, and Moderators.
        </p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1000px', margin: '2rem auto', padding: '0 1.5rem' }}>
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
          <span style={{ fontSize: '1.5rem' }}>⚙️</span>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--color-text-hi)', margin: 0 }}>
            Admin Panel
          </h1>
        </div>
        <p style={{ color: 'var(--color-text-mid)' }}>
          Platform health, user stats, and project moderation controls.
        </p>
      </motion.div>

      {/* Platform Stats */}
      <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--color-text-mid)', marginBottom: '1rem' }}>
        Platform Overview
      </h2>

      {isLoading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '1rem', marginBottom: '2.5rem' }}>
          {[...Array(4)].map((_, i) => <SkeletonLoader key={i} height="110px" borderRadius="var(--radius-lg)" count={1} />)}
        </div>
      ) : stats ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '1rem', marginBottom: '2.5rem' }}>
          <StatTile label="Total Users" value={stats.totalUsers} icon="👥" color="var(--color-cyan)" />
          <StatTile label="Total Projects" value={stats.totalProjects} icon="🗂️" color="var(--color-cyan)" />
          <StatTile label="Timeline Posts" value={stats.activeTimelines} icon="📋" color="var(--color-cyan)" />
          <StatTile label="Flagged Projects" value={stats.flaggedProjects} icon="⚑" color="var(--color-error)" />
        </div>
      ) : (
        <p style={{ color: 'var(--color-text-low)', marginBottom: '2.5rem' }}>Stats unavailable.</p>
      )}

      {/* Project Moderation */}
      <div style={{
        background: 'var(--color-ink-900)',
        border: '1px solid var(--color-border-default)',
        borderRadius: 'var(--radius-lg)',
        padding: '1.5rem',
      }}>
        <h2 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--color-text-hi)', marginBottom: '0.5rem' }}>
          Project Moderation
        </h2>
        <p style={{ fontSize: '0.85rem', color: 'var(--color-text-mid)', marginBottom: '1.25rem' }}>
          Enter a project slug and choose a moderation action.
        </p>

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
          <input
            value={slugInput}
            onChange={(e) => setSlugInput(e.target.value)}
            placeholder="project-slug"
            style={{
              flex: 1,
              minWidth: '200px',
              padding: '0.65rem 1rem',
              borderRadius: 'var(--radius-md)',
              background: 'var(--color-ink-800)',
              border: '1px solid var(--color-border-default)',
              color: 'var(--color-text-hi)',
              fontSize: '0.875rem',
              outline: 'none',
            }}
          />
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          {['Flag', 'Archive', 'Restore'].map(action => (
            <Button
              key={action}
              variant={action === 'Restore' ? 'secondary' : action === 'Flag' ? 'ghost' : 'danger'}
              size="sm"
              isLoading={isModerating}
              onClick={() => handleModerate(action)}
            >
              {action === 'Flag' ? '⚑ Flag' : action === 'Archive' ? '🗃 Archive' : '↺ Restore'}
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}
