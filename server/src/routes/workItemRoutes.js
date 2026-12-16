import { Router } from 'express';
import { z } from 'zod';
import { bugController, taskController } from '../controllers/workItemController.js';
import { requireAuth } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { objectIdSchema } from '../validators/common.js';
import {
  bugListSchema,
  createBugSchema,
  createTaskSchema,
  taskListSchema,
  updateBugSchema,
  updateTaskSchema,
} from '../validators/workItem.js';

const projectParams = z.object({ projectId: objectIdSchema }).strict();
const taskParams = z.object({ taskId: objectIdSchema }).strict();
const bugParams = z.object({ bugId: objectIdSchema }).strict();

function projectRouter(controller, listSchema, createSchema) {
  const router = Router({ mergeParams: true });
  router.use(requireAuth);
  router.get(
    '/',
    validateRequest({ params: projectParams, query: listSchema }),
    asyncHandler(controller.list),
  );
  router.post(
    '/',
    validateRequest({ params: projectParams, body: createSchema }),
    asyncHandler(controller.create),
  );
  return router;
}

function itemRouter(controller, paramsSchema, updateSchema, idKey) {
  const router = Router();
  router.use(requireAuth);
  router.get(
    `/:${idKey}`,
    validateRequest({ params: paramsSchema }),
    asyncHandler(controller.get),
  );
  router.patch(
    `/:${idKey}`,
    validateRequest({ params: paramsSchema, body: updateSchema }),
    asyncHandler(controller.update),
  );
  router.delete(
    `/:${idKey}`,
    validateRequest({ params: paramsSchema }),
    asyncHandler(controller.remove),
  );
  return router;
}

export const projectTaskRoutes = projectRouter(taskController, taskListSchema, createTaskSchema);
export const taskRoutes = itemRouter(taskController, taskParams, updateTaskSchema, 'taskId');
export const projectBugRoutes = projectRouter(bugController, bugListSchema, createBugSchema);
export const bugRoutes = itemRouter(bugController, bugParams, updateBugSchema, 'bugId');
