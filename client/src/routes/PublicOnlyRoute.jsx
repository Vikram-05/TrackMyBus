import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';
import { ROLE_HOME } from '@/constants/roles';

/**
 * Wraps public-only routes (login, register, forgot-password).
 * If the user is already authenticated, sends them to their role home.
 */
export default function PublicOnlyRoute() {
  const { isAuthenticated, user } = useAuthStore();

  if (isAuthenticated && user?.role) {
    return <Navigate to={ROLE_HOME[user.role] || '/'} replace />;
  }

  return <Outlet />;
}