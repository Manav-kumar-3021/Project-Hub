import { useState } from 'react';
import { motion } from 'motion/react';
import socialService from '@/services/socialService';
import useAuthStore from '@/stores/authStore';
import { useToast } from '@/components/common/Toast';

export default function BookmarkButton({ slug, initialBookmarked = false }) {
  const [isBookmarked, setIsBookmarked] = useState(initialBookmarked);
  const [isLoading, setIsLoading] = useState(false);
  const { isAuthenticated } = useAuthStore();
  const { addToast } = useToast();

  const handleToggle = async () => {
    if (!isAuthenticated) {
      addToast('Please log in to bookmark projects.', 'warning');
      return;
    }
    setIsLoading(true);
    try {
      const res = await socialService.toggleBookmark(slug);
      setIsBookmarked(res.data.isBookmarked);
      addToast(res.data.isBookmarked ? 'Project bookmarked!' : 'Bookmark removed.', 'success');
    } catch (err) {
      addToast('Failed to update bookmark.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.button
      whileHover={{ scale: 1.03, boxShadow: isBookmarked ? 'var(--shadow-glow-warning)' : 'none' }}
      whileTap={{ scale: 0.97 }}
      onClick={handleToggle}
      disabled={isLoading}
      className="focus-ring"
      style={{
        padding: '0.5rem 1rem',
        borderRadius: 'var(--radius-md)',
        border: isBookmarked ? '1px solid var(--color-warning)' : '1px solid var(--color-border-default)',
        background: isBookmarked ? 'color-mix(in srgb, var(--color-warning) 15%, transparent)' : 'var(--color-ink-800)',
        color: isBookmarked ? 'var(--color-warning)' : 'var(--color-text-mid)',
        cursor: isLoading ? 'not-allowed' : 'pointer',
        fontWeight: 600,
        fontSize: '0.85rem',
        transition: 'border-color 0.2s ease, background 0.2s ease, color 0.2s ease',
        opacity: isLoading ? 0.7 : 1,
      }}
    >
      {isBookmarked ? '★ Saved' : '☆ Save'}
    </motion.button>
  );
}
