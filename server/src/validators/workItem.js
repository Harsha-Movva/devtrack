import { z } from 'zod';
import { listSchema, objectIdSchema } from './common.js';

const baseItem = {
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().max(5000).optional(),
  assignee: objectIdSchema.nullable().optional(),
  priority: z.enum(['low', 'medium', 'high']).optional(),
  dueDate: z.coerce.date().nullable().optional(),
};

export const createTaskSchema = z.object({
  ...baseItem,
  status: z.enum(['todo', 'in-progress', 'done']).optional(),
}).strict();
export const updateTaskSchema = createTaskSchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  'At least one field is required',
);
export const taskListSchema = listSchema({
  status: z.enum(['todo', 'in-progress', 'done']).optional(),
  priority: z.enum(['low', 'medium', 'high']).optional(),
  assignee: objectIdSchema.optional(),
});

export const createBugSchema = z.object({
  title: baseItem.title,
  description: baseItem.description,
  assignee: baseItem.assignee,
  status: z.enum(['open', 'in-progress', 'resolved', 'closed']).optional(),
  priority: baseItem.priority,
  severity: z.enum(['low', 'medium', 'high', 'critical']).optional(),
}).strict();
export const updateBugSchema = createBugSchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  'At least one field is required',
);
export const bugListSchema = listSchema({
  status: z.enum(['open', 'in-progress', 'resolved', 'closed']).optional(),
  priority: z.enum(['low', 'medium', 'high']).optional(),
  severity: z.enum(['low', 'medium', 'high', 'critical']).optional(),
  assignee: objectIdSchema.optional(),
});
