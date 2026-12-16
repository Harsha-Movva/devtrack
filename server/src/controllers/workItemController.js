import Project from '../models/Project.js';
import Task from '../models/Task.js';
import Bug from '../models/Bug.js';

function notFound() {
  const error = new Error('Resource not found');
  error.status = 404;
  return error;
}

async function findProjectForMember(projectId, userId) {
  const project = await Project.findOne({ _id: projectId, members: userId })
    .select('_id members');
  if (!project) throw notFound();
  return project;
}

function createWorkItemController(Model, type) {
  return {
    async list(request, response) {
      await findProjectForMember(request.params.projectId, request.user.id);
      const { page, limit, ...filters } = request.query;
      const query = { project: request.params.projectId, ...filters };
      const [items, total] = await Promise.all([
        Model.find(query)
          .sort({ updatedAt: -1 })
          .skip((page - 1) * limit)
          .limit(limit),
        Model.countDocuments(query),
      ]);
      response.json({ items, page, limit, total });
    },
    async create(request, response) {
      const project = await findProjectForMember(request.params.projectId, request.user.id);
      if (request.body.assignee
        && !project.members.some((member) => member.equals(request.body.assignee))) {
        const error = new Error('Assignee must be a project member');
        error.status = 400;
        throw error;
      }
      const item = await Model.create({
        ...request.body,
        project: project.id,
        ...(type === 'bug' ? { reporter: request.user.id } : {}),
      });
      response.status(201).json({ [type]: item });
    },
    async get(request, response) {
      const item = await Model.findById(request.params[`${type}Id`]);
      if (!item) throw notFound();
      await findProjectForMember(item.project, request.user.id);
      response.json({ [type]: item });
    },
    async update(request, response) {
      const item = await Model.findById(request.params[`${type}Id`]);
      if (!item) throw notFound();
      const project = await findProjectForMember(item.project, request.user.id);
      if (request.body.assignee
        && !project.members.some((member) => member.equals(request.body.assignee))) {
        const error = new Error('Assignee must be a project member');
        error.status = 400;
        throw error;
      }
      Object.assign(item, request.body);
      await item.save();
      response.json({ [type]: item });
    },
    async remove(request, response) {
      const item = await Model.findById(request.params[`${type}Id`]);
      if (!item) throw notFound();
      await findProjectForMember(item.project, request.user.id);
      await item.deleteOne();
      response.status(204).end();
    },
  };
}

export const taskController = createWorkItemController(Task, 'task');
export const bugController = createWorkItemController(Bug, 'bug');
