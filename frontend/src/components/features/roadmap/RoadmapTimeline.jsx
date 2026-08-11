import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import roadmapService from '@/services/roadmapService';
import useAuthStore from '@/stores/authStore';
import Button from '@/components/common/Button';
import { useToast } from '@/components/common/Toast';

const STATUS_COLORS = {
  Todo: '#22D3EE',
  InProgress: '#F5A524',
  Completed: '#22D3EE',
};

export default function RoadmapTimeline({ slug, isTeamMember }) {
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const { isAuthenticated } = useAuthStore();
  const { addToast } = useToast();

  // Form states
  const [title, setTitle] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [status, setStatus] = useState('Todo');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Edit item state
  const [editingId, setEditingId] = useState(null);

  const loadRoadmap = async () => {
    setIsLoading(true);
    try {
      const res = await roadmapService.getRoadmap(slug);
      setItems(res.data.roadmap || []);
    } catch {
      // fail silently
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadRoadmap();
  }, [slug]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !startDate || !endDate) return;

    setIsSubmitting(true);
    try {
      const res = await roadmapService.createRoadmapItem(slug, {
        title: title.trim(),
        startDate,
        endDate,
        status,
      });
      setItems(prev => [...prev, res.data.item].sort((a, b) => new Date(a.startDate) - new Date(b.startDate)));
      setTitle('');
      setStartDate('');
      setEndDate('');
      setStatus('Todo');
      setShowAddForm(false);
      addToast('Roadmap item created!', 'success');
    } catch (err) {
      addToast('Failed to add roadmap item.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStatusChange = async (itemId, newStatus) => {
    try {
      const res = await roadmapService.updateRoadmapItem(slug, itemId, { status: newStatus });
      setItems(prev => prev.map(item => item.id === itemId ? res.data.item : item));
      addToast('Status updated!', 'success');
      setEditingId(null);
    } catch {
      addToast('Failed to update status.', 'error');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      style={{
        background: 'var(--color-ink-900)',
        border: '1px solid var(--color-border-default)',
        borderRadius: 'var(--radius-lg)',
        padding: '1.5rem',
        marginTop: '2rem',
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontSize: '1.3rem' }}>🗺️</span>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--color-text-hi)', margin: 0 }}>
            Project Roadmap
          </h3>
        </div>

        {isTeamMember && (
          <Button variant="secondary" size="sm" onClick={() => setShowAddForm(!showAddForm)}>
            {showAddForm ? 'Cancel' : '+ Add Task'}
          </Button>
        )}
      </div>

      {/* Add Item Form */}
      <AnimatePresence>
        {showAddForm && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            onSubmit={handleSubmit}
            style={{
              background: 'var(--color-ink-800)',
              border: '1px solid var(--color-border-subtle)',
              borderRadius: 'var(--radius-md)',
              padding: '1rem',
              marginBottom: '1.5rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.75rem',
              overflow: 'hidden',
            }}
          >
            <input
              type="text"
              placeholder="Task Title (e.g. Set up WebSocket connection)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              style={{
                padding: '0.55rem 0.75rem',
                borderRadius: 'var(--radius-md)',
                background: 'var(--color-ink-900)',
                border: '1px solid var(--color-border-default)',
                color: 'var(--color-text-hi)',
                fontSize: '0.85rem',
                outline: 'none',
              }}
            />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '0.75rem' }}>
              <div>
                <label style={{ fontSize: '0.75rem', color: 'var(--color-text-mid)', display: 'block', marginBottom: '0.25rem' }}>Start Date</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    padding: '0.5rem',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--color-ink-900)',
                    border: '1px solid var(--color-border-default)',
                    color: 'var(--color-text-hi)',
                    fontSize: '0.85rem',
                  }}
                />
              </div>
              <div>
                <label style={{ fontSize: '0.75rem', color: 'var(--color-text-mid)', display: 'block', marginBottom: '0.25rem' }}>End Date</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    padding: '0.5rem',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--color-ink-900)',
                    border: '1px solid var(--color-border-default)',
                    color: 'var(--color-text-hi)',
                    fontSize: '0.85rem',
                  }}
                />
              </div>
              <div>
                <label style={{ fontSize: '0.75rem', color: 'var(--color-text-mid)', display: 'block', marginBottom: '0.25rem' }}>Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.5rem',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--color-ink-900)',
                    border: '1px solid var(--color-border-default)',
                    color: 'var(--color-text-hi)',
                    fontSize: '0.85rem',
                    outline: 'none',
                  }}
                >
                  <option value="Todo">Todo</option>
                  <option value="InProgress">In Progress</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button type="submit" variant="primary" size="sm" isLoading={isSubmitting}>
                Save Task
              </Button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Gantt / Task Timeline List */}
      {isLoading ? (
        <div style={{ color: 'var(--color-text-low)', fontSize: '0.85rem' }}>Loading roadmap...</div>
      ) : items.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--color-text-low)', fontSize: '0.85rem' }}>
          No tasks added to the roadmap yet.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {items.map((item) => {
            const start = new Date(item.startDate);
            const end = new Date(item.endDate);
            const durationDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
            const barColor = STATUS_COLORS[item.status] || '#22D3EE';

            return (
              <div
                key={item.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem',
                  flexWrap: 'wrap',
                  padding: '0.75rem',
                  background: 'var(--color-ink-800)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--color-border-subtle)',
                }}
              >
                {/* Task Details */}
                <div style={{ flex: 1, minWidth: '200px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem' }}>
                    <h4 style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--color-text-hi)', margin: 0 }}>
                      {item.title}
                    </h4>
                  </div>
                  <span style={{ fontSize: '0.72rem', color: 'var(--color-text-low)' }}>
                    {start.toLocaleDateString()} – {end.toLocaleDateString()} ({durationDays} {durationDays === 1 ? 'day' : 'days'})
                  </span>
                </div>

                {/* Status selector / display */}
                {isTeamMember ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <select
                      value={item.status}
                      onChange={(e) => handleStatusChange(item.id, e.target.value)}
                      style={{
                        padding: '0.3rem 0.5rem',
                        borderRadius: 'var(--radius-md)',
                        background: 'var(--color-ink-900)',
                        border: `1px solid ${barColor}`,
                        color: barColor,
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        outline: 'none',
                        cursor: 'pointer',
                      }}
                    >
                      <option value="Todo">Todo</option>
                      <option value="InProgress">In Progress</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>
                ) : (
                  <span style={{
                    padding: '0.25rem 0.6rem',
                    borderRadius: 'var(--radius-full)',
                    background: `${barColor}15`,
                    color: barColor,
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    border: `1px solid ${barColor}40`,
                  }}>
                    {item.status === 'InProgress' ? 'In Progress' : item.status}
                  </span>
                )}

                {/* Horizontal Gantt Bar Representation */}
                <div style={{ width: '100px', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', position: 'relative', overflow: 'hidden' }}>
                  <div style={{
                    width: item.status === 'Completed' ? '100%' : item.status === 'InProgress' ? '50%' : '15%',
                    height: '100%',
                    background: barColor,
                    borderRadius: '3px',
                  }} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}
