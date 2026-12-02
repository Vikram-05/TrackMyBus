import { NavLink } from 'react-router-dom';
import { Home, PlayCircle, QrCode, ClipboardList, User } from 'lucide-react';

const items = [
  { to: '/driver/home', label: 'Home', icon: Home },
  { to: '/driver/trip', label: 'Trip', icon: PlayCircle },
  { to: '/driver/scan', label: 'Scan', icon: QrCode },
  { to: '/driver/attendance', label: 'Roster', icon: ClipboardList },
  { to: '/driver/profile', label: 'Profile', icon: User },
];

export default function DriverNav() {
  return (
    <nav className="fixed bottom-0 inset-x-0 bg-[#FAFAF9] border-t border-border flex justify-around py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] z-40">
      {items.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          className="flex flex-col items-center gap-0.5 px-3 py-1 text-xs text-muted"
        >
          {({ isActive }) => (
            <>
              <Icon className={`w-5 h-5 ${isActive ? 'text-[#ea5a0ce2]' : ''}`} />
              <span className={isActive ? 'text-[#ea5a0ce2] font-medium' : ''}>{label}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}