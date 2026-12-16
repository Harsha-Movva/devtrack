import { Router } from 'express';
import {
  createProject,
  deleteProject,
  getProject,
  listProjects,
  updateProject,
} from '../controllers/projectController.js';
import { requireAuth } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { objectIdSchema } from '../validators/common.js';
import {
  createProjectSchema,
  projectListSchema,
  updateProjectSchema,
} from '../validators/project.js';
import { z } from 'zod';

const router = Router();
const projectParams = z.object({ projectId: objectIdSchema }).strict();
router.use(requireAuth);
router.get('/', validateRequest({ query: projectListSchema }), asyncHandler(listProjects));
router.post('/', validateRequest({ body: createProjectSchema }), asyncHandler(createProject));
router.get('/:projectId', validateRequest({ params: projectParams }), asyncHandler(getProject));
router.patch(
  '/:projectId',
  validateRequest({ params: projectParams, body: updateProjectSchema }),
  asyncHandler(updateProject),
);
router.delete('/:projectId', validateRequest({ params: projectParams }), asyncHandler(deleteProject));

export default router;
