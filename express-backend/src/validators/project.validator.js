import { z } from 'zod';

const projectBodySchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(100, 'Title cannot exceed 100 characters'),
  summary: z.string().min(10, 'Summary must be at least 10 characters').max(300, 'Summary cannot exceed 300 characters'),
  description: z.string().optional(),
  category: z.enum([
    'Web Development',
    'Mobile Apps',
    'AI / Machine Learning',
    'Developer Tools',
    'DevOps / Cloud',
    'Blockchain',
    'Open Source',
    'Games',
    'Other',
  ]),
  state: z.enum([
    'Idea', 'Planning', 'Research', 'Design', 'Building', 'Testing',
    'Review', 'Deployment', 'Iteration', 'Completed', 'Blocked', 'Experimental', 'Archived'
  ]).optional(),
  tags: z.array(z.string()).optional(),
  githubUrl: z.string().url().optional().or(z.literal('')),
  demoUrl: z.string().url().optional().or(z.literal('')),
});

export const createProjectSchema = z.object({
  body: projectBodySchema,
});

export const updateProjectSchema = z.object({
  body: projectBodySchema.partial(),
});

export const createMilestoneSchema = z.object({
  body: z.object({
    title: z.string().min(2, 'Title must be at least 2 characters'),
    description: z.string().optional(),
    dueDate: z.string().datetime().optional(),
  }),
});

export const createProjectUpdateSchema = z.object({
  body: z.object({
    title: z.string().min(3, 'Title must be at least 3 characters'),
    content: z.string().min(10, 'Content must be at least 10 characters'),
    updateType: z.enum(['Milestone Complete', 'Code Commit', 'Architecture Shift', 'General Update', 'Blocker']).optional(),
    mediaUrls: z.array(z.string().url()).optional(),
  }),
});
