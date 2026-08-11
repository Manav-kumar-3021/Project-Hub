import { useState } from 'react';
import { motion } from 'motion/react';
import socialService from '@/services/socialService';
import useAuthStore from '@/stores/authStore';
import { useToast } from '@/components/common/Toast';

export default function FollowButton({ slug, initialFollowing = false }) {
  const [isFollowing, setIsFollowing] = useState(initialFollowing);
  const [isLoading, setIsLoading] = useState(false);
  const { isAuthenticated } = useAuthStore();
  const { addToast } = useToast();

  const handleToggle = async () => {
    if (!isAuthenticated) {
      addToast('Please log in to follow projects.', 'warning');
      return;
    }
    setIsLoading(true);
    try {
      const res = await socialService.toggleFollow(slug);
      setIsFollowing(res.data.isFollowing);
      addToast(res.data.isFollowing ? 'Now following this project!' : 'Unfollowed project.', 'success');
    } catch (err) {
      addToast('Failed to update follow status.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.button
      whileHover={{ scale: 1.03, boxShadow: isFollowing ? 'var(--shadow-glow-accent)' : 'none' }}
      whileTap={{ scale: 0.97 }}
      onClick={handleToggle}
      disabled={isLoading}
      className="focus-ring"
      style={{
        padding: '0.5rem 1rem',
        borderRadius: 'var(--radius-md)',
        border: isFollowing ? '1px solid var(--color-cyan)' : '1px solid var(--color-border-default)',
        background: isFollowing ? 'color-mix(in srgb, var(--color-cyan) 15%, transparent)' : 'var(--color-ink-800)',
        color: isFollowing ? 'var(--color-cyan)' : 'var(--color-text-mid)',
        cursor: isLoading ? 'not-allowed' : 'pointer',
        fontWeight: 600,
        fontSize: '0.85rem',
        transition: 'border-color 0.2s ease, background 0.2s ease, color 0.2s ease',
        opacity: isLoading ? 0.7 : 1,
      }}
    >
      {isFollowing ? '✓ Following' : '+ Follow'}
    </motion.button>
  );
}
