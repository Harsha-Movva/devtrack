import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { config } from '../config/env.js';

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/',
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

function issueSession(user, response) {
  const token = jwt.sign({}, config.jwtSecret, {
    subject: user.id,
    expiresIn: '7d',
  });
  response.cookie('devtrack_token', token, cookieOptions);
}

function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email };
}

export async function register(request, response) {
  const email = request.body.email.toLowerCase();
  const passwordHash = await bcrypt.hash(request.body.password, 12);
  const user = await User.create({
    name: request.body.name,
    email,
    passwordHash,
  });
  issueSession(user, response);
  response.status(201).json({ user: publicUser(user) });
}

export async function login(request, response) {
  const user = await User.findOne({ email: request.body.email.toLowerCase() })
    .select('+passwordHash');
  if (!user || !(await bcrypt.compare(request.body.password, user.passwordHash))) {
    const error = new Error('Invalid email or password');
    error.status = 401;
    throw error;
  }
  issueSession(user, response);
  response.json({ user: publicUser(user) });
}

export function logout(_request, response) {
  response.clearCookie('devtrack_token', { ...cookieOptions, maxAge: undefined });
  response.status(204).end();
}

export async function currentUser(request, response) {
  const user = await User.findById(request.user.id);
  if (!user) {
    const error = new Error('User not found');
    error.status = 401;
    throw error;
  }
  response.json({ user: publicUser(user) });
}
