import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '@/lib/api';
import { useAuthStore } from '@/store/auth.store';
import { ROLE_HOME } from '@/constants/roles';
import Loader from '@/components/shared/Loader';

export default function OAuthCallback() {
  const navigate = useNavigate();
  const setUser = useAuthStore((s) => s.setUser);
  const clear = useAuthStore((s) => s.clear);

  useEffect(() => {
    const params = new URLSearchParams(window.location.hash.slice(1));
    const userJson = params.get('user');

    if (userJson) {
      try {
        const user = JSON.parse(userJson);
        
        // 1. Set the user in Zustand so the UI knows we are logged in
        setUser(user);

        // 2. The cookies (at, rt) were already set by the backend redirect.
        // We call /auth/refresh just to guarantee the access token cookie is active 
        // before we redirect to the dashboard.
        api.post('/auth/refresh')
          .catch((err) => console.error('Cookie sync failed:', err))
          .finally(() => {
            // 3. Send them to their role-specific dashboard
            navigate(ROLE_HOME[user.role] || '/', { replace: true });
          });

      } catch (err) {
        console.error('Failed to parse user from OAuth callback', err);
        clear();
        navigate('/login', { replace: true });
      }
    } else {
      // No user found in URL — something went wrong with the backend redirect
      clear();
      navigate('/login', { replace: true });
    }
  }, [navigate, setUser, clear]);

  return (
    <div className="min-h-screen grid place-items-center bg-[#FAFAF9]">
      <Loader label="Signing you in securely..." />
    </div>
  );
}