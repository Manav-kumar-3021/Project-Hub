import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import useProjectStore from '@/stores/projectStore';
import useAuthStore from '@/stores/authStore';
import ProjectGrowthTree3D from '@/components/three/ProjectGrowthTree3D';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import SkeletonLoader from '@/components/common/SkeletonLoader';
import { useToast } from '@/components/common/Toast';
import FollowButton from '@/components/features/social/FollowButton';
import BookmarkButton from '@/components/features/social/BookmarkButton';
import CommentThread from '@/components/features/social/CommentThread';
import CollaborationPanel from '@/components/features/collaboration/CollaborationPanel';
import JoinButton from '@/components/features/collaboration/JoinButton';
import AISummaryPanel from '@/components/features/ai/AISummaryPanel';
import AIMentorChat from '@/components/features/ai/AIMentorChat';
import AnalyticsDashboard from '@/components/features/ai/AnalyticsDashboard';
import GitHubStatsWidget from '@/components/features/github/GitHubStatsWidget';
import RoadmapTimeline from '@/components/features/roadmap/RoadmapTimeline';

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

export default function ProjectDetailPage() {
  const { slug } = useParams();
  const { currentProject, currentUpdates, isLoading, fetchProjectBySlug, addNewMilestone, addProjectUpdatePost } = useProjectStore();
  const { user } = useAuthStore();
  const { addToast } = useToast();

  const [milestoneTitle, setMilestoneTitle] = useState('');
  const [updateTitle, setUpdateTitle] = useState('');
  const [updateContent, setUpdateContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (slug) {
      fetchProjectBySlug(slug);
    }
  }, [slug, fetchProjectBySlug]);

  if (isLoading || !currentProject) {
    return (
      <div style={{ maxWidth: '1000px', margin: '2rem auto', padding: '0 1rem' }}>
        <SkeletonLoader height="300px" borderRadius="var(--radius-lg)" count={1} />
      </div>
    );
  }

  const isOwner = user && currentProject.owner && (user.id === currentProject.owner.id || user.id === currentProject.owner);
  const stateColor = STATE_COLORS[currentProject.state] || 'var(--color-cyan)';

  const handleAddMilestone = async (e) => {
    e.preventDefault();
    if (!milestoneTitle.trim()) return;
    setIsSubmitting(true);
    try {
      await addNewMilestone(slug, { title: milestoneTitle });
      setMilestoneTitle('');
      addToast('Milestone added!', 'success');
    } catch (err) {
      addToast(err.message || 'Failed to add milestone', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePostUpdate = async (e) => {
    e.preventDefault();
    if (!updateTitle.trim() || !updateContent.trim()) return;
    setIsSubmitting(true);
    try {
      await addProjectUpdatePost(slug, { title: updateTitle, content: updateContent });
      setUpdateTitle('');
      setUpdateContent('');
      addToast('Timeline update posted!', 'success');
    } catch (err) {
      addToast(err.message || 'Failed to post update', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: '1100px', margin: '2rem auto', padding: '0 1.5rem' }}>
      {/* Top Banner */}
      <div style={{
        background: 'var(--color-ink-900)',
        border: '1px solid var(--color-border-default)',
        borderRadius: 'var(--radius-lg)',
        padding: '2rem',
        marginBottom: '2rem',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span style={{
              padding: '0.35rem 0.85rem',
              borderRadius: 'var(--radius-full)',
              background: `${stateColor}20`,
              color: stateColor,
              border: `1px solid ${stateColor}`,
              fontSize: '0.85rem',
              fontWeight: 600,
            }}>
              ● {currentProject.state}
            </span>
            <span style={{ color: 'var(--color-text-low)', fontSize: '0.9rem' }}>
              {currentProject.category}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <FollowButton slug={slug} initialFollowing={currentProject.isFollowing} />
            <BookmarkButton slug={slug} initialBookmarked={currentProject.isBookmarked} />
            <JoinButton
              slug={slug}
              isOwner={isOwner}
              isCollaborator={currentProject.collaborators?.some(c => c === user?.id || c?.id === user?.id)}
            />
            {currentProject.githubUrl && (
              <a href={currentProject.githubUrl} target="_blank" rel="noreferrer">
                <Button variant="secondary" size="sm">GitHub ↗</Button>
              </a>
            )}
            {currentProject.demoUrl && (
              <a href={currentProject.demoUrl} target="_blank" rel="noreferrer">
                <Button variant="primary" size="sm">Live Demo ↗</Button>
              </a>
            )}
          </div>
        </div>

        <h1 style={{ fontSize: '2.5rem', fontWeight: 700, marginBottom: '1rem', color: 'var(--color-text-hi)' }}>
          {currentProject.title}
        </h1>

        <p style={{ fontSize: '1.1rem', color: 'var(--color-text-mid)', lineHeight: 1.6, marginBottom: '1.5rem' }}>
          {currentProject.summary}
        </p>

        {/* Owner Info */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', borderTop: '1px solid var(--color-border-subtle)', paddingTop: '1rem' }}>
          <div style={{
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            background: 'var(--color-cyan)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontWeight: 700,
          }}>
            {currentProject.owner?.displayName?.[0] || 'B'}
          </div>
          <div>
            <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>
              {currentProject.owner?.displayName || currentProject.owner?.username || 'Builder'}
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--color-text-low)' }}>
              Project Architect
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem' }}>
        {/* Left Column: 3D Milestone Growth Tree */}
        <div>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem', color: 'var(--color-text-hi)' }}>
            3D Milestone Evolution Tree
          </h2>
          <ProjectGrowthTree3D milestones={currentProject.milestones || []} />

          {/* Add Milestone Form for Owner */}
          {isOwner && (
            <form onSubmit={handleAddMilestone} style={{ marginTop: '1.5rem', display: 'flex', gap: '0.5rem' }}>
              <input
                type="text"
                placeholder="Add milestone title..."
                value={milestoneTitle}
                onChange={(e) => setMilestoneTitle(e.target.value)}
                style={{
                  flex: 1,
                  padding: '0.6rem 0.85rem',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--color-ink-900)',
                  border: '1px solid var(--color-border-default)',
                  color: 'var(--color-text-hi)',
                  fontSize: '0.875rem',
                }}
              />
              <Button type="submit" variant="secondary" size="sm" isLoading={isSubmitting}>
                + Add
              </Button>
            </form>
          )}
        </div>

        {/* Right Column: Timeline Updates */}
        <div>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem', color: 'var(--color-text-hi)' }}>
            Timeline Updates & Activity
          </h2>

          {/* Post Update Form for Owner */}
          {isOwner && (
            <form onSubmit={handlePostUpdate} style={{
              background: 'var(--color-ink-900)',
              border: '1px solid var(--color-border-default)',
              borderRadius: 'var(--radius-lg)',
              padding: '1rem',
              marginBottom: '1.5rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.75rem',
            }}>
              <input
                type="text"
                placeholder="Update Title (e.g. Implemented FastAPI router)"
                value={updateTitle}
                onChange={(e) => setUpdateTitle(e.target.value)}
                style={{
                  padding: '0.6rem 0.85rem',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--color-ink-800)',
                  border: '1px solid var(--color-border-subtle)',
                  color: 'var(--color-text-hi)',
                  fontSize: '0.875rem',
                }}
              />
              <textarea
                placeholder="Share technical details or progress..."
                value={updateContent}
                onChange={(e) => setUpdateContent(e.target.value)}
                rows={3}
                style={{
                  padding: '0.6rem 0.85rem',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--color-ink-800)',
                  border: '1px solid var(--color-border-subtle)',
                  color: 'var(--color-text-hi)',
                  fontSize: '0.875rem',
                  resize: 'vertical',
                }}
              />
              <Button type="submit" variant="primary" size="sm" isLoading={isSubmitting}>
                Post Update
              </Button>
            </form>
          )}

          {/* Updates Feed */}
          {currentUpdates.length === 0 ? (
            <div style={{
              padding: '2rem',
              textAlign: 'center',
              background: 'var(--color-ink-900)',
              borderRadius: 'var(--radius-lg)',
              color: 'var(--color-text-low)',
              fontSize: '0.9rem',
            }}>
              No timeline updates posted yet.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {currentUpdates.map((upd) => (
                <div key={upd.id} style={{
                  background: 'var(--color-ink-900)',
                  border: '1px solid var(--color-border-default)',
                  borderRadius: 'var(--radius-lg)',
                  padding: '1.25rem',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <h4 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--color-text-hi)' }}>
                      {upd.title}
                    </h4>
                    <span style={{ fontSize: '0.75rem', color: 'var(--color-text-low)' }}>
                      {new Date(upd.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p style={{ color: 'var(--color-text-mid)', fontSize: '0.9rem', lineHeight: 1.5 }}>
                    {upd.content}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Collaboration Workspace (owner only) */}
      {isOwner && (
        <div style={{ marginTop: '2rem' }}>
          <CollaborationPanel slug={slug} isOwner={isOwner} />
        </div>
      )}

      {/* AI Intelligence Panel */}
      <AISummaryPanel slug={slug} projectTitle={currentProject.title} />

      {/* Analytics Dashboard */}
      <AnalyticsDashboard slug={slug} isOwner={isOwner} />

      {/* GitHub Repository Stats */}
      <GitHubStatsWidget slug={slug} githubUrl={currentProject.githubUrl} />

      {/* Project Roadmap Timeline */}
      <RoadmapTimeline
        slug={slug}
        isTeamMember={isOwner || currentProject.collaborators?.some(c => c === user?.id || c?.id === user?.id)}
      />

      {/* Discussion Section */}
      <div style={{
        marginTop: '3rem',
        borderTop: '1px solid var(--color-border-default)',
        paddingTop: '2rem',
      }}>
        <CommentThread slug={slug} />
      </div>

      {/* AI Mentor Chat — floating widget */}
      <AIMentorChat slug={slug} />
    </div>
  );
}

