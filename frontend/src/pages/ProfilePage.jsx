import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import userService from '@/services/userService';
import SkeletonLoader from '@/components/common/SkeletonLoader';
import ReputationBadge from '@/components/features/reputation/ReputationBadge';

const STATE_COLORS = {
  Idea: '#22D3EE', Planning: '#22D3EE', Research: '#22D3EE', Design: '#F5A524',
  Building: '#22D3EE', Testing: '#F5A524', Review: '#8B93A7', Deployment: '#F5A524',
  Iteration: '#22D3EE', Completed: '#F5A524', Blocked: '#F43F5E',
};

// Generate a consistent hue from a string (for avatar/banner colors)
const hashColor = (str) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = Math.abs(hash) % 360;
  return `hsl(${hue}, 60%, 40%)`;
};

export default function ProfilePage() {
  const { username } = useParams();
  const [profile, setProfile] = useState(null);
  const [profileProjects, setProfileProjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      setNotFound(false);
      try {
        const res = await userService.getUserProfile(username);
        setProfile(res.data.user);
        setProfileProjects(res.data.projects || []);
      } catch (err) {
        if (err.response?.status === 404) {
          setNotFound(true);
        }
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, [username]);

  if (isLoading) {
    return (
      <div style={{ maxWidth: '900px', margin: '2rem auto', padding: '0 1.5rem' }}>
        <SkeletonLoader height="200px" borderRadius="var(--radius-lg)" count={1} />
        <div style={{ marginTop: '1rem' }}>
          <SkeletonLoader height="80px" borderRadius="var(--radius-lg)" count={3} />
        </div>
      </div>
    );
  }

  if (notFound) {
    return (
      <div style={{ textAlign: 'center', padding: '6rem 2rem' }}>
        <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>👤</div>
        <h2 style={{ color: 'var(--color-text-hi)' }}>User not found</h2>
        <p style={{ color: 'var(--color-text-mid)' }}>
          The profile <strong>@{username}</strong> does not exist.
        </p>
        <Link to="/explore" style={{ color: 'var(--color-cyan)', textDecoration: 'none', marginTop: '1rem', display: 'inline-block' }}>
          ← Back to Explore
        </Link>
      </div>
    );
  }

  const baseColor = hashColor(profile?.username || 'user');

  return (
    <div style={{ maxWidth: '960px', margin: '0 auto', padding: '0 0 4rem 0' }}>
      {/* Banner */}
      <div style={{
        height: '180px',
        background: `linear-gradient(135deg, ${baseColor}55 0%, var(--color-ink-800) 100%)`,
        borderBottom: '1px solid var(--color-border-default)',
        position: 'relative',
      }} />

      {/* Avatar + Identity */}
      <div style={{ padding: '0 2rem' }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          style={{ display: 'flex', alignItems: 'flex-end', gap: '1.5rem', marginTop: '-48px', marginBottom: '1.5rem', flexWrap: 'wrap' }}
        >
          <div style={{
            width: '96px',
            height: '96px',
            borderRadius: '50%',
            background: baseColor,
            border: '3px solid var(--color-ink-950)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontWeight: 800,
            fontSize: '2.2rem',
            flexShrink: 0,
          }}>
            {(profile?.displayName || profile?.username || 'U')[0].toUpperCase()}
          </div>

          <div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--color-text-hi)', margin: 0 }}>
              {profile?.displayName || profile?.username}
            </h1>
            <span style={{ color: 'var(--color-text-low)', fontSize: '0.9rem' }}>@{profile?.username}</span>
            {profile?.headline && (
              <p style={{ color: 'var(--color-text-mid)', marginTop: '0.4rem', fontSize: '0.95rem', fontStyle: 'italic' }}>
                {profile.headline}
              </p>
            )}
            <div style={{ marginTop: '0.6rem' }}>
              <ReputationBadge username={profile?.username} size="lg" />
            </div>
          </div>
        </motion.div>

        {/* Bio */}
        {profile?.bio && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.15 }}
            style={{ color: 'var(--color-text-mid)', lineHeight: 1.6, marginBottom: '1.5rem', maxWidth: '600px' }}
          >
            {profile.bio}
          </motion.p>
        )}

        {/* Skills */}
        {profile?.skills?.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '2rem' }}
          >
            {profile.skills.map((skill, i) => {
              const hue = (i * 47) % 360;
              return (
                <span key={skill} style={{
                  padding: '0.3rem 0.75rem',
                  borderRadius: 'var(--radius-full)',
                  background: `hsl(${hue}, 50%, 20%)`,
                  color: `hsl(${hue}, 80%, 70%)`,
                  border: `1px solid hsl(${hue}, 50%, 30%)`,
                  fontSize: '0.8rem',
                  fontWeight: 500,
                }}>
                  {skill}
                </span>
              );
            })}
          </motion.div>
        )}

        {/* Stats row */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.25 }}
          style={{ display: 'flex', gap: '2rem', marginBottom: '2.5rem', borderBottom: '1px solid var(--color-border-default)', paddingBottom: '1.5rem' }}
        >
          {[
            { label: 'Projects', value: profileProjects.length },
            { label: 'Followers', value: profile?.followersCount || 0 },
            { label: 'Following', value: profile?.followingCount || 0 },
          ].map((stat) => (
            <div key={stat.label}>
              <span style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--color-text-hi)' }}>{stat.value}</span>
              <span style={{ fontSize: '0.85rem', color: 'var(--color-text-low)', marginLeft: '0.35rem' }}>{stat.label}</span>
            </div>
          ))}
        </motion.div>

        {/* Projects grid */}
        <h2 style={{ fontSize: '1.2rem', fontWeight: 600, color: 'var(--color-text-hi)', marginBottom: '1.25rem' }}>
          Projects
        </h2>

        {profileProjects.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '3rem',
            background: 'var(--color-ink-900)',
            borderRadius: 'var(--radius-lg)',
            color: 'var(--color-text-low)',
          }}>
            No public projects yet.
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: '1.25rem',
          }}>
            {profileProjects.map((project, i) => {
              const stateColor = STATE_COLORS[project.state] || '#22D3EE';
              return (
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + i * 0.07 }}
                  whileHover={{ y: -4, boxShadow: '0 8px 24px rgba(0,0,0,0.3)' }}
                  style={{
                    background: 'var(--color-ink-900)',
                    border: '1px solid var(--color-border-default)',
                    borderRadius: 'var(--radius-lg)',
                    padding: '1.25rem',
                    transition: 'box-shadow 0.2s',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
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
                    <span style={{ fontSize: '0.75rem', color: 'var(--color-text-low)' }}>{project.category}</span>
                  </div>
                  <Link to={`/projects/${project.slug}`} style={{ textDecoration: 'none' }}>
                    <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--color-text-hi)', marginBottom: '0.5rem' }}>
                      {project.title}
                    </h3>
                  </Link>
                  <p style={{ color: 'var(--color-text-low)', fontSize: '0.85rem', lineHeight: 1.5 }}>
                    {project.summary?.substring(0, 90)}{project.summary?.length > 90 ? '…' : ''}
                  </p>
                  {project.tags?.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem', marginTop: '0.75rem' }}>
                      {project.tags.slice(0, 3).map((tag) => (
                        <span key={tag} style={{
                          padding: '0.15rem 0.5rem',
                          borderRadius: 'var(--radius-full)',
                          background: 'var(--color-ink-800)',
                          color: 'var(--color-text-low)',
                          fontSize: '0.7rem',
                        }}>
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
