import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import helmet from 'helmet';
import { errorHandler, notFoundHandler } from './middleware/errors.js';
import authRoutes from './routes/authRoutes.js';
import projectRoutes from './routes/projectRoutes.js';
import {
  bugRoutes,
  projectBugRoutes,
  projectTaskRoutes,
  taskRoutes,
} from './routes/workItemRoutes.js';

const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL ?? 'http://localhost:5173', credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/projects/:projectId/tasks', projectTaskRoutes);
app.use('/api/projects/:projectId/bugs', projectBugRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/bugs', bugRoutes);

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok' });
});

app.use(notFoundHandler);
app.use(errorHandler);

export default app;

