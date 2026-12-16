import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';

export default function AuthPage({ mode }) {
  const isRegister = mode === 'register';
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError('');
    setBusy(true);
    const form = new FormData(event.currentTarget);
    const details = Object.fromEntries(form.entries());
    try {
      if (isRegister) await register(details);
      else await login({ email: details.email, password: details.password });
      navigate('/');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="panel auth-panel">
        <span className="eyebrow">YOUR TEAM WORKSPACE</span>
        <h1>{isRegister ? 'Create your account' : 'Welcome back'}</h1>
        <p className="muted">{isRegister ? 'Start organizing work with your team.' : 'Sign in to continue to your projects.'}</p>
        <form className="stack" onSubmit={submit}>
          {isRegister && (
            <label>
              Name
              <input name="name" autoComplete="name" required maxLength="80" />
            </label>
          )}
          <label>
            Email
            <input name="email" type="email" autoComplete="email" required maxLength="254" />
          </label>
          <label>
            Password
            <input name="password" type="password" autoComplete={isRegister ? 'new-password' : 'current-password'} required minLength={isRegister ? 8 : 1} maxLength="128" />
          </label>
          {error && <p className="alert" role="alert">{error}</p>}
          <button className="button button-primary" disabled={busy}>
            {busy ? 'Please wait…' : isRegister ? 'Create account' : 'Sign in'}
          </button>
        </form>
        <p className="muted auth-switch">
          {isRegister ? 'Already have an account?' : 'New to DevTrack?'}{' '}
          <Link to={isRegister ? '/login' : '/register'}>{isRegister ? 'Sign in' : 'Create an account'}</Link>
        </p>
      </section>
    </main>
  );
}
