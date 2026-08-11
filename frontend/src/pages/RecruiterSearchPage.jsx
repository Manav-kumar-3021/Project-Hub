import { useState } from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import recruiterService from '@/services/recruiterService';
import Button from '@/components/common/Button';
import SkeletonLoader from '@/components/common/SkeletonLoader';
import ReputationBadge from '@/components/features/reputation/ReputationBadge';

const SKILL_SUGGESTIONS = ['React', 'Node.js', 'Python', 'FastAPI', 'TypeScript', 'Rust', 'Go', 'DevOps', 'ML'];

export default function RecruiterSearchPage() {
  const [skillInput, setSkillInput] = useState('');
  const [results, setResults] = useState(null);
  const [pagination, setPagination] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [page, setPage] = useState(1);

  const handleSearch = async (override = null, nextPage = 1) => {
    const query = override ?? skillInput;
    setIsLoading(true);
    setPage(nextPage);
    try {
      const res = await recruiterService.searchDevelopers({ skills: query, page: nextPage });
      setResults(res.data.users || []);
      setPagination(res.data.pagination);
    } catch {
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSuggestion = (s) => {
    setSkillInput(s);
    handleSearch(s);
  };

  return (
    <div style={{ maxWidth: '900px', margin: '2rem auto', padding: '0 1.5rem' }}>
      {/* Hero */}
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: '2.5rem' }}>
        <h1 style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--color-text-hi)', marginBottom: '0.5rem' }}>
          Recruiter Intelligence
        </h1>
        <p style={{ color: 'var(--color-text-mid)', fontSize: '1rem' }}>
          Discover top developers by skills, reputation, and project portfolio.
        </p>
      </motion.div>

      {/* Search bar */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
        <input
          value={skillInput}
          onChange={(e) => setSkillInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          placeholder="e.g. React, Python, DevOps (comma-separated)"
          style={{
            flex: 1,
            minWidth: '260px',
            padding: '0.75rem 1rem',
            borderRadius: 'var(--radius-md)',
            background: 'var(--color-ink-900)',
            border: '1px solid var(--color-border-default)',
            color: 'var(--color-text-hi)',
            fontSize: '0.9rem',
            outline: 'none',
          }}
        />
        <Button variant="primary" size="md" onClick={() => handleSearch()} isLoading={isLoading}>
          Search
        </Button>
      </div>

      {/* Suggestions */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '2rem' }}>
        {SKILL_SUGGESTIONS.map(s => (
          <button
            key={s}
            onClick={() => handleSuggestion(s)}
            style={{
              padding: '0.3rem 0.75rem',
              borderRadius: 'var(--radius-full)',
              background: 'var(--color-ink-900)',
              border: '1px solid var(--color-border-default)',
              color: 'var(--color-text-mid)',
              fontSize: '0.8rem',
              cursor: 'pointer',
              transition: 'all 0.15s',
            }}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Results */}
      {isLoading && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {[...Array(5)].map((_, i) => <SkeletonLoader key={i} height="80px" borderRadius="var(--radius-lg)" count={1} />)}
        </div>
      )}

      {!isLoading && results && (
        <>
          <p style={{ fontSize: '0.82rem', color: 'var(--color-text-low)', marginBottom: '1rem' }}>
            {pagination?.total ?? 0} developer{pagination?.total !== 1 ? 's' : ''} found
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {results.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem 0', color: 'var(--color-text-low)', fontSize: '0.9rem' }}>
                No developers matched your search.
              </div>
            ) : results.map((dev, idx) => (
              <motion.div
                key={dev.username}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                style={{
                  background: 'var(--color-ink-900)',
                  border: '1px solid var(--color-border-default)',
                  borderRadius: 'var(--radius-lg)',
                  padding: '1.1rem 1.4rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1.2rem',
                  flexWrap: 'wrap',
                }}
              >
                {/* Avatar */}
                <div style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '50%',
                  background: `hsl(${(dev.username.charCodeAt(0) * 37) % 360}, 60%, 45%)`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.3rem',
                  fontWeight: 700,
                  color: 'white',
                  flexShrink: 0,
                }}>
                  {dev.displayName?.[0]?.toUpperCase() || '?'}
                </div>

                {/* Info */}
                <div style={{ flex: 1, minWidth: '180px' }}>
                  <Link to={`/u/${dev.username}`} style={{ textDecoration: 'none' }}>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--color-text-hi)' }}>
                      {dev.displayName}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--color-text-low)' }}>@{dev.username}</div>
                  </Link>
                  {dev.headline && (
                    <div style={{ fontSize: '0.82rem', color: 'var(--color-text-mid)', marginTop: '0.2rem' }}>
                      {dev.headline}
                    </div>
                  )}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginTop: '0.5rem' }}>
                    {(dev.skills || []).slice(0, 5).map(skill => (
                      <span key={skill} style={{
                        padding: '0.15rem 0.5rem',
                        borderRadius: 'var(--radius-full)',
                        background: 'var(--color-ink-800)',
                        border: '1px solid var(--color-border-subtle)',
                        fontSize: '0.7rem',
                        color: 'var(--color-text-mid)',
                      }}>
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Reputation Badge */}
                <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.4rem' }}>
                  <ReputationBadge username={dev.username} size="sm" />
                  <div style={{ fontSize: '0.72rem', color: 'var(--color-text-low)' }}>
                    {dev.projectsCount} project{dev.projectsCount !== 1 ? 's' : ''}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Pagination */}
          {pagination && pagination.pages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', marginTop: '2rem' }}>
              <Button variant="ghost" size="sm" disabled={page <= 1} onClick={() => handleSearch(skillInput, page - 1)}>
                ← Prev
              </Button>
              <span style={{ color: 'var(--color-text-low)', fontSize: '0.85rem', alignSelf: 'center' }}>
                Page {page} of {pagination.pages}
              </span>
              <Button variant="ghost" size="sm" disabled={page >= pagination.pages} onClick={() => handleSearch(skillInput, page + 1)}>
                Next →
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
