import { Navigate } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';
import { ROLE_HOME } from '@/constants/roles';

export default function RoleGuard({ allow, children }) {
  const user = useAuthStore((s) => s.user);
  if (!user) return <Navigate to="/login" replace />;
  if (!allow.includes(user.role)) return <Navigate to={ROLE_HOME[user.role]} replace />;
  return children;
}