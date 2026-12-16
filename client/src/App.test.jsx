import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import App from './App.jsx';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('authentication workflow', () => {
  it('signs in and loads the projects workspace using cookie-based requests', async () => {
    window.history.pushState({}, '', '/login');
    const fetchMock = vi.fn(async (url) => {
      if (url === '/api/auth/me') {
        return { ok: false, status: 401, json: async () => ({ error: { message: 'Authentication required' } }) };
      }
      if (url === '/api/auth/login') {
        return {
          ok: true,
          status: 200,
          json: async () => ({ user: { id: '1', name: 'Ada', email: 'ada@example.com' } }),
        };
      }
      if (url === '/api/projects') {
        return { ok: true, status: 200, json: async () => ({ items: [], total: 0 }) };
      }
      throw new Error(`Unexpected request: ${url}`);
    });
    vi.stubGlobal('fetch', fetchMock);

    render(<App />);
    await screen.findByRole('heading', { name: 'Welcome back' });
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'ada@example.com' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'secure-password' } });
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    await screen.findByRole('heading', { name: 'Your projects' });
    expect(await screen.findByText('No projects yet')).toBeInTheDocument();
    const loginCall = fetchMock.mock.calls.find(([url]) => url === '/api/auth/login');
    expect(loginCall[1].credentials).toBe('include');
    expect(JSON.parse(loginCall[1].body)).toEqual({
      email: 'ada@example.com',
      password: 'secure-password',
    });
  });
});
