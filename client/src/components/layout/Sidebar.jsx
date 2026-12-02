
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Bus,
  Route,
  Users,
  UserRound,
  Map,
  ChartNoAxesColumn,
  Settings,
} from 'lucide-react';

const items = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/fleet', label: 'Fleet', icon: Bus},
  { to: '/admin/routes', label: 'Routes', icon: Route },
  { to: '/admin/students', label: 'Students', icon: Users },
  { to: '/admin/drivers', label: 'Drivers', icon: UserRound },
  { to: '/admin/trips', label: 'Trips', icon: Map },
  { to: '/admin/reports', label: 'Reports', icon: ChartNoAxesColumn },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar() {
  return (
    <aside className="hidden lg:flex w-[240px] shrink-0 bg-[#FAFAF9] min-h-screen flex-col border-r border-[#E7E5E4]">
      {/* Logo */}
      <div className="px-7 pt-8 pb-10">
        <span className="text-[17px] font-semibold tracking-tight text-[#1C1917]">
          BusTrack
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 space-y-1">
        <p className="px-3 mb-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#A8A29E]">
          Workspace
        </p>

        {items.map(({ to, label, icon: Icon, count }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/admin/dashboard'}
            className={({ isActive }) =>
              `group flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-[13px] transition-colors ${
                isActive
                  ? ' text-black font-semibold'
                  : 'text-[#78716C] hover:bg-white hover:text-[#1C1917]'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span className="flex items-center gap-3 min-w-0">
                  <Icon
                    size={17}
                    strokeWidth={isActive ? 2.2 : 1.7}
                    className="shrink-0"
                  />
                  <span>{label}</span>
                </span>

                {count && (
                  <span
                    className={`text-[10px] tabular-nums ${
                      isActive ? 'text-[#EA580C]' : 'text-[#A8A29E]'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* School Information */}
      <div className="mx-5 px-3 py-5 border-t border-[#E7E5E4]">
        <p className="text-[12px] font-semibold text-[#44403C]">
          Greenfield International
        </p>
        <p className="text-[11px] text-[#A8A29E] mt-1">
          Hyderabad campus
        </p>
      </div>
    </aside>
  );
}
