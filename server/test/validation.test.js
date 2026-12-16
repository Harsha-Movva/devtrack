import test from 'node:test';
import assert from 'node:assert/strict';
import { registerSchema } from '../src/validators/auth.js';
import { objectIdSchema } from '../src/validators/common.js';
import {
  createTaskSchema,
  taskListSchema,
  updateTaskSchema,
} from '../src/validators/workItem.js';

test('registration requires a valid email and a sufficiently long password', () => {
  assert.equal(registerSchema.safeParse({
    name: 'Ada',
    email: 'ada@example.com',
    password: 'a-secure-password',
  }).success, true);
  assert.equal(registerSchema.safeParse({
    name: 'Ada',
    email: 'invalid',
    password: 'short',
  }).success, false);
});

test('task schemas reject invalid IDs, filters, and empty updates', () => {
  assert.equal(objectIdSchema.safeParse('not-an-id').success, false);
  assert.equal(taskListSchema.safeParse({ status: 'blocked' }).success, false);
  assert.equal(updateTaskSchema.safeParse({}).success, false);
  assert.equal(createTaskSchema.safeParse({ title: 'Ship feature' }).success, true);
});
