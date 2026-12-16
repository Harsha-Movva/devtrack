import Project from '../models/Project.js';

export async function listProjects(request, response) {
  const { page, limit } = request.query;
  const filter = { $or: [{ owner: request.user.id }, { members: request.user.id }] };
  const [items, total] = await Promise.all([
    Project.find(filter)
      .sort({ updatedAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Project.countDocuments(filter),
  ]);
  response.json({ items, page, limit, total });
}

export async function createProject(request, response) {
  const project = await Project.create({
    ...request.body,
    owner: request.user.id,
    members: [request.user.id],
  });
  response.status(201).json({ project });
}

export async function getProject(request, response) {
  const project = await Project.findById(request.params.projectId);
  if (!project || !project.members.some((member) => member.equals(request.user.id))) {
    const error = new Error('Project not found');
    error.status = 404;
    throw error;
  }
  response.json({ project });
}

export async function updateProject(request, response) {
  const project = await Project.findOneAndUpdate(
    { _id: request.params.projectId, owner: request.user.id },
    request.body,
    { new: true, runValidators: true },
  );
  if (!project) {
    const error = new Error('Project not found');
    error.status = 404;
    throw error;
  }
  response.json({ project });
}

export async function deleteProject(request, response) {
  const project = await Project.findOneAndDelete({
    _id: request.params.projectId,
    owner: request.user.id,
  });
  if (!project) {
    const error = new Error('Project not found');
    error.status = 404;
    throw error;
  }
  response.status(204).end();
}
