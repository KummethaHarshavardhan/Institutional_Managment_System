import { Navigate, Outlet } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import { ROLE_HOME } from '../config/constants';

// Only lets the listed roles through. Others are sent to their own dashboard.
export default function RoleRoute({ roles }) {
  const { user } = useAuth();

  if (!roles.includes(user.role)) {
    return <Navigate to={ROLE_HOME[user.role] || '/login'} replace />;
  }

  return <Outlet />;
}
