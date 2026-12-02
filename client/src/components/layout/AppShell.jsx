import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import AdminMobileNav from '@/components/layout/AdminMobileNav';

export default function AppShell() {
  return (
    <div className="flex h-screen bg-[#FAFAF9] overflow-hidden border-b border-red-800">
      <Sidebar />
      <main className="flex-1 overflow-y-auto ">
        <Outlet />
      </main>
      <AdminMobileNav />
    </div>
  );
}