import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import socialService from '@/services/socialService';
import useAuthStore from '@/stores/authStore';
import Button from '@/components/common/Button';
import { useToast } from '@/components/common/Toast';

export default function CommentThread({ slug }) {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { isAuthenticated, user } = useAuthStore();
  const { addToast } = useToast();

  useEffect(() => {
    loadComments();
  }, [slug]);

  const loadComments = async () => {
    setIsLoading(true);
    try {
      const res = await socialService.getComments(slug);
      setComments(res.data.comments);
    } catch (err) {
      // fail silently
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    if (!isAuthenticated) {
      addToast('Please log in to comment.', 'warning');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await socialService.addComment(slug, newComment);
      setComments([res.data.comment, ...comments]);
      setNewComment('');
      addToast('Comment posted!', 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to post comment.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <h3 style={{ fontSize: '1.15rem', fontWeight: 600, marginBottom: '1rem', color: 'var(--color-text-hi)' }}>
        Discussion ({comments.length})
      </h3>

      {/* Comment Input */}
      {isAuthenticated && (
        <form onSubmit={handleSubmit} style={{
          display: 'flex',
          gap: '0.75rem',
          marginBottom: '1.5rem',
        }}>
          <div style={{
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            background: 'var(--color-cyan)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontWeight: 700,
            fontSize: '0.8rem',
            flexShrink: 0,
          }}>
            {user?.displayName?.[0] || 'U'}
          </div>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Share your thoughts on this project..."
              rows={2}
              style={{
                width: '100%',
                padding: '0.75rem',
                borderRadius: 'var(--radius-md)',
                background: 'var(--color-ink-900)',
                border: '1px solid var(--color-border-default)',
                color: 'var(--color-text-hi)',
                fontSize: '0.9rem',
                resize: 'vertical',
                outline: 'none',
                fontFamily: 'var(--font-body)',
              }}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button type="submit" variant="primary" size="sm" isLoading={isSubmitting} disabled={!newComment.trim()}>
                Post Comment
              </Button>
            </div>
          </div>
        </form>
      )}

      {/* Comment List */}
      {isLoading ? (
        <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-text-low)' }}>
          Loading comments...
        </div>
      ) : comments.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '2rem',
          background: 'var(--color-ink-900)',
          borderRadius: 'var(--radius-lg)',
          color: 'var(--color-text-low)',
          fontSize: '0.9rem',
        }}>
          No comments yet. Be the first to share your thoughts!
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <AnimatePresence mode="popLayout">
            {comments.map((comment) => (
              <motion.div
                key={comment.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                style={{
                  display: 'flex',
                  gap: '0.75rem',
                  padding: '1rem',
                  background: 'var(--color-ink-900)',
                  border: '1px solid var(--color-border-default)',
                  borderRadius: 'var(--radius-lg)',
                }}
              >
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  background: 'var(--color-ink-700)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--color-text-mid)',
                  fontWeight: 700,
                  fontSize: '0.8rem',
                  flexShrink: 0,
                }}>
                  {comment.author?.displayName?.[0] || comment.author?.username?.[0] || '?'}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
                    <span style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--color-text-hi)' }}>
                      {comment.author?.displayName || comment.author?.username}
                    </span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--color-text-low)' }}>
                      {new Date(comment.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p style={{ color: 'var(--color-text-mid)', fontSize: '0.9rem', lineHeight: 1.5, margin: 0 }}>
                    {comment.content}
                  </p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
