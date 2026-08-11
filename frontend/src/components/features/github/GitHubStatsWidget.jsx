import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import githubService from '@/services/githubService';
import Button from '@/components/common/Button';
import useAuthStore from '@/stores/authStore';

export default function GitHubStatsWidget({ slug, githubUrl }) {
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [error, setError] = useState(null);
  const { isAuthenticated } = useAuthStore();

  const loadStats = async (forceSync = false) => {
    if (forceSync) {
      setIsSyncing(true);
    } else {
      setIsLoading(true);
    }
    setError(null);
    try {
      const res = forceSync 
        ? await githubService.syncRepo(slug)
        : await githubService.getRepoStats(slug);
      setStats(res.data.stats);
    } catch (err) {
      setError(err.response?.data?.message || 'Repository sync not available.');
    } finally {
      setIsLoading(false);
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    if (githubUrl) {
      loadStats();
    } else {
      setIsLoading(false);
    }
  }, [slug, githubUrl]);

  if (!githubUrl) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      style={{
        background: 'var(--color-ink-900)',
        border: '1px solid var(--color-border-default)',
        borderRadius: 'var(--radius-lg)',
        padding: '1.5rem',
        marginTop: '2rem',
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontSize: '1.3rem' }}>🐙</span>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--color-text-hi)', margin: 0 }}>
            GitHub Repository Stats
          </h3>
        </div>

        {isAuthenticated && (
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => loadStats(true)} 
            isLoading={isSyncing}
            disabled={isLoading || isSyncing}
          >
            ↻ Sync Repo
          </Button>
        )}
      </div>

      {isLoading ? (
        <div style={{ color: 'var(--color-text-low)', fontSize: '0.85rem' }}>Loading repository metrics...</div>
      ) : error ? (
        <p style={{ color: 'var(--color-text-low)', fontSize: '0.85rem', margin: 0 }}>{error}</p>
      ) : stats ? (
        <div>
          {/* Stats Badges */}
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
            <div style={{ background: 'var(--color-ink-800)', border: '1px solid var(--color-border-subtle)', borderRadius: 'var(--radius-md)', padding: '0.5rem 0.85rem', minWidth: '80px' }}>
              <div style={{ fontSize: '0.7rem', color: 'var(--color-text-low)' }}>Stars</div>
              <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--color-warning)' }}>★ {stats.stars}</div>
            </div>
            <div style={{ background: 'var(--color-ink-800)', border: '1px solid var(--color-border-subtle)', borderRadius: 'var(--radius-md)', padding: '0.5rem 0.85rem', minWidth: '80px' }}>
              <div style={{ fontSize: '0.7rem', color: 'var(--color-text-low)' }}>Forks</div>
              <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--color-cyan)' }}>⑂ {stats.forks}</div>
            </div>
            <div style={{ background: 'var(--color-ink-800)', border: '1px solid var(--color-border-subtle)', borderRadius: 'var(--radius-md)', padding: '0.5rem 0.85rem', minWidth: '80px' }}>
              <div style={{ fontSize: '0.7rem', color: 'var(--color-text-low)' }}>Open Issues</div>
              <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--color-error)' }}>☉ {stats.openIssues}</div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
            {/* Recent Commits */}
            <div>
              <h4 style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--color-text-hi)', marginBottom: '0.75rem' }}>Recent Commits</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {stats.recentCommits?.slice(0, 3).map((commit, idx) => (
                  <div key={idx} style={{ padding: '0.6rem', background: 'var(--color-ink-800)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border-subtle)' }}>
                    <div style={{ fontSize: '0.82rem', fontWeight: 500, color: 'var(--color-text-mid)', lineHeight: 1.3 }}>
                      {commit.message}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--color-text-low)', marginTop: '0.35rem' }}>
                      <span>by {commit.author}</span>
                      <span>{new Date(commit.date).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Pull Requests */}
            <div>
              <h4 style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--color-text-hi)', marginBottom: '0.75rem' }}>Pull Requests</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {stats.recentPRs?.slice(0, 3).map((pr, idx) => (
                  <div key={idx} style={{ padding: '0.6rem', background: 'var(--color-ink-800)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: '0.82rem', fontWeight: 500, color: 'var(--color-text-mid)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                        {pr.title}
                      </div>
                      <span style={{ fontSize: '0.7rem', color: 'var(--color-text-low)' }}>by {pr.author}</span>
                    </div>
                    <span style={{
                      padding: '0.15rem 0.5rem',
                      borderRadius: 'var(--radius-full)',
                      background: pr.status === 'open' ? 'rgba(34, 211, 238, 0.15)' : 'rgba(34, 211, 238, 0.15)',
                      color: pr.status === 'open' ? 'var(--color-cyan)' : 'var(--color-cyan)',
                      fontSize: '0.68rem',
                      fontWeight: 600,
                      textTransform: 'uppercase',
                    }}>
                      {pr.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </motion.div>
  );
}
