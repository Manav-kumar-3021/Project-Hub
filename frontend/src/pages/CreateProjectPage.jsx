import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import useProjectStore from '@/stores/projectStore';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import { useToast } from '@/components/common/Toast';
import aiService from '@/services/aiService';

const CATEGORIES = [
  'Web Development',
  'Mobile Apps',
  'AI / Machine Learning',
  'Developer Tools',
  'DevOps / Cloud',
  'Blockchain',
  'Open Source',
  'Games',
  'Other',
];

const STATES = [
  'Idea', 'Planning', 'Research', 'Design', 'Building', 'Testing',
  'Review', 'Deployment', 'Iteration', 'Completed', 'Blocked', 'Experimental'
];

const projectSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(100),
  summary: z.string().min(10, 'Summary must be at least 10 characters').max(300),
  description: z.string().optional(),
  category: z.string().min(1, 'Please select a category'),
  state: z.string().default('Building'),
  tagsInput: z.string().optional(),
  githubUrl: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  demoUrl: z.string().url('Must be a valid URL').optional().or(z.literal('')),
});

export default function CreateProjectPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [stackRec, setStackRec] = useState(null);
  const [isAILoading, setIsAILoading] = useState(false);
  const createNewProject = useProjectStore((state) => state.createNewProject);
  const navigate = useNavigate();
  const { addToast } = useToast();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      category: 'Web Development',
      state: 'Building',
    },
  });

  const watchedSummary = watch('summary');
  const watchedCategory = watch('category');

  const handleGetStackRec = async () => {
    if (!watchedSummary?.trim() || watchedSummary.trim().length < 10) {
      addToast('Fill in the project summary first to get recommendations.', 'warning');
      return;
    }
    setIsAILoading(true);
    try {
      const res = await aiService.recommendStack(watchedSummary, watchedCategory);
      setStackRec(res.data.recommendation);
    } catch {
      addToast('AI recommendation failed. Please try again.', 'error');
    } finally {
      setIsAILoading(false);
    }
  };

  const onSubmit = async (data) => {
    setIsLoading(true);
    try {
      const tags = data.tagsInput
        ? data.tagsInput.split(',').map((t) => t.trim()).filter(Boolean)
        : [];
      
      const payload = {
        title: data.title,
        summary: data.summary,
        description: data.description,
        category: data.category,
        state: data.state,
        tags,
        githubUrl: data.githubUrl || undefined,
        demoUrl: data.demoUrl || undefined,
      };

      const newProject = await createNewProject(payload);
      addToast('Project created successfully!', 'success');
      navigate(`/projects/${newProject.slug}`);
    } catch (err) {
      addToast(err.response?.data?.message || err.message || 'Failed to create project', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '1100px', margin: '2rem auto', padding: '0 1.5rem', display: 'grid', gridTemplateColumns: '1fr 340px', gap: '2rem', alignItems: 'start' }}>
      {/* Left: Form */}
      <div>
      <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem', color: 'var(--color-text-hi)' }}>
        Initialize a New Project Entity
      </h1>
      <p style={{ color: 'var(--color-text-mid)', marginBottom: '2rem' }}>
        Projects on ProjectHub are living entities. Fill out the details below to bring your build to life.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        <Input
          label="Project Title"
          name="title"
          placeholder="e.g. ProjectHub Platform"
          register={register('title')}
          error={errors.title?.message}
          disabled={isLoading}
        />

        <Input
          label="Short Summary"
          name="summary"
          placeholder="Elevator pitch describing what you are building..."
          register={register('summary')}
          error={errors.summary?.message}
          disabled={isLoading}
        />

        <div>
          <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '0.5rem', color: 'var(--color-text-mid)' }}>
            Category
          </label>
          <select
            {...register('category')}
            style={{
              width: '100%',
              padding: '0.75rem',
              borderRadius: 'var(--radius-md)',
              background: 'var(--color-ink-900)',
              border: '1px solid var(--color-border-default)',
              color: 'var(--color-text-hi)',
              outline: 'none',
            }}
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '0.5rem', color: 'var(--color-text-mid)' }}>
            Initial Lifecycle State
          </label>
          <select
            {...register('state')}
            style={{
              width: '100%',
              padding: '0.75rem',
              borderRadius: 'var(--radius-md)',
              background: 'var(--color-ink-900)',
              border: '1px solid var(--color-border-default)',
              color: 'var(--color-text-hi)',
              outline: 'none',
            }}
          >
            {STATES.map((st) => (
              <option key={st} value={st}>{st}</option>
            ))}
          </select>
        </div>

        <Input
          label="Tech Stack Tags (Comma separated)"
          name="tagsInput"
          placeholder="React, Node.js, FastAPI, Three.js"
          register={register('tagsInput')}
          disabled={isLoading}
        />

        <Input
          label="GitHub Repository URL (Optional)"
          name="githubUrl"
          placeholder="https://github.com/username/repository"
          register={register('githubUrl')}
          error={errors.githubUrl?.message}
          disabled={isLoading}
        />

        <Input
          label="Live Demo URL (Optional)"
          name="demoUrl"
          placeholder="https://myproject.dev"
          register={register('demoUrl')}
          error={errors.demoUrl?.message}
          disabled={isLoading}
        />

        <Button type="submit" variant="primary" size="lg" isLoading={isLoading} style={{ marginTop: '1rem' }}>
          Create Project →
        </Button>
      </form>
      </div>

      {/* Right: AI Stack Recommender Sidebar */}
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.15 }}
        style={{
          background: 'linear-gradient(135deg, rgba(34, 211, 238, 0.05) 0%, var(--color-ink-900) 100%)',
          border: '1px solid var(--color-border-default)',
          borderRadius: 'var(--radius-lg)',
          padding: '1.5rem',
          position: 'sticky',
          top: '84px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
          <span style={{ fontSize: '1.2rem' }}>✦</span>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--color-text-hi)', margin: 0 }}>
            AI Stack Architect
          </h3>
        </div>

        <p style={{ fontSize: '0.85rem', color: 'var(--color-text-mid)', lineHeight: 1.5, marginBottom: '1.25rem' }}>
          Need inspiration? Enter a project summary on the left, select a category, and get AI-recommended tech stack architectures.
        </p>

        <Button
          variant="secondary"
          size="sm"
          onClick={handleGetStackRec}
          isLoading={isAILoading}
          style={{ width: '100%', marginBottom: '1rem' }}
        >
          ✦ Recommend Tech Stack
        </Button>

        <AnimatePresence>
          {stackRec && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              style={{
                borderTop: '1px solid var(--color-border-subtle)',
                paddingTop: '1rem',
                maxHeight: '380px',
                overflowY: 'auto',
                fontSize: '0.82rem',
                color: 'var(--color-text-mid)',
                lineHeight: 1.6,
              }}
            >
              {stackRec.split('\n').map((line, i) => {
                if (line.startsWith('## ')) {
                  return <h4 key={i} style={{ color: 'var(--color-text-hi)', fontSize: '0.9rem', fontWeight: 700, margin: '0.75rem 0 0.25rem' }}>{line.slice(3)}</h4>;
                }
                if (line.startsWith('### ')) {
                  return <h5 key={i} style={{ color: 'var(--color-cyan)', fontSize: '0.82rem', fontWeight: 600, margin: '0.5rem 0 0.2rem' }}>{line.slice(4)}</h5>;
                }
                if (line.startsWith('- ') || line.startsWith('* ')) {
                  return <li key={i} style={{ marginLeft: '1rem', marginBottom: '0.15rem' }}>{line.slice(2)}</li>;
                }
                if (line.trim() === '') return <br key={i} />;
                return <p key={i} style={{ margin: '0.15rem 0' }}>{line}</p>;
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

