import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import useAuthStore from '@/stores/authStore';
import useProjectStore from '@/stores/projectStore';
import Button from '@/components/common/Button';
import SkeletonLoader from '@/components/common/SkeletonLoader';

const TABS = ['My Projects', 'Bookmarks', 'Collabs'];

const STATE_COLORS = {
  Idea: '#22D3EE', Planning: '#22D3EE', Research: '#22D3EE', Design: '#F5A524',
  Building: '#22D3EE', Testing: '#F5A524', Review: '#8B93A7', Deployment: '#F5A524',
  Iteration: '#22D3EE', Completed: '#F5A524', Blocked: '#F43F5E',
};

export default function DashboardPage() {
  const { user } = useAuthStore();
  const { projects, isLoading, fetchProjects } = useProjectStore();
  const [searchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');

  const [activeTab, setActiveTab] = useState(() => {
    if (tabParam === 'collabs') return 'Collabs';
    if (tabParam === 'bookmarks') return 'Bookmarks';
    return 'My Projects';
  });

  useEffect(() => {
    fetchProjects({ page: 1, limit: 50 });
  }, [fetchProjects]);

  const myProjects = (projects || []).filter(
    (p) => p.owner?.id === user?.id || p.owner === user?.id
  );

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '2rem 1.5rem' }}>
      {/* Dashboard Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        style={{ marginBottom: '2rem' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--color-text-hi)', margin: 0 }}>
              Dashboard
            </h1>
            <p style={{ color: 'var(--color-text-mid)', marginTop: '0.25rem', fontSize: '0.95rem' }}>
              Welcome back, <span style={{ color: 'var(--color-cyan)', fontWeight: 600 }}>{user?.displayName || user?.username}</span>
            </p>
          </div>
          <Link to="/create">
            <Button variant="primary">+ New Project</Button>
          </Link>
        </div>

        {/* Stats Bar */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
          gap: '1rem',
          marginTop: '1.5rem',
        }}>
          {[
            { label: 'Projects', value: myProjects.length },
            { label: 'Active', value: myProjects.filter(p => !['Completed', 'Blocked'].includes(p.state)).length },
            { label: 'Completed', value: myProjects.filter(p => p.state === 'Completed').length },
          ].map((stat) => (
            <div key={stat.label} style={{
              background: 'var(--color-ink-900)',
              border: '1px solid var(--color-border-default)',
              borderRadius: 'var(--radius-lg)',
              padding: '1rem 1.25rem',
            }}>
              <div style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--color-text-hi)' }}>{stat.value}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--color-text-low)', marginTop: '0.2rem' }}>{stat.label}</div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Tabs */}
      <div style={{
        display: 'flex',
        gap: '0.25rem',
        borderBottom: '1px solid var(--color-border-default)',
        marginBottom: '1.5rem',
      }}>
        {TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              padding: '0.65rem 1.1rem',
              border: 'none',
              background: 'none',
              cursor: 'pointer',
              color: activeTab === tab ? 'var(--color-cyan)' : 'var(--color-text-mid)',
              fontWeight: activeTab === tab ? 600 : 400,
              fontSize: '0.9rem',
              borderBottom: activeTab === tab ? '2px solid var(--color-cyan)' : '2px solid transparent',
              marginBottom: '-1px',
              transition: 'all 0.2s ease',
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'My Projects' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          {isLoading ? (
            <SkeletonLoader count={3} height="120px" borderRadius="var(--radius-lg)" />
          ) : myProjects.length === 0 ? (
            <div style={{
              textAlign: 'center',
              padding: '4rem 2rem',
              background: 'var(--color-ink-900)',
              borderRadius: 'var(--radius-lg)',
              border: '1px dashed var(--color-border-default)',
            }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🚀</div>
              <h3 style={{ color: 'var(--color-text-hi)', marginBottom: '0.5rem' }}>No projects yet</h3>
              <p style={{ color: 'var(--color-text-low)', marginBottom: '1.5rem' }}>Start building something amazing</p>
              <Link to="/create"><Button variant="primary">Create First Project</Button></Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {myProjects.map((project, i) => {
                const stateColor = STATE_COLORS[project.state] || '#22D3EE';
                return (
                  <motion.div
                    key={project.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.06 }}
                    style={{
                      background: 'var(--color-ink-900)',
                      border: '1px solid var(--color-border-default)',
                      borderRadius: 'var(--radius-lg)',
                      padding: '1.25rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '1rem',
                      flexWrap: 'wrap',
                    }}
                  >
                    <div style={{ flex: 1, minWidth: '200px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.4rem' }}>
                        <span style={{
                          padding: '0.2rem 0.6rem',
                          borderRadius: 'var(--radius-full)',
                          background: `${stateColor}20`,
                          color: stateColor,
                          fontSize: '0.75rem',
                          fontWeight: 600,
                          border: `1px solid ${stateColor}40`,
                        }}>
                          {project.state}
                        </span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--color-text-low)' }}>
                          {project.category}
                        </span>
                      </div>
                      <Link to={`/projects/${project.slug}`} style={{ textDecoration: 'none' }}>
                        <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--color-text-hi)', margin: 0, marginBottom: '0.25rem' }}>
                          {project.title}
                        </h3>
                      </Link>
                      <p style={{ color: 'var(--color-text-low)', fontSize: '0.85rem', margin: 0 }}>
                        {project.summary?.substring(0, 100)}{project.summary?.length > 100 ? '…' : ''}
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', flexShrink: 0 }}>
                      <Link to={`/projects/${project.slug}`}>
                        <Button variant="ghost" size="sm">View</Button>
                      </Link>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </motion.div>
      )}

      {activeTab === 'Bookmarks' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          style={{
            textAlign: 'center',
            padding: '4rem 2rem',
            background: 'var(--color-ink-900)',
            borderRadius: 'var(--radius-lg)',
          }}
        >
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>★</div>
          <h3 style={{ color: 'var(--color-text-hi)', marginBottom: '0.5rem' }}>Bookmarked Projects</h3>
          <p style={{ color: 'var(--color-text-low)' }}>
            Projects you bookmark on the explore feed will appear here.
          </p>
        </motion.div>
      )}

      {activeTab === 'Collabs' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          style={{
            textAlign: 'center',
            padding: '4rem 2rem',
            background: 'var(--color-ink-900)',
            borderRadius: 'var(--radius-lg)',
          }}
        >
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🤝</div>
          <h3 style={{ color: 'var(--color-text-hi)', marginBottom: '0.5rem' }}>Collaboration Workspace</h3>
          <p style={{ color: 'var(--color-text-low)' }}>
            Invitations and collaboration requests for your projects will appear here.
          </p>
        </motion.div>
      )}
    </div>
  );
}
