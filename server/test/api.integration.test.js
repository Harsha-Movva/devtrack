import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { MongoMemoryServer } from 'mongodb-memory-server';

let database;
let server;
let baseUrl;
let app;

before(async () => {
  database = await MongoMemoryServer.create();
  process.env.PORT = '5000';
  process.env.MONGO_URI = database.getUri();
  process.env.JWT_SECRET = 'integration-test-secret-long-enough-to-use';
  const [{ default: importedApp }, { connectToDatabase }] = await Promise.all([
    import('../src/app.js'),
    import('../src/config/db.js'),
  ]);
  app = importedApp;
  await connectToDatabase();
  server = app.listen(0);
  await once(server, 'listening');
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (server) await new Promise((resolve) => server.close(resolve));
  const mongoose = await import('mongoose');
  await mongoose.default.disconnect();
  if (database) await database.stop();
});

async function request(path, { cookie, ...options } = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { 'content-type': 'application/json' } : {}),
      ...(cookie ? { cookie } : {}),
      ...options.headers,
    },
  });
  const payload = response.status === 204 ? null : await response.json();
  return { response, payload };
}

test('auth, project, task, and bug workflows enforce membership and filters', async () => {
  const { response: registered, payload: registration } = await request('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      name: 'Project Owner',
      email: 'owner@example.com',
      password: 'a-strong-password',
    }),
  });
  assert.equal(registered.status, 201);
  assert.equal(registration.user.email, 'owner@example.com');
  assert.equal(registration.user.passwordHash, undefined);
  const ownerCookie = registered.headers.get('set-cookie').split(';')[0];

  const { response: currentSession, payload: session } = await request('/api/auth/me', {
    cookie: ownerCookie,
  });
  assert.equal(currentSession.status, 200);
  assert.equal(session.user.id, registration.user.id);

  const { response: duplicate } = await request('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      name: 'Duplicate',
      email: 'OWNER@example.com',
      password: 'a-strong-password',
    }),
  });
  assert.equal(duplicate.status, 409);

  const { response: createdProject, payload: projectBody } = await request('/api/projects', {
    method: 'POST',
    cookie: ownerCookie,
    body: JSON.stringify({ name: 'Release 1', description: 'First release' }),
  });
  assert.equal(createdProject.status, 201);
  const projectId = projectBody.project._id;

  const { response: projectList, payload: projects } = await request('/api/projects?page=1&limit=5', {
    cookie: ownerCookie,
  });
  assert.equal(projectList.status, 200);
  assert.equal(projects.total, 1);
  assert.equal(projects.items[0]._id, projectId);

  const { response: createdTask, payload: taskBody } = await request(
    `/api/projects/${projectId}/tasks`,
    {
      method: 'POST',
      cookie: ownerCookie,
      body: JSON.stringify({ title: 'Ship release', priority: 'high' }),
    },
  );
  assert.equal(createdTask.status, 201);
  const taskId = taskBody.task._id;

  const { payload: filteredTasks } = await request(
    `/api/projects/${projectId}/tasks?status=todo&priority=high`,
    { cookie: ownerCookie },
  );
  assert.equal(filteredTasks.total, 1);

  const { response: updatedTask, payload: updatedTaskBody } = await request(
    `/api/tasks/${taskId}`,
    {
      method: 'PATCH',
      cookie: ownerCookie,
      body: JSON.stringify({ status: 'done' }),
    },
  );
  assert.equal(updatedTask.status, 200);
  assert.equal(updatedTaskBody.task.status, 'done');

  const { response: createdBug, payload: bugBody } = await request(
    `/api/projects/${projectId}/bugs`,
    {
      method: 'POST',
      cookie: ownerCookie,
      body: JSON.stringify({ title: 'Broken button', severity: 'critical' }),
    },
  );
  assert.equal(createdBug.status, 201);
  const bugId = bugBody.bug._id;

  const { payload: filteredBugs } = await request(
    `/api/projects/${projectId}/bugs?severity=critical`,
    { cookie: ownerCookie },
  );
  assert.equal(filteredBugs.total, 1);

  const { response: secondRegistration } = await request('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      name: 'Other User',
      email: 'other@example.com',
      password: 'a-strong-password',
    }),
  });
  const otherCookie = secondRegistration.headers.get('set-cookie').split(';')[0];
  const { response: forbiddenRead } = await request(
    `/api/projects/${projectId}/tasks`,
    { cookie: otherCookie },
  );
  assert.equal(forbiddenRead.status, 404);

  const { response: deletedTask } = await request(`/api/tasks/${taskId}`, {
    method: 'DELETE',
    cookie: ownerCookie,
  });
  assert.equal(deletedTask.status, 204);
  const { response: deletedBug } = await request(`/api/bugs/${bugId}`, {
    method: 'DELETE',
    cookie: ownerCookie,
  });
  assert.equal(deletedBug.status, 204);
});
