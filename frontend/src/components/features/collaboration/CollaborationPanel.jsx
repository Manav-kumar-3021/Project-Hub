import { useState } from 'react';
import { motion } from 'motion/react';
import userService from '@/services/userService';
import useAuthStore from '@/stores/authStore';
import Button from '@/components/common/Button';
import { useToast } from '@/components/common/Toast';

export default function CollaborationPanel({ slug, isOwner }) {
  const [inviteUsername, setInviteUsername] = useState('');
  const [isInviting, setIsInviting] = useState(false);
  const { isAuthenticated } = useAuthStore();
  const { addToast } = useToast();

  if (!isOwner) return null;

  const handleInvite = async (e) => {
    e.preventDefault();
    if (!inviteUsername.trim()) return;
    if (!isAuthenticated) {
      addToast('You must be logged in.', 'warning');
      return;
    }

    setIsInviting(true);
    try {
      await userService.inviteCollaborator(slug, inviteUsername.trim());
      setInviteUsername('');
      addToast(`Invitation sent to @${inviteUsername.trim()}!`, 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to send invitation.', 'error');
    } finally {
      setIsInviting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      style={{
        background: 'var(--color-ink-900)',
        border: '1px solid var(--color-border-default)',
        borderRadius: 'var(--radius-lg)',
        padding: '1.5rem',
        marginTop: '2rem',
      }}
    >
      <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--color-text-hi)', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <span>🤝</span> Collaboration Workspace
      </h3>

      {/* Invite by username */}
      <div style={{ marginBottom: '1.5rem' }}>
        <label style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--color-text-mid)', display: 'block', marginBottom: '0.5rem' }}>
          Invite a Collaborator
        </label>
        <form onSubmit={handleInvite} style={{ display: 'flex', gap: '0.5rem' }}>
          <input
            type="text"
            placeholder="@username"
            value={inviteUsername}
            onChange={(e) => setInviteUsername(e.target.value)}
            style={{
              flex: 1,
              padding: '0.6rem 0.85rem',
              borderRadius: 'var(--radius-md)',
              background: 'var(--color-ink-800)',
              border: '1px solid var(--color-border-default)',
              color: 'var(--color-text-hi)',
              fontSize: '0.875rem',
              outline: 'none',
            }}
          />
          <Button type="submit" variant="secondary" size="sm" isLoading={isInviting}>
            Send Invite
          </Button>
        </form>
      </div>

      {/* Pending section placeholder */}
      <div style={{
        padding: '1rem',
        background: 'var(--color-ink-800)',
        borderRadius: 'var(--radius-md)',
        color: 'var(--color-text-low)',
        fontSize: '0.85rem',
        textAlign: 'center',
        border: '1px dashed var(--color-border-default)',
      }}>
        No pending collaboration requests.
      </div>
    </motion.div>
  );
}
