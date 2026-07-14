import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectUser } from '../store/authSlice';
import { getDashboardPath } from '../lib/roleRoutes';

export default function RoleRoute({ roles = [], children }) {
  const user = useSelector(selectUser);
  const userRoles = user?.roles || [];

  if (!roles.some((r) => userRoles.includes(r))) {
    return <Navigate to={getDashboardPath(userRoles)} replace />;
  }

  return children;
}
