import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';

export default function AuthLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/login');
  }

  return (
    <>
      <header className="topbar">
        <Link className="brand" to="/">DevTrack</Link>
        {user && (
          <div className="user-menu">
            <span>{user.name}</span>
            <button className="button button-quiet" onClick={handleLogout}>Log out</button>
          </div>
        )}
      </header>
      <Outlet />
    </>
  );
}
