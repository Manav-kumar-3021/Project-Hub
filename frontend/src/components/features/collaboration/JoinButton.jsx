import { useState } from 'react';
import { motion } from 'motion/react';
import userService from '@/services/userService';
import useAuthStore from '@/stores/authStore';
import { useToast } from '@/components/common/Toast';

export default function JoinButton({ slug, isOwner, isCollaborator }) {
  const [requested, setRequested] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { isAuthenticated } = useAuthStore();
  const { addToast } = useToast();

  if (isOwner || isCollaborator) return null;

  const handleRequest = async () => {
    if (!isAuthenticated) {
      addToast('Please log in to request joining a project.', 'warning');
      return;
    }
    setIsLoading(true);
    try {
      await userService.requestToJoin(slug);
      setRequested(true);
      addToast('Collaboration request sent!', 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to send request.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.button
      whileHover={!requested ? { scale: 1.03, boxShadow: 'var(--shadow-glow-primary)' } : {}}
      whileTap={!requested ? { scale: 0.97 } : {}}
      onClick={!requested ? handleRequest : undefined}
      disabled={isLoading || requested}
      className="focus-ring"
      style={{
        padding: '0.5rem 1rem',
        borderRadius: 'var(--radius-md)',
        border: requested ? '1px solid var(--color-cyan)' : '1px solid var(--color-border-default)',
        background: requested ? 'color-mix(in srgb, var(--color-cyan) 15%, transparent)' : 'var(--color-ink-800)',
        color: requested ? 'var(--color-cyan)' : 'var(--color-text-mid)',
        cursor: requested || isLoading ? 'not-allowed' : 'pointer',
        fontWeight: 600,
        fontSize: '0.85rem',
        transition: 'border-color 0.2s ease, background 0.2s ease, color 0.2s ease',
        opacity: isLoading ? 0.7 : 1,
      }}
    >
      {isLoading ? 'Sending…' : requested ? 'Request Sent ✓' : '🤝 Request to Join'}
    </motion.button>
  );
}
