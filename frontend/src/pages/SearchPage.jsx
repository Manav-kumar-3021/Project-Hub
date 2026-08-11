import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import userService from '@/services/userService';
import SkeletonLoader from '@/components/common/SkeletonLoader';

const STATE_COLORS = {
  Idea: '#22D3EE', Planning: '#22D3EE', Research: '#22D3EE', Design: '#F5A524',
  Building: '#22D3EE', Testing: '#F5A524', Review: '#8B93A7', Deployment: '#F5A524',
  Iteration: '#22D3EE', Completed: '#F5A524', Blocked: '#F43F5E',
};

const hashColor = (str) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) hash = str.charCodeAt(i) + ((hash << 5) - hash);
  return `hsl(${Math.abs(hash) % 360}, 60%, 40%)`;
};

export default function SearchPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const initialQ = searchParams.get('q') || '';

  const [query, setQuery] = useState(initialQ);
  const [activeTab, setActiveTab] = useState('Projects');
  const [results, setResults] = useState({ projects: [], users: [] });
  const [isLoading, setIsLoading] = useState(false);

  const doSearch = useCallback(async (q) => {
    if (!q || q.trim().length < 2) return;
    setIsLoading(true);
    try {
      const res = await userService.globalSearch(q.trim());
      setResults(res.data);
    } catch (err) {
      setResults({ projects: [], users: [] });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialQ) doSearch(initialQ);
  }, [initialQ, doSearch]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim().length >= 2) {
      navigate(`/search?q=${encodeURIComponent(query.trim())}`);
      doSearch(query.trim());
    }
  };

  return (
    <div style={{ maxWidth: '960px', margin: '0 auto', padding: '2rem 1.5rem' }}>
      {/* Search Bar */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ marginBottom: '2rem' }}
      >
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--color-text-hi)', marginBottom: '1rem' }}>
          Search ProjectHub
        </h1>
        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '0.75rem' }}>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects, developers, skills, tags..."
            style={{
              flex: 1,
              padding: '0.75rem 1rem',
              borderRadius: 'var(--radius-md)',
              background: 'var(--color-ink-900)',
              border: '1px solid var(--color-border-default)',
              color: 'var(--color-text-hi)',
              fontSize: '1rem',
              outline: 'none',
            }}
          />
          <button
            type="submit"
            style={{
              padding: '0.75rem 1.5rem',
              borderRadius: 'var(--radius-md)',
              background: 'var(--color-cyan)',
              color: 'white',
              border: 'none',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '0.9rem',
            }}
          >
            Search
          </button>
        </form>

        {initialQ && (
          <p style={{ color: 'var(--color-text-low)', marginTop: '0.75rem', fontSize: '0.9rem' }}>
            Results for: <strong style={{ color: 'var(--color-text-mid)' }}>"{initialQ}"</strong>
          </p>
        )}
      </motion.div>

      {/* Tabs */}
      <div style={{
        display: 'flex',
        gap: '0.25rem',
        borderBottom: '1px solid var(--color-border-default)',
        marginBottom: '1.5rem',
      }}>
        {['Projects', 'People'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              padding: '0.6rem 1rem',
              border: 'none',
              background: 'none',
              cursor: 'pointer',
              color: activeTab === tab ? 'var(--color-cyan)' : 'var(--color-text-mid)',
              fontWeight: activeTab === tab ? 600 : 400,
              fontSize: '0.9rem',
              borderBottom: activeTab === tab ? '2px solid var(--color-cyan)' : '2px solid transparent',
              marginBottom: '-1px',
              transition: 'all 0.2s',
            }}
          >
            {tab} {tab === 'Projects' ? `(${results.projects.length})` : `(${results.users.length})`}
          </button>
        ))}
      </div>

      {/* Results */}
      {isLoading ? (
        <SkeletonLoader count={4} height="100px" borderRadius="var(--radius-lg)" />
      ) : (
        <AnimatePresence mode="wait">
          {activeTab === 'Projects' && (
            <motion.div
              key="projects"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              {results.projects.length === 0 ? (
                <div style={{
                  textAlign: 'center',
                  padding: '3rem',
                  color: 'var(--color-text-low)',
                  background: 'var(--color-ink-900)',
                  borderRadius: 'var(--radius-lg)',
                }}>
                  {initialQ ? `No projects found for "${initialQ}"` : 'Enter a search term to find projects.'}
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
                  {results.projects.map((project, i) => {
                    const stateColor = STATE_COLORS[project.state] || '#22D3EE';
                    return (
                      <motion.div
                        key={project.id}
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.05 }}
                        whileHover={{ y: -3 }}
                        style={{
                          background: 'var(--color-ink-900)',
                          border: '1px solid var(--color-border-default)',
                          borderRadius: 'var(--radius-lg)',
                          padding: '1.25rem',
                        }}
                      >
                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '0.6rem' }}>
                          <span style={{
                            padding: '0.2rem 0.5rem',
                            borderRadius: 'var(--radius-full)',
                            background: `${stateColor}20`,
                            color: stateColor,
                            fontSize: '0.72rem',
                            fontWeight: 600,
                          }}>
                            {project.state}
                          </span>
                          <span style={{ fontSize: '0.72rem', color: 'var(--color-text-low)' }}>{project.category}</span>
                        </div>
                        <Link to={`/projects/${project.slug}`} style={{ textDecoration: 'none' }}>
                          <h3 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--color-text-hi)', marginBottom: '0.4rem' }}>
                            {project.title}
                          </h3>
                        </Link>
                        <p style={{ color: 'var(--color-text-low)', fontSize: '0.82rem', lineHeight: 1.4 }}>
                          {project.summary?.substring(0, 80)}…
                        </p>
                        {project.owner && (
                          <Link
                            to={`/u/${project.owner.username}`}
                            style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.75rem', textDecoration: 'none' }}
                          >
                            <div style={{
                              width: '20px', height: '20px', borderRadius: '50%',
                              background: hashColor(project.owner.username || 'u'),
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                              color: 'white', fontSize: '0.6rem', fontWeight: 700,
                            }}>
                              {(project.owner.displayName || project.owner.username || 'U')[0]}
                            </div>
                            <span style={{ fontSize: '0.75rem', color: 'var(--color-text-low)' }}>
                              {project.owner.displayName || project.owner.username}
                            </span>
                          </Link>
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'People' && (
            <motion.div
              key="people"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              {results.users.length === 0 ? (
                <div style={{
                  textAlign: 'center',
                  padding: '3rem',
                  color: 'var(--color-text-low)',
                  background: 'var(--color-ink-900)',
                  borderRadius: 'var(--radius-lg)',
                }}>
                  {initialQ ? `No developers found for "${initialQ}"` : 'Enter a search term to find developers.'}
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  {results.users.map((u, i) => {
                    const avatarColor = hashColor(u.username || 'u');
                    return (
                      <motion.div
                        key={u.id}
                        initial={{ opacity: 0, x: -16 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.06 }}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '1rem',
                          background: 'var(--color-ink-900)',
                          border: '1px solid var(--color-border-default)',
                          borderRadius: 'var(--radius-lg)',
                          padding: '1rem 1.25rem',
                        }}
                      >
                        <Link to={`/u/${u.username}`} style={{ textDecoration: 'none' }}>
                          <div style={{
                            width: '48px', height: '48px', borderRadius: '50%',
                            background: avatarColor,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            color: 'white', fontWeight: 700, fontSize: '1.1rem', flexShrink: 0,
                          }}>
                            {(u.displayName || u.username || 'U')[0].toUpperCase()}
                          </div>
                        </Link>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <Link to={`/u/${u.username}`} style={{ textDecoration: 'none' }}>
                            <div style={{ fontWeight: 600, fontSize: '0.95rem', color: 'var(--color-text-hi)' }}>
                              {u.displayName || u.username}
                            </div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--color-text-low)' }}>@{u.username}</div>
                          </Link>
                          {u.headline && (
                            <p style={{ fontSize: '0.82rem', color: 'var(--color-text-mid)', margin: '0.2rem 0 0', lineHeight: 1.4 }}>
                              {u.headline}
                            </p>
                          )}
                          {u.skills?.length > 0 && (
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem', marginTop: '0.5rem' }}>
                              {u.skills.slice(0, 4).map((s, si) => {
                                const hue = (si * 53) % 360;
                                return (
                                  <span key={s} style={{
                                    padding: '0.1rem 0.45rem',
                                    borderRadius: 'var(--radius-full)',
                                    background: `hsl(${hue}, 50%, 20%)`,
                                    color: `hsl(${hue}, 80%, 70%)`,
                                    fontSize: '0.7rem',
                                  }}>
                                    {s}
                                  </span>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </div>
  );
}
