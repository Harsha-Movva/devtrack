import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';

export function requireAuth(request, _response, next) {
  const token = request.cookies?.devtrack_token;
  if (!token) {
    const error = new Error('Authentication required');
    error.status = 401;
    return next(error);
  }

  try {
    const payload = jwt.verify(token, config.jwtSecret);
    request.user = { id: payload.sub };
    next();
  } catch {
    const error = new Error('Invalid or expired session');
    error.status = 401;
    next(error);
  }
}
