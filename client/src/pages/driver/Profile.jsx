
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Mail,
  Phone,
  LogOut,
  ChevronRight,
  Bus,
  Shield,
  Bell,
  HelpCircle,
  Pencil,
  CheckCircle2,
} from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Input from '@/components/ui/Input';
import Modal from '@/components/ui/Modal';
import Loader from '@/components/shared/Loader';
import { useAuth } from '@/hooks/useAuth';
import { useAuthStore } from '@/store/auth.store';
import { initials } from '@/lib/utils';

const profileApi = {
  me: () => api.get('/users/me').then((r) => r.data.data),
  myBus: () => api.get('/drivers/me/bus').then((r) => r.data.data).catch(() => null),
};

export default function Profile() {
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const { logout } = useAuth();

  const [editOpen, setEditOpen] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
  });
  const [saving, setSaving] = useState(false);

  const { data: profile, isLoading } = useQuery({
    queryKey: ['driver-profile'],
    queryFn: profileApi.me,
  });

  const { data: assignedBus } = useQuery({
    queryKey: ['driver-assigned-bus'],
    queryFn: profileApi.myBus,
  });

  const displayUser = profile || user;

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const { data } = await api.patch('/users/me', form);
      setUser(data.data?.user ?? { ...displayUser, ...form });
      toast.success('Profile updated');
      setEditOpen(false);
    } catch (err) {
      toast.error(
        err.response?.data?.message || err.message || 'Unable to update profile'
      );
    } finally {
      setSaving(false);
    }
  };

  const menu = [
    {
      icon: Bell,
      label: 'Notifications',
      description: 'Notification preferences',
      onClick: () => toast.info('Coming soon'),
    },
    {
      icon: Shield,
      label: 'Security',
      description: 'Security and sessions',
      onClick: () => toast.info('Coming soon'),
    },
    {
      icon: HelpCircle,
      label: 'Help & support',
      description: 'Get assistance with your account',
      onClick: () => toast.info('Coming soon'),
    },
  ];

  if (isLoading) {
    return (
      <div className="min-h-[60vh] grid place-items-center">
        <Loader label="Loading profile…" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAF9] text-[#292524]">
      <div className="max-w-xl mx-auto px-5 sm:px-8 pt-6 pb-12">

        {/* Header */}
        <header className="flex items-center justify-between mb-12">
          <div className="flex items-center gap-3">
            <Link
              to="/driver/home"
              aria-label="Back to home"
              className="text-[#78716C] hover:text-[#EA580C] transition-colors"
            >
              <ArrowLeft size={20} />
            </Link>

            <h1 className="text-lg font-semibold tracking-tight">
              Profile
            </h1>
          </div>

        
        </header>

        {/* Identity */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <div className="flex items-center gap-5">
            <div className="w-[76px] h-[76px] shrink-0 rounded-full bg-[#FFF0E5] text-[#EA580C] grid place-items-center text-xl font-semibold">
              {initials(displayUser?.name || 'Driver')}
            </div>

            <div className="min-w-0">
              <h2 className="text-2xl font-semibold tracking-tight truncate">
                {displayUser?.name || 'Driver'}
              </h2>

              <div className="flex items-center gap-2 mt-2">
                <span className="text-sm text-[#78716C]">Driver account</span>
                {displayUser?.isActive !== false && (
                  <span className="flex items-center gap-1 text-xs text-[#15803D]">
                    <CheckCircle2 size={13} />
                    Active
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setForm({
                name: displayUser?.name || '',
                phone: displayUser?.phone || '',
              });
              setEditOpen(true);
            }}
            className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-[#EA580C] hover:text-[#C2410C] transition-colors"
          >
            <Pencil size={14} />
            Edit personal details
          </button>
        </motion.section>

        {/* Personal information */}
        <section className="mt-12">
          <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#A8A29E] mb-5">
            Personal information
          </h3>

          <div className="space-y-5">
            <div className="flex items-start gap-4">
              <Mail size={18} className="text-[#A8A29E] mt-0.5 shrink-0" />
              <div className="min-w-0">
                <p className="text-xs text-[#A8A29E] mb-1">Email address</p>
                <p className="text-sm font-medium break-all">
                  {displayUser?.email || '—'}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <Phone size={18} className="text-[#A8A29E] mt-0.5 shrink-0" />
              <div className="min-w-0">
                <p className="text-xs text-[#A8A29E] mb-1">Phone number</p>
                <p className="text-sm font-medium">
                  {displayUser?.phone || 'Not added yet'}
                </p>
              </div>
            </div>

            {assignedBus && (
              <div className="flex items-start gap-4">
                <Bus size={18} className="text-[#A8A29E] mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs text-[#A8A29E] mb-1">Assigned vehicle</p>
                  <p className="text-sm font-medium">
                    Bus {assignedBus.number}
                  </p>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Preferences */}
        <section className="mt-12">
          <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#A8A29E] mb-3">
            Preferences & support
          </h3>

          <div>
            {menu.map(({ icon: Icon, label, description, onClick }) => (
              <button
                key={label}
                type="button"
                onClick={onClick}
                className="w-full flex items-center gap-4 py-4 border-b border-[#E7E5E4] text-left group"
              >
                <Icon
                  size={18}
                  className="text-[#A8A29E] shrink-0 group-hover:text-[#EA580C] transition-colors"
                />

                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[#44403C]">
                    {label}
                  </p>
                  <p className="text-xs text-[#A8A29E] mt-1">
                    {description}
                  </p>
                </div>

                <ChevronRight
                  size={17}
                  className="text-[#C4C0BB] group-hover:text-[#EA580C] transition-colors"
                />
              </button>
            ))}
          </div>
        </section>

        {/* Sign out */}
        <section className="mt-12">
          <button
            type="button"
            onClick={async () => {
              if (window.confirm('Sign out?')) await logout();
            }}
            className="inline-flex items-center w-full justify-center sm:justify-start gap-2 h-10 sm:h-auto px-4 sm:px-0 rounded-full sm:rounded-none border border-[#e7e5e4] sm:border-0 text-sm font-medium text-[#ea580c] hover:opacity-80 transition-opacity"
          >
            <LogOut size={17} />
            Sign out
          </button>
        </section>
      </div>

      {/* Edit modal */}
      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit profile"
        size="sm"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Full name"
            value={form.name}
            onChange={(e) =>
              setForm((f) => ({ ...f, name: e.target.value }))
            }
            required
          />

          <Input
            label="Phone"
            value={form.phone}
            onChange={(e) =>
              setForm((f) => ({ ...f, phone: e.target.value }))
            }
            placeholder="+91 90000 00000"
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setEditOpen(false)}
            >
              Cancel
            </Button>

            <Button type="submit" disabled={saving}>
              {saving ? 'Saving…' : 'Save changes'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
