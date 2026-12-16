import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';

process.env.PORT = '5000';
process.env.MONGO_URI = 'mongodb://127.0.0.1:27017/devtrack-test';
process.env.JWT_SECRET = 'test-secret-that-is-long-enough-for-tests';
const { default: app } = await import('../src/app.js');

test('auth routes validate input and protect session endpoints', async (context) => {
  const server = app.listen(0);
  await once(server, 'listening');
  context.after(() => new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  }));
  const address = server.address();
  const baseUrl = `http://127.0.0.1:${address.port}`;

  const invalidRegistration = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: 'bad', password: 'short' }),
  });
  assert.equal(invalidRegistration.status, 400);

  const unauthenticatedSession = await fetch(`${baseUrl}/api/auth/me`);
  assert.equal(unauthenticatedSession.status, 401);

  const unauthenticatedProjects = await fetch(`${baseUrl}/api/projects`);
  assert.equal(unauthenticatedProjects.status, 401);

  const unauthenticatedTasks = await fetch(
    `${baseUrl}/api/projects/507f1f77bcf86cd799439011/tasks`,
  );
  assert.equal(unauthenticatedTasks.status, 401);
  const unauthenticatedBugs = await fetch(
    `${baseUrl}/api/projects/507f1f77bcf86cd799439011/bugs`,
  );
  assert.equal(unauthenticatedBugs.status, 401);

  const logout = await fetch(`${baseUrl}/api/auth/logout`, { method: 'POST' });
  assert.equal(logout.status, 204);
});
