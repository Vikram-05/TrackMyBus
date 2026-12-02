import { Bell, Search } from 'lucide-react';
import { initials } from '@/lib/utils';
import { useAuthStore } from '@/store/auth.store';

export default function Topbar() {
  const user = useAuthStore((s) => s.user);
  return (
    <header className="h-16 bg-surface border-b border-border flex items-center px-6 gap-4">
      <div className="flex-1 max-w-md relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
        <input
          placeholder="Search buses, students…"
          className="w-full h-10 pl-9 pr-3 rounded-input border border-border bg-bg text-sm outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/15"
        />
      </div>
      <button className="p-2 rounded-lg hover:bg-slate-100 relative">
        <Bell className="w-5 h-5 text-muted" />
        <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-danger" />
      </button>
      <div className="flex items-center gap-2.5 pl-3 border-l border-border">
        <div className="w-9 h-9 rounded-full bg-primary-100 text-primary-700 grid place-items-center text-sm font-semibold">
          {initials(user?.name || 'Admin')}
        </div>
        <div className="hidden md:block">
          <p className="text-sm font-medium">{user?.name || 'Admin'}</p>
          <p className="text-xs text-muted">{user?.role?.replace('_', ' ')}</p>
        </div>
      </div>
    </header>
  );
}