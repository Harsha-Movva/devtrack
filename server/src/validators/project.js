import { z } from 'zod';
import { listSchema } from './common.js';

export const createProjectSchema = z.object({
  name: z.string().trim().min(1).max(120),
  description: z.string().trim().max(2000).optional(),
}).strict();

export const updateProjectSchema = createProjectSchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  'At least one field is required',
);

export const projectListSchema = listSchema();
