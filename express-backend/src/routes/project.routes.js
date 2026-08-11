import express from 'express';
import projectController from '../controllers/project.controller.js';
import { protect } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import {
  createProjectSchema,
  updateProjectSchema,
  createMilestoneSchema,
  createProjectUpdateSchema,
} from '../validators/project.validator.js';

const router = express.Router();

import socialController from '../controllers/social.controller.js';
import { createCommentSchema } from '../validators/social.validator.js';

// Public routes
router.get('/', projectController.getProjects);
router.get('/:slug', projectController.getProjectBySlug);
router.get('/:slug/updates', projectController.getProjectUpdates);
router.get('/:slug/comments', socialController.getComments);

// Authenticated routes
router.use(protect);

router.post('/', validate(createProjectSchema), projectController.createProject);
router.put('/:slug', validate(updateProjectSchema), projectController.updateProject);
router.delete('/:slug', projectController.archiveProject);

router.post('/:slug/milestones', validate(createMilestoneSchema), projectController.addMilestone);
router.put('/:slug/milestones/:milestoneId', projectController.updateMilestone);

router.post('/:slug/updates', validate(createProjectUpdateSchema), projectController.createProjectUpdate);

// Social endpoints
router.post('/:slug/follow', socialController.toggleFollow);
router.post('/:slug/bookmark', socialController.toggleBookmark);
router.post('/:slug/comments', validate(createCommentSchema), socialController.addComment);

// Nested routes
import githubRouter from './github.routes.js';
import roadmapRouter from './roadmap.routes.js';

router.use('/:slug/github', githubRouter);
router.use('/:slug/roadmap', roadmapRouter);

export default router;
