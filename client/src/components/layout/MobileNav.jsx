import { NavLink } from 'react-router-dom';

const items = [
  { to: '/parent/home', label: 'Home' },
  { to: '/parent/tracking', label: 'Track' },
  { to: '/parent/profile', label: 'Profile' },
];

export default function MobileNav() {
  return (
    <nav className="fixed bottom-0 inset-x-0 bg-[#FAFAF9] backdrop-blur-md border-t border-slate-100 z-[1100] pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      <div className="max-w-4xl mx-auto flex items-center justify-around pt-3.5 pb-1">
        {items.map(({ to, label }) => (
          <NavLink
            key={to}
            to={to}
            className="flex flex-col items-center gap-1.5 px-6 py-1 transition-colors"
          >
            {({ isActive }) => (
              <>
                <span
                  className={`text-sm tracking-tight transition-colors ${
                    isActive
                      ? 'text-slate-900 font-semibold'
                      : 'text-slate-500 font-normal hover:text-slate-800'
                  }`}
                >
                  {label}
                </span>
                <span
                  className={`w-1 h-1 rounded-full transition-opacity ${
                    isActive ? 'bg-[#EA580C] opacity-100' : 'opacity-0'
                  }`}
                />
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}