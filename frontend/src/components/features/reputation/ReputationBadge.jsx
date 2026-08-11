import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import reputationService from '@/services/reputationService';

const BADGE_GLOWS = {
  '⬡': 'var(--color-fuchsia)',
  '◈': 'var(--color-warning)',
  '◆': 'var(--color-cyan)',
  '◇': 'var(--color-info)',
  '○': 'var(--color-text-mid)',
  '·': 'var(--color-text-low)',
};

export default function ReputationBadge({ username, size = 'md' }) {
  const [rep, setRep] = useState(null);

  useEffect(() => {
    if (!username) return;
    reputationService.getReputation(username)
      .then(res => setRep(res.data))
      .catch(() => {});
  }, [username]);

  if (!rep) return null;

  const glow = BADGE_GLOWS[rep.badge] || 'var(--color-cyan)';
  const isLarge = size === 'lg';

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      title={`${rep.rank} — ${rep.reputationScore} XP`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.4rem',
        padding: isLarge ? '0.4rem 0.85rem' : '0.2rem 0.55rem',
        borderRadius: 'var(--radius-full)',
        background: `color-mix(in srgb, ${glow} 12%, transparent)`,
        border: `1px solid color-mix(in srgb, ${glow} 55%, transparent)`,
        boxShadow: `0 0 14px color-mix(in srgb, ${glow} 45%, transparent)`,
        cursor: 'default',
        userSelect: 'none',
      }}
    >
      <span style={{ fontSize: isLarge ? '1.1rem' : '0.85rem' }}>{rep.badge}</span>
      <div>
        <div style={{ fontSize: isLarge ? '0.82rem' : '0.72rem', fontWeight: 700, color: 'var(--color-text-hi)', lineHeight: 1.2 }}>
          {rep.rank}
        </div>
        {isLarge && (
          <div style={{ fontSize: '0.7rem', color: 'var(--color-text-low)' }}>
            {rep.reputationScore} XP
          </div>
        )}
      </div>
    </motion.div>
  );
}
