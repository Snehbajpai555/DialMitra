import { Navigate } from 'react-router-dom';
import { canAccess, getUser } from '../utils/roles';

export default function ProtectedRoute({ path, children }) {
  const user = getUser();
  if (!user) return <Navigate to="/" replace />;
  if (!canAccess(path)) return <Navigate to="/dashboard" replace />;
  return children;
}