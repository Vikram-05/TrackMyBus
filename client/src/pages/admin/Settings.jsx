import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { School, Save, Shield, Bell, Palette, Check, LogOut } from 'lucide-react';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import api from '@/lib/api';
import Input from '@/components/ui/Input';
import Toggle from '@/components/ui/Toggle';
import Loader from '@/components/shared/Loader';
import { useAuthStore } from '@/store/auth.store';

const schoolApi = {
  get: (id) => api.get(`/schools/${id}`).then((r) => r.data.data),
  update: (id, payload) => api.patch(`/schools/${id}`, payload).then((r) => r.data.data),
};

const sections = [
  { key: 'school', label: 'School', icon: School },
  { key: 'notifications', label: 'Notifications', icon: Bell },
  { key: 'security', label: 'Security', icon: Shield },
  { key: 'appearance', label: 'Appearance', icon: Palette },
];

// --- Cookie clearing helper ---
const clearAllCookies = () => {
  const cookies = document.cookie.split(';');
  for (let i = 0; i < cookies.length; i++) {
    const cookie = cookies[i];
    const eqPos = cookie.indexOf('=');
    const name = eqPos > -1 ? cookie.substr(0, eqPos).trim() : cookie.trim();

    document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`;
    document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=${window.location.hostname}`;
    document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=.${window.location.hostname}`;
  }
};

export default function Settings() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);

  // Support multiple possible store logout methods
  const storeLogout = useAuthStore((s) => s.logout);
  const storeClearAuth = useAuthStore((s) => s.clearAuth);
  const storeSignOut = useAuthStore((s) => s.signOut);
  const storeSetUser = useAuthStore((s) => s.setUser);
  const storeSetToken = useAuthStore((s) => s.setToken);

  const [section, setSection] = useState('school');
  const [local, setLocal] = useState({ name: '', code: '', city: '', address: '' });
  const [notifs, setNotifs] = useState({ boarded: true, dropped: true, delayed: true, absent: false });
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const { data: school, isLoading } = useQuery({
    queryKey: ['school', user?.schoolId],
    queryFn: () => schoolApi.get(user.schoolId),
    enabled: !!user?.schoolId,
  });

  useEffect(() => {
    if (school) {
      setLocal({
        name: school.name || '',
        code: school.code || '',
        city: school.city || '',
        address: school.address || '',
      });
    }
  }, [school]);

  const updateMutation = useMutation({
    mutationFn: (payload) => schoolApi.update(user.schoolId, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['school', user.schoolId] });
      toast.success('Settings saved');
    },
    onError: (e) => toast.error(e.message),
  });

  const handleSave = () => {
    if (section === 'school') updateMutation.mutate(local);
    else toast.success('Preferences saved');
  };

  // --- Immediate logout, no modal ---
  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      // 1. Backend logout (clears HttpOnly cookies server-side, if available)
      try {
        await api.post('/auth/logout');
      } catch (err) {
        console.warn('Backend logout not available:', err?.message);
      }

      // 2. Clear auth store (try all possible method names)
      if (typeof storeLogout === 'function') storeLogout();
      else if (typeof storeClearAuth === 'function') storeClearAuth();
      else if (typeof storeSignOut === 'function') storeSignOut();
      else {
        if (typeof storeSetUser === 'function') storeSetUser(null);
        if (typeof storeSetToken === 'function') storeSetToken(null);
      }

      // 3. Clear localStorage / sessionStorage
      localStorage.removeItem('token');
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('auth-storage');
      sessionStorage.clear();

      // 4. Clear all cookies
      clearAllCookies();

      toast.success('Logged out successfully');
      navigate('/login', { replace: true });
    } catch (err) {
      console.error('Logout error:', err);
      toast.error('Failed to logout');
      setIsLoggingOut(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAF9]">
      <div className="max-w-[1000px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        
        {/* Header */}
        <div className="mb-8 sm:mb-10">
          <h1 className="text-3xl sm:text-4xl font-light tracking-tight text-slate-900 mb-1 sm:mb-2">Settings</h1>
          <p className="text-slate-500 text-sm">Manage your school profile and preferences</p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8 lg:gap-16">
          
          {/* Sidebar Nav */}
          <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-2 lg:pb-0 lg:w-48 shrink-0 hide-scrollbar">
            {sections.map(({ key, label, icon: Icon }) => (
              <button 
                key={key} 
                onClick={() => setSection(key)}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors whitespace-nowrap lg:whitespace-normal ${
                  section === key 
                    ? 'bg-slate-100 text-slate-900 font-medium' 
                    : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Icon className="w-4 h-4" /> {label}
              </button>
            ))}
          </nav>

          {/* Main Content */}
          <div className="flex-1 min-w-0">
            
            {/* School */}
            {section === 'school' && (
              <div className="animate-in fade-in duration-300">
                <div className="mb-6">
                  <h3 className="text-lg font-medium text-slate-900 mb-1">School details</h3>
                  <p className="text-sm text-slate-500">Update your institution's basic information.</p>
                </div>
                
                {isLoading ? <div className="py-12"><Loader /></div> : (
                  <div className="space-y-5 max-w-lg">
                    <div>
                      <label className="block text-xs font-medium text-slate-500 mb-1.5">School name</label>
                      <Input value={local.name} onChange={(e) => setLocal((l) => ({ ...l, name: e.target.value }))} className="!bg-[#FAFAF9] border-b h-10" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-500 mb-1.5">School code</label>
                      <Input value={local.code} onChange={(e) => setLocal((l) => ({ ...l, code: e.target.value.toUpperCase() }))} className="!bg-[#FAFAF9] h-10 font-mono text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-500 mb-1.5">City</label>
                      <Input value={local.city} onChange={(e) => setLocal((l) => ({ ...l, city: e.target.value }))} className="!bg-[#FAFAF9] h-10" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-500 mb-1.5">Address</label>
                      <Input value={local.address} onChange={(e) => setLocal((l) => ({ ...l, address: e.target.value }))} className="!bg-[#FAFAF9] h-10" />
                    </div>
                    <div className="pt-4 border-t border-slate-100 mt-6">
                      <button 
                        onClick={handleSave} 
                        disabled={updateMutation.isPending}
                        className="inline-flex items-center justify-center gap-2 px-5 py-2 mb-10 bg-black text-white hover:bg-slate-800 rounded-full text-sm font-medium transition-colors disabled:opacity-50"
                      >
                        {updateMutation.isPending ? (
                          <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                          <Save className="w-3.5 h-3.5" />
                        )}
                        {updateMutation.isPending ? 'Saving…' : 'Save changes'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Notifications */}
            {section === 'notifications' && (
              <div className="animate-in fade-in duration-300">
                <div className="mb-6">
                  <h3 className="text-lg font-medium text-slate-900 mb-1">Parent notifications</h3>
                  <p className="text-sm text-slate-500">Choose which events notify parents in real time.</p>
                </div>
                
                <div className="max-w-lg border-t border-slate-100">
                  {[
                    { k: 'boarded', l: 'When a student boards the bus', d: 'Push + in-app' },
                    { k: 'dropped', l: 'When a student is dropped off', d: 'Push + in-app' },
                    { k: 'delayed', l: 'When a bus is running late', d: 'Push only' },
                    { k: 'absent', l: 'When a student misses the bus', d: 'Push + email' },
                  ].map(({ k, l, d }) => (
                    <div key={k} className="flex items-center justify-between py-4 border-b border-slate-100 last:border-0">
                      <div className="pr-4">
                        <p className="text-sm font-medium text-slate-900">{l}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{d}</p>
                      </div>
                      <Toggle checked={notifs[k]} onChange={(v) => setNotifs((n) => ({ ...n, [k]: v }))} />
                    </div>
                  ))}
                </div>
                
                <div className="pt-6 mt-2 mb-12">
                  <button onClick={handleSave} className="inline-flex items-center justify-center gap-2 px-5 py-2 bg-black text-white hover:bg-slate-800 rounded-full text-sm font-medium transition-colors">
                    <Save className="w-3.5 h-3.5" /> Save preferences
                  </button>
                </div>
              </div>
            )}

            {/* Security */}
            {section === 'security' && (
              <div className="animate-in fade-in duration-300">
                <div className="mb-6">
                  <h3 className="text-lg font-medium text-slate-900 mb-1">Security</h3>
                  <p className="text-sm text-slate-500">Manage access and session policies.</p>
                </div>
                
                <div className="max-w-lg border-t border-slate-100">
                  <div className="flex items-center justify-between py-4 border-b border-slate-100">
                    <div>
                      <p className="text-sm font-medium text-slate-900">Two-factor authentication</p>
                      <p className="text-xs text-slate-500 mt-0.5">Require OTP at login for admins</p>
                    </div>
                    <Toggle checked={false} onChange={() => toast.info('2FA setup coming soon')} />
                  </div>
                  <div className="flex items-center justify-between py-4 border-b border-slate-100">
                    <div>
                      <p className="text-sm font-medium text-slate-900">Auto-logout</p>
                      <p className="text-xs text-slate-500 mt-0.5">Sign out inactive sessions after 30 min</p>
                    </div>
                    <Toggle checked={true} onChange={() => {}} />
                  </div>
                  <div className="flex items-center justify-between py-4 border-b border-slate-100">
                    <div>
                      <p className="text-sm font-medium text-slate-900">Revoke all sessions</p>
                      <p className="text-xs text-slate-500 mt-0.5">Force logout everywhere</p>
                    </div>
                    <button 
                      onClick={() => toast.info('Not implemented yet')}
                      className="px-4 py-1.5 text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-full transition-colors border border-red-100"
                    >
                      Revoke
                    </button>
                  </div>
                  
                  {/* Immediate Logout */}
                  <div className="flex items-center justify-between py-4">
                    <div>
                      <p className="text-sm font-medium text-slate-900">Sign out</p>
                      <p className="text-xs text-slate-500 mt-0.5">Log out of your account on this device</p>
                    </div>
                    <button 
                      onClick={handleLogout}
                      disabled={isLoggingOut}
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-full transition-colors disabled:opacity-50"
                    >
                      {isLoggingOut ? (
                        <div className="w-3.5 h-3.5 border-2 border-slate-400 border-t-slate-700 rounded-full animate-spin" />
                      ) : (
                        <LogOut className="w-3.5 h-3.5" />
                      )}
                      {isLoggingOut ? 'Logging out…' : 'Logout'}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Appearance */}
            {section === 'appearance' && (
              <div className="animate-in fade-in duration-300">
                <div className="mb-6">
                  <h3 className="text-lg font-medium text-slate-900 mb-1">Appearance</h3>
                  <p className="text-sm text-slate-500">Customize how the dashboard looks to your team.</p>
                </div>
                
                <div className="space-y-8 max-w-lg">
                  <div>
                    <p className="text-sm font-medium text-slate-900 mb-3">Theme</p>
                    <div className="grid grid-cols-3 gap-2">
                      {['Light', 'Dark', 'System'].map((t, i) => (
                        <button 
                          key={t} 
                          className={`h-10 rounded-lg border text-sm transition-all ${
                            i === 0 
                              ? 'border-black bg-black text-white' 
                              : 'border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <p className="text-sm font-medium text-slate-900 mb-3">Accent color</p>
                    <div className="flex gap-3">
                      {['#0D9488', '#2563EB', '#D97706', '#DC2626', '#7C3AED', '#000000'].map((c) => (
                        <button 
                          key={c} 
                          className="w-8 h-8 rounded-full border border-slate-200 shadow-sm hover:scale-110 transition-transform flex items-center justify-center"
                          style={{ backgroundColor: c }} 
                          onClick={() => toast.success(`Accent set to ${c}`)} 
                        >
                          {c === '#000000' && <Check className="w-4 h-4 text-white" />}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}