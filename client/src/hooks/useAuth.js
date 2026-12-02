import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { setAccessToken } from '@/lib/api';
import { disconnectSocket } from '@/lib/socket';
import { useAuthStore } from '@/store/auth.store';
import { ROLE_HOME } from '@/constants/roles';

export function useAuth() {
  const { user, isAuthenticated, setUser, clear } = useAuthStore();
  const navigate = useNavigate();

  const login = useCallback(async ({ email, password }) => {
    const { data } = await api.post('/auth/login', { email, password });
    setAccessToken(data.data.accessToken);
    setUser(data.data.user);
    navigate(ROLE_HOME[data.data.user.role] || '/');
  }, [navigate, setUser]);

  const logout = useCallback(async () => {
    try { await api.post('/auth/logout'); } catch {}
    setAccessToken(null);
    disconnectSocket();
    clear();
    navigate('/login');
  }, [navigate, clear]);

  return { user, isAuthenticated, login, logout };
}