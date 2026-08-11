import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import aiService from '@/services/aiService';
import useAuthStore from '@/stores/authStore';
import SkeletonLoader from '@/components/common/SkeletonLoader';

function StatCard({ label, value, icon, color = 'var(--color-cyan)', description = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      style={{
        background: 'var(--color-ink-900)',
        border: `1px solid ${color}30`,
        borderRadius: 'var(--radius-lg)',
        padding: '1.1rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.4rem',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <span style={{ fontSize: '1.2rem' }}>{icon}</span>
        <span style={{ fontSize: '0.78rem', color: 'var(--color-text-low)', fontWeight: 500 }}>{label}</span>
      </div>
      <div style={{ fontSize: '1.8rem', fontWeight: 800, color }}>
        {value ?? '—'}
      </div>
      {description && (
        <div style={{ fontSize: '0.72rem', color: 'var(--color-text-low)' }}>{description}</div>
      )}
    </motion.div>
  );
}

function MilestoneProgressBar({ total, completed }) {
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
        <span style={{ fontSize: '0.8rem', color: 'var(--color-text-mid)' }}>Milestone Progress</span>
        <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-cyan)' }}>{pct}%</span>
      </div>
      <div style={{
        height: '6px',
        background: 'var(--color-ink-800)',
        borderRadius: 'var(--radius-full)',
        overflow: 'hidden',
      }}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          style={{
            height: '100%',
            background: 'linear-gradient(90deg, var(--color-cyan) 0%, var(--color-cyan) 100%)',
            borderRadius: 'var(--radius-full)',
          }}
        />
      </div>
      <div style={{ fontSize: '0.72rem', color: 'var(--color-text-low)', marginTop: '0.3rem' }}>
        {completed} of {total} milestones completed
      </div>
    </div>
  );
}

export default function AnalyticsDashboard({ slug, isOwner }) {
  const [analytics, setAnalytics] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (!isAuthenticated) {
      setIsLoading(false);
      return;
    }
    const load = async () => {
      try {
        const res = await aiService.getProjectAnalytics(slug);
        setAnalytics(res.data);
      } catch (err) {
        setError('Failed to load analytics.');
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, [slug, isAuthenticated]);

  if (!isAuthenticated) return null;

  return (
    <div style={{ marginTop: '2rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1rem' }}>
        <span style={{ fontSize: '1rem' }}>📊</span>
        <h3 style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--color-text-hi)', margin: 0 }}>
          Project Analytics
        </h3>
        {isOwner && (
          <span style={{
            padding: '0.15rem 0.5rem',
            borderRadius: 'var(--radius-full)',
            background: 'rgba(34, 211, 238, 0.15)',
            color: 'var(--color-cyan)',
            fontSize: '0.7rem',
            fontWeight: 600,
          }}>
            Owner View
          </span>
        )}
      </div>

      {isLoading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: '0.85rem' }}>
          {[...Array(5)].map((_, i) => (
            <SkeletonLoader key={i} height="90px" borderRadius="var(--radius-lg)" count={1} />
          ))}
        </div>
      ) : error ? (
        <p style={{ color: 'var(--color-text-low)', fontSize: '0.85rem' }}>{error}</p>
      ) : analytics ? (
        <div>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))',
            gap: '0.85rem',
            marginBottom: '1.25rem',
          }}>
            <StatCard label="Followers" value={analytics.followers} icon="👥" color="var(--color-cyan)" />
            <StatCard label="Bookmarks" value={analytics.bookmarks} icon="★" color="var(--color-warning)" />
            <StatCard label="Comments" value={analytics.comments} icon="💬" color="var(--color-cyan)" />
            <StatCard label="Timeline Posts" value={analytics.updatesCount} icon="📋" color="var(--color-cyan)" />
            <StatCard label="Team Size" value={(analytics.collaboratorsCount || 0) + 1} icon="🤝" color="var(--color-text-mid)" description="Including owner" />
          </div>

          {analytics.milestonesTotal > 0 && (
            <div style={{
              background: 'var(--color-ink-900)',
              border: '1px solid var(--color-border-default)',
              borderRadius: 'var(--radius-lg)',
              padding: '1.1rem',
            }}>
              <MilestoneProgressBar
                total={analytics.milestonesTotal}
                completed={analytics.milestonesCompleted}
              />
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
