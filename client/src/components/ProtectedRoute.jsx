import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';

export default function ProtectedRoute() {
  const { user, loading } = useAuth();
  if (loading) return <p role="status">Loading your workspace…</p>;
  return user ? <Outlet /> : <Navigate to="/login" replace />;
}
