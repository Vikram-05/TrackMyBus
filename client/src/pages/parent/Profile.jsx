
import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  Shield,
  Bell,
  HelpCircle,
  LogOut,
  Pencil,
  UserRound,
  Mail,
  Phone,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Modal from '@/components/ui/Modal';
import { useAuth } from '@/hooks/useAuth';
import { useAuthStore } from '@/store/auth.store';
import { initials } from '@/lib/utils';
import api from '@/lib/api';

export default function Profile() {
  const navigate = useNavigate();

  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const { logout } = useAuth();

  const [editOpen, setEditOpen] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm({
      name: user?.name || '',
      phone: user?.phone || '',
    });
  }, [user?.name, user?.phone]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const { data } = await api.patch('/users/me', form);
      setUser(data.data.user ?? { ...user, ...form });
      toast.success('Profile updated');
      setEditOpen(false);
    } catch (err) {
      toast.error(err.message || 'Unable to update profile');
    } finally {
      setSaving(false);
    }
  };

  const menu = [
    {
      icon: Bell,
      label: 'Notification preferences',
      description: 'Manage your alerts and updates',
      onClick: () => toast.info('Coming soon'),
    },
    {
      icon: Shield,
      label: 'Privacy & security',
      description: 'Manage your account security',
      onClick: () => toast.info('Coming soon'),
    },
    {
      icon: HelpCircle,
      label: 'Help & support',
      description: 'Get assistance with BusTrack',
      onClick: () => toast.info('Coming soon'),
    },
  ];

  return (
    <div className="min-h-[calc(100dvh-3.75rem)] bg-white text-[#1c1917] pb-24 sm:pb-28">
      <div className="w-full max-w-2xl mx-auto px-4 sm:px-6 md:px-8 pt-5 sm:pt-8">

        {/* Back navigation */}

        {/* Page heading */}
        <div className="mb-7 flex items-center  gap-2">
          <ArrowLeft onClick={() => navigate(-1)} className="w-5 h-5 pointer" />
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
            Profile
          </h1>
        </div>

        {/* Profile identity */}
        <div className="flex items-center justify-between gap-4 pb-7 border-b border-[#e7e5e4]">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-14 h-14 rounded-full bg-[#fff7ed] text-[#ea580c] grid place-items-center text-base font-semibold uppercase shrink-0">
              {initials(user?.name || 'Parent')}
            </div>

            <div className="min-w-0">
              <h2 className="text-lg font-semibold tracking-tight truncate capitalize">
                {user?.name || 'Parent'}
              </h2>
              <p className="text-xs text-[#a8a29e] mt-1">
                Parent account
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setForm({
                name: user?.name || '',
                phone: user?.phone || '',
              });
              setEditOpen(true);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#78716c] hover:text-[#0f766e] transition-colors shrink-0"
          >
            <Pencil className="w-3.5 h-3.5" />
            Edit
          </button>
        </div>

        {/* Personal information */}
        <section className="py-7 border-b border-[#e7e5e4]">
          <div className="flex items-center gap-2 mb-5">
            <UserRound className="w-4 h-4 text-[#78716c]" />
            <h3 className="text-sm font-semibold">
              Personal information
            </h3>
          </div>

          <div className="space-y-5">
            {/* Email */}
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-full bg-[#fafaf9] flex items-center justify-center shrink-0">
                <Mail className="w-4 h-4 text-[#78716c]" />
              </div>

              <div className="min-w-0 flex-1 pt-0.5">
                <p className="text-xs text-[#a8a29e] mb-1">
                  Email address
                </p>
                <p className="text-sm font-medium text-[#292524] break-all">
                  {user?.email || 'Not available'}
                </p>
              </div>
            </div>

            {/* Phone */}
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-full bg-[#fafaf9] flex items-center justify-center shrink-0">
                <Phone className="w-4 h-4 text-[#78716c]" />
              </div>

              <div className="min-w-0 flex-1 pt-0.5">
                <p className="text-xs text-[#a8a29e] mb-1">
                  Phone number
                </p>
                <p className="text-sm font-medium text-[#292524] tabular-nums">
                  {user?.phone || 'Not added'}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Preferences and support */}
        <section className="pt-7">
          <h3 className="text-sm font-semibold mb-3">
            Preferences & support
          </h3>

          <div className="divide-y divide-[#f0eeec] border-y border-[#f0eeec]">
            {menu.map(({ icon: Icon, label, description, onClick }) => (
              <button
                key={label}
                type="button"
                onClick={onClick}
                className="w-full py-4 flex items-center justify-between gap-3 text-left group"
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className="w-4 h-4 text-[#78716c] shrink-0 group-hover:text-[#0f766e] transition-colors" />

                  <span className="min-w-0">
                    <span className="block text-sm font-medium text-[#292524]">
                      {label}
                    </span>
                    <span className="block text-xs text-[#a8a29e] mt-0.5">
                      {description}
                    </span>
                  </span>
                </span>

                <ChevronRight className="w-4 h-4 text-[#c4c0bb] shrink-0" />
              </button>
            ))}
          </div>
        </section>

        {/* Sign out */}
        <div className="pt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <button
            type="button"
            onClick={async () => {
              if (window.confirm('Sign out?')) await logout();
            }}
            className="inline-flex items-center justify-center sm:justify-start gap-2 h-10 sm:h-auto px-4 sm:px-0 rounded-full sm:rounded-none border border-[#e7e5e4] sm:border-0 text-sm font-medium text-[#ea580c] hover:opacity-80 transition-opacity"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign out</span>
          </button>

          <span className="text-xs text-[#a8a29e] text-center sm:text-right">
            BusTrack · v1.0.0
          </span>
        </div>
      </div>

      {/* Edit profile modal */}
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

          <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              className="w-full sm:w-auto"
              onClick={() => setEditOpen(false)}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              className="w-full sm:w-auto"
              disabled={saving}
            >
              {saving ? 'Saving…' : 'Save changes'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
