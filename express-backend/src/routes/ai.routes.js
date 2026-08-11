import { Router } from 'express';
import { protect } from '../middlewares/auth.js';
import AIService from '../services/ai.service.js';
import Project from '../models/Project.js';
import { sendSuccess } from '../utils/response.js';
import { ApplicationException } from '../middlewares/errorHandler.js';

const router = Router();

// POST /api/v1/ai/summarize/:slug
router.post('/summarize/:slug', protect, async (req, res, next) => {
  try {
    const project = await Project.findOne({ slug: req.params.slug, isArchived: false });
    if (!project) throw new ApplicationException('Project not found', 404);

    const summary = await AIService.generateProjectSummary(project);

    sendSuccess(res, 'AI summary generated successfully.', { summary, cached: false });
  } catch (err) {
    next(err);
  }
});

// POST /api/v1/ai/analyze/:slug
router.post('/analyze/:slug', protect, async (req, res, next) => {
  try {
    const project = await Project.findOne({ slug: req.params.slug, isArchived: false })
      .populate('owner', 'username displayName');
    if (!project) throw new ApplicationException('Project not found', 404);

    const analysis = await AIService.analyzeArchitecture(project);

    sendSuccess(res, 'Architecture analysis complete.', { analysis });
  } catch (err) {
    next(err);
  }
});

// POST /api/v1/ai/mentor
router.post('/mentor', protect, async (req, res, next) => {
  try {
    const { question, projectSlug } = req.body;
    if (!question?.trim()) {
      throw new ApplicationException('Question is required', 400);
    }

    let projectContext = null;
    if (projectSlug) {
      projectContext = await Project.findOne({ slug: projectSlug, isArchived: false })
        .select('title category state tags summary')
        .lean();
    }

    const answer = await AIService.mentorAnswer(question.trim(), projectContext);

    sendSuccess(res, 'Mentor response generated.', { answer });
  } catch (err) {
    next(err);
  }
});

// POST /api/v1/ai/recommend-stack
router.post('/recommend-stack', protect, async (req, res, next) => {
  try {
    const { description, category } = req.body;
    if (!description?.trim() || !category?.trim()) {
      throw new ApplicationException('description and category are required', 400);
    }

    const recommendation = await AIService.recommendStack(description.trim(), category.trim());

    sendSuccess(res, 'Stack recommendation generated.', { recommendation });
  } catch (err) {
    next(err);
  }
});

export default router;
