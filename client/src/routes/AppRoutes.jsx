import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';

import ProtectedRoute from './ProtectedRoute';
import PublicOnlyRoute from './PublicOnlyRoute';
import AppShell from '@/components/layout/AppShell';
import MobileNav from '@/components/layout/MobileNav';

import Login from '@/pages/auth/Login';
import Register from '@/pages/auth/Register';
import ForgotPassword from '@/pages/auth/ForgotPassword';
// import ResetPassword from '@/pages/auth/ResetPassword';
import OAuthCallback from '@/pages/auth/OAuthCallback';
import NotFound from '@/pages/NotFound';

import Dashboard from '@/pages/admin/Dashboard';
import Fleet from '@/pages/admin/Fleet';
import RoutesPage from '@/pages/admin/Routes';
import Students from '@/pages/admin/Students';
import Drivers from '@/pages/admin/Drivers';
import Trips from '@/pages/admin/Trips';
import Reports from '@/pages/admin/Reports';
import Settings from '@/pages/admin/Settings';

import DriverHome from '@/pages/driver/Home';
import DriverProfile from '../pages/driver/Profile';
import DriverNav from '../components/layout/DriverNav';
import TripControl from '@/pages/driver/TripControl';
import ScanQR from '@/pages/driver/ScanQR';
import DriverAttendance from '@/pages/driver/Attendance';

import ParentHome from '@/pages/parent/Home';
import LiveTracking from '@/pages/parent/LiveTracking';
import History from '@/pages/parent/History';
import Children from '@/pages/parent/Children';
import Notifications from '@/pages/parent/Notifications';
import Profile from '@/pages/parent/Profile';

import { ROLE_HOME } from '@/constants/roles';
import { useAuthStore } from '@/store/auth.store';

function MobileShell() {
    return (
        <div className="min-h-screen bg-bg pb-20">
            <Outlet />
            <MobileNav />
        </div>
    );
}
function DriverShell() {
  return (
    <div className="min-h-screen bg-bg pb-20">
      <Outlet />
      <DriverNav />
    </div>
  );
}


export default function AppRoutes() {
    const user = useAuthStore((s) => s.user);
    const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

    return (
        <AnimatePresence mode="wait">
            <Routes>
                {/* ---------- PUBLIC (redirects if logged in) ---------- */}
                <Route element={<PublicOnlyRoute />}>
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/forgot-password" element={<ForgotPassword />} />
                    {/* <Route path="/reset-password" element={<ResetPassword />} /> */}
                </Route>

                {/* OAuth callback must be public — no redirect */}
                <Route path="/auth/callback" element={<OAuthCallback />} />

                {/* ---------- ADMIN ---------- */}
                <Route element={<ProtectedRoute roles={['SCHOOL_ADMIN']} />}>
                    <Route path="/admin" element={<AppShell />}>
                        <Route index element={<Navigate to="/admin/dashboard" replace />} />
                        <Route path="dashboard" element={<Dashboard />} />
                        <Route path="fleet" element={<Fleet />} />
                        <Route path="routes" element={<RoutesPage />} />
                        <Route path="students" element={<Students />} />
                        <Route path="drivers" element={<Drivers />} />
                        <Route path="trips" element={<Trips />} />
                        <Route path="reports" element={<Reports />} />
                        <Route path="settings" element={<Settings />} />
                    </Route>
                </Route>

                {/* ---------- DRIVER ---------- */}
                <Route element={<ProtectedRoute roles={['DRIVER']} />}>
                    <Route path="/driver" element={<DriverShell />}>
                        <Route index element={<Navigate to="/driver/home" replace />} />
                        <Route path="home" element={<DriverHome />} />
                        <Route path="trip" element={<TripControl />} />
                        <Route path="scan" element={<ScanQR />} />
                        <Route path="attendance" element={<DriverAttendance />} />
                        <Route path="profile" element={<DriverProfile />} />
                    </Route>
                </Route>

                {/* ---------- PARENT ---------- */}
                <Route element={<ProtectedRoute roles={['PARENT']} />}>
                    <Route path="/parent" element={<MobileShell />}>
                        <Route index element={<Navigate to="/parent/tracking" replace />} />
                        <Route path="tracking" element={<LiveTracking />} />
                        <Route path="history" element={<History />} />
                        <Route path="children" element={<Children />} />
                        <Route path="notifications" element={<Notifications />} />
                        <Route path="profile" element={<Profile />} />
                        <Route path="home" element={<ParentHome />} />
                    </Route>
                </Route>

                {/* ---------- ROOT ---------- */}
                <Route
                    path="/"
                    element={
                        isAuthenticated && user
                            ? <Navigate to={ROLE_HOME[user.role] || '/'} replace />
                            : <Navigate to="/login" replace />
                    }
                />

                <Route path="*" element={<NotFound />} />
            </Routes>
        </AnimatePresence>
    );
}