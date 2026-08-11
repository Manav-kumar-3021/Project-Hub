import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import useProjectStore from '@/stores/projectStore';
import Button from '@/components/common/Button';
import SkeletonLoader from '@/components/common/SkeletonLoader';

const STATE_COLORS = {
  Idea: '#22D3EE',
  Planning: '#22D3EE',
  Research: '#22D3EE',
  Design: '#F5A524',
  Building: '#22D3EE',
  Testing: '#F5A524',
  Review: '#8B93A7',
  Deployment: '#F5A524',
  Iteration: '#22D3EE',
  Completed: '#F5A524',
  Blocked: '#F43F5E',
};

const STATES = [
  'All', 'Idea', 'Planning', 'Research', 'Design', 'Building',
  'Testing', 'Review', 'Deployment', 'Iteration', 'Completed', 'Blocked'
];

export default function ProjectListPage() {
  const { projects, pagination, isLoading, fetchProjects } = useProjectStore();
  const [selectedState, setSelectedState] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const params = {};
    if (selectedState !== 'All') params.state = selectedState;
    if (searchQuery) params.search = searchQuery;
    fetchProjects(params);
  }, [selectedState, searchQuery, fetchProjects]);

  return (
    <div style={{ maxWidth: '1280px', margin: '2rem auto', padding: '0 1.5rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '2.25rem', fontWeight: 700, color: 'var(--color-text-hi)' }}>
            Explore Projects
          </h1>
          <p style={{ color: 'var(--color-text-mid)' }}>
            Discover living projects built by engineers and creators.
          </p>
        </div>

        <Link to="/create">
          <Button variant="primary" size="md">
            + Start a Project
          </Button>
        </Link>
      </div>

      {/* Filter Bar */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
        {/* Search Input */}
        <input
          type="text"
          placeholder="Search projects by title, summary, or tech stack..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{
            width: '100%',
            padding: '0.875rem 1.25rem',
            borderRadius: 'var(--radius-lg)',
            background: 'var(--color-ink-900)',
            border: '1px solid var(--color-border-default)',
            color: 'var(--color-text-hi)',
            fontSize: '0.95rem',
            outline: 'none',
          }}
        />

        {/* State Filter Pills */}
        <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto', paddingBottom: '0.5rem' }}>
          {STATES.map((st) => {
            const isSelected = selectedState === st;
            const color = STATE_COLORS[st] || 'var(--color-cyan)';
            return (
              <button
                key={st}
                onClick={() => setSelectedState(st)}
                style={{
                  padding: '0.4rem 0.85rem',
                  borderRadius: 'var(--radius-full)',
                  border: `1px solid ${isSelected ? color : 'var(--color-border-default)'}`,
                  background: isSelected ? `${color}20` : 'var(--color-ink-800)',
                  color: isSelected ? color : 'var(--color-text-mid)',
                  cursor: 'pointer',
                  fontWeight: isSelected ? 600 : 400,
                  fontSize: '0.85rem',
                  whiteSpace: 'nowrap',
                  transition: 'all 0.2s ease',
                }}
              >
                {st !== 'All' && <span style={{ marginRight: '6px' }}>●</span>}
                {st}
              </button>
            );
          })}
        </div>
      </div>

      {/* Projects Grid */}
      {isLoading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <SkeletonLoader key={n} height="220px" borderRadius="var(--radius-lg)" />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '4rem 1rem',
          background: 'var(--color-ink-900)',
          borderRadius: 'var(--radius-lg)',
          border: '1px border-default',
        }}>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem', color: 'var(--color-text-mid)' }}>
            No projects found
          </h3>
          <p style={{ color: 'var(--color-text-low)', marginBottom: '1.5rem' }}>
            Be the first to build a project in this lifecycle state.
          </p>
          <Link to="/create">
            <Button variant="primary">Create Project</Button>
          </Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
          {projects.map((project) => {
            const stateColor = STATE_COLORS[project.state] || 'var(--color-cyan)';
            return (
              <Link
                key={project.id || project.slug}
                to={`/projects/${project.slug}`}
                style={{ textDecoration: 'none', color: 'inherit' }}
              >
                <div style={{
                  background: 'var(--color-ink-900)',
                  border: '1px solid var(--color-border-default)',
                  borderRadius: 'var(--radius-lg)',
                  padding: '1.5rem',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  height: '100%',
                  transition: 'transform 0.2s, border-color 0.2s',
                  cursor: 'pointer',
                }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                      <span style={{
                        padding: '0.2rem 0.6rem',
                        borderRadius: 'var(--radius-full)',
                        background: `${stateColor}15`,
                        color: stateColor,
                        border: `1px solid ${stateColor}40`,
                        fontSize: '0.75rem',
                        fontWeight: 600,
                      }}>
                        ● {project.state}
                      </span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--color-text-low)' }}>
                        {project.category}
                      </span>
                    </div>

                    <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--color-text-hi)' }}>
                      {project.title}
                    </h3>
                    
                    <p style={{
                      fontSize: '0.9rem',
                      color: 'var(--color-text-mid)',
                      lineHeight: 1.5,
                      marginBottom: '1rem',
                      display: '-webkit-box',
                      WebkitLineClamp: 3,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                    }}>
                      {project.summary}
                    </p>
                  </div>

                  <div>
                    {/* Tags */}
                    {project.tags && project.tags.length > 0 && (
                      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                        {project.tags.slice(0, 4).map((tag, i) => (
                          <span key={i} style={{
                            fontSize: '0.75rem',
                            background: 'var(--color-ink-800)',
                            color: 'var(--color-text-mid)',
                            padding: '0.15rem 0.5rem',
                            borderRadius: 'var(--radius-sm)',
                          }}>
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Owner Footer */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid var(--color-border-subtle)', paddingTop: '0.75rem', fontSize: '0.8rem', color: 'var(--color-text-low)' }}>
                      <span>By {project.owner?.displayName || project.owner?.username || 'Builder'}</span>
                      <span>👁 {project.viewsCount || 0}</span>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
