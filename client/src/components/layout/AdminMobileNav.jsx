
import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Bus,
  Route,
  Users,
  MoreHorizontal,
  UserRound,
  Map,
  ChartNoAxesColumn,
  Settings,
  X,
} from 'lucide-react';

const mainItems = [
  {
    to: '/admin/dashboard',
    label: 'Home',
    icon: LayoutDashboard,
  },
  {
    to: '/admin/fleet',
    label: 'Fleet',
    icon: Bus,
  },
  {
    to: '/admin/routes',
    label: 'Routes',
    icon: Route,
  },
  {
    to: '/admin/students',
    label: 'Students',
    icon: Users,
  },
];

const moreItems = [
  { to: '/admin/drivers', label: 'Drivers', icon: UserRound },
  { to: '/admin/trips', label: 'Trips', icon: Map },
  { to: '/admin/reports', label: 'Reports', icon: ChartNoAxesColumn },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function AdminMobileNav() {
  const [moreOpen, setMoreOpen] = useState(false);
  const location = useLocation();

  const moreActive = moreItems.some(
    (item) => location.pathname === item.to
  );

  useEffect(() => {
    setMoreOpen(false);
  }, [location.pathname]);

  return (
    <div className="lg:hidden">
      {/* More Menu */}
      {moreOpen && (
        <>
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setMoreOpen(false)}
            className="fixed inset-0 z-[998] bg-black/10"
          />

          <div className="fixed bottom-[76px] right-3 left-3 z-[999] rounded-2xl border border-[#E7E5E4] bg-white p-3 shadow-[0_8px_35px_rgba(0,0,0,0.10)]">
            <div className="flex items-center justify-between px-2 pb-3">
              <span className="text-sm font-semibold text-[#1C1917]">
                More options
              </span>

              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                className="p-1.5 rounded-full hover:bg-[#FAFAF9]"
                aria-label="Close more options"
              >
                <X size={17} className="text-[#78716C]" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {moreItems.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition-colors ${
                      isActive
                        ? 'bg-[#FFF7ED] text-[#EA580C]'
                        : 'bg-[#FAFAF9] text-[#57534E] hover:bg-[#F5F5F4]'
                    }`
                  }
                >
                  <Icon size={17} />
                  <span className="font-medium">{label}</span>
                </NavLink>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-[1000] border-t border-[#E7E5E4] bg-white/95 backdrop-blur-md px-2 pt-2 pb-[env(safe-area-inset-bottom)]">
        <div className="flex items-center justify-around">
          {mainItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/admin/dashboard'}
              className={({ isActive }) =>
                `flex min-w-0 flex-1 flex-col items-center justify-center gap-1 py-1.5 transition-colors ${
                  isActive
                    ? 'text-[#EA580C]'
                    : 'text-[#A8A29E] hover:text-[#57534E]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    size={20}
                    strokeWidth={isActive ? 2.3 : 1.7}
                  />
                  <span className={`text-[10px] ${isActive ? 'font-semibold' : 'font-medium'}`}>
                    {label}
                  </span>
                  <span className={`h-1 w-1 rounded-full ${isActive ? 'bg-[#EA580C]' : 'bg-transparent'}`} />
                </>
              )}
            </NavLink>
          ))}

          <button
            type="button"
            onClick={() => setMoreOpen((prev) => !prev)}
            className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-1 py-1.5 transition-colors ${
              moreOpen || moreActive
                ? 'text-[#EA580C]'
                : 'text-[#A8A29E] hover:text-[#57534E]'
            }`}
          >
            {moreOpen ? (
              <X size={20} />
            ) : (
              <MoreHorizontal size={20} strokeWidth={1.8} />
            )}

            <span className="text-[10px] font-medium">
              More
            </span>

            <span className={`h-1 w-1 rounded-full ${moreActive ? 'bg-[#EA580C]' : 'bg-transparent'}`} />
          </button>
        </div>
      </nav>
    </div>
  );
}
