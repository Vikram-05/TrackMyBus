import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, UserCog, Pencil, Phone, Mail } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import api from '@/lib/api';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Input from '@/components/ui/Input';
import Modal from '@/components/ui/Modal';
import Loader from '@/components/shared/Loader';
import EmptyState from '@/components/shared/EmptyState';
import { listContainer, listItem } from '@/animations/variants';
import { initials } from '@/lib/utils';

const driversApi = {
  list: () => api.get('/drivers').then((r) => {
    const d = r.data.data;
    return Array.isArray(d) ? d : d.items ?? [];
  }),
  create: (payload) => api.post('/drivers', payload).then((r) => r.data.data),
  update: (id, payload) => api.patch(`/drivers/${id}`, payload).then((r) => r.data.data),
};

export default function Drivers() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });

  const { data: drivers = [], isLoading } = useQuery({ queryKey: ['drivers'], queryFn: driversApi.list });

  const createMutation = useMutation({
    mutationFn: driversApi.create,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['drivers'] }); toast.success('Driver created'); closeModal(); },
    onError: (e) => toast.error(e.message),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }) => driversApi.update(id, payload),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['drivers'] }); toast.success('Driver updated'); closeModal(); },
    onError: (e) => toast.error(e.message),
  });

  const closeModal = () => { setOpen(false); setEditing(null); setForm({ name: '', email: '', phone: '', password: '' }); };

  const openCreate = () => { setEditing(null); setOpen(true); };
  const openEdit = (d) => {
    setEditing(d);
    setForm({ name: d.name, email: d.email, phone: d.phone || '', password: '' });
    setOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = { ...form };
    if (editing && !payload.password) delete payload.password;
    if (editing) updateMutation.mutate({ id: editing._id, payload });
    else createMutation.mutate(payload);
  };

  return (
    <div className="min-h-screen bg-[#FAFAF9]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        
        {/* Header - Responsive Stack */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8 sm:mb-10">
          <div>
            <h1 className="text-3xl sm:text-4xl font-light tracking-tight text-slate-900 mb-1 sm:mb-2">Drivers</h1>
            <p className="text-slate-500 text-sm">Manage bus drivers and their assignments</p>
          </div>
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Button variant="secondary" className="flex-1 sm:flex-none !rounded-full px-4 sm:px-5 h-9 text-sm font-medium border-slate-200 text-slate-700 hover:bg-slate-50">
              Reports
            </Button>
            <Button onClick={openCreate} className="flex-1 sm:flex-none !bg-black text-white hover:bg-gray-600 !rounded-full px-4 sm:px-5 h-9 text-sm font-medium inline-flex items-center justify-center gap-2">
              <Plus className="w-3.5 h-3.5" /> Add Driver
            </Button>
          </div>
        </div>

        {isLoading && <div className="py-20"><Loader /></div>}
        
        {!isLoading && drivers.length === 0 && (
          <EmptyState 
            icon={UserCog} 
            title="No drivers yet" 
            description="Add a driver to assign them to a bus."
            action={<Button onClick={openCreate} className="bg-black text-white hover:bg-slate-800 rounded-full mt-4">Add Driver</Button>} 
          />
        )}

        {/* Responsive List */}
        {!isLoading && drivers.length > 0 && (
          <motion.div variants={listContainer} initial="initial" animate="animate" className="flex flex-col">
            
            {/* Desktop Table Header (Hidden on Mobile) */}
            <div className="hidden md:grid grid-cols-12 gap-4 px-4 py-3 border-b border-slate-100 text-xs font-medium text-slate-400 uppercase tracking-wider">
              <div className="col-span-5">Driver</div>
              <div className="col-span-4">Contact</div>
              <div className="col-span-2">Status</div>
              <div className="col-span-1 text-right">Edit</div>
            </div>

            {/* List Items */}
            {drivers.map((d) => (
              <motion.div 
                key={d._id} 
                variants={listItem}
                className="group flex flex-col md:grid md:grid-cols-12 md:gap-4 md:items-center px-4 py-5 md:py-4 border-b border-slate-100 md:border-slate-50 hover:bg-slate-50/50 transition-colors"
              >
                
                {/* Mobile/Tablet Top Row: Avatar + Info + Status */}
                <div className="col-span-5 flex items-start md:items-center justify-between gap-4 mb-3 md:mb-0">
                  <div className="flex items-center gap-3 md:gap-4 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-600 grid place-items-center font-medium text-sm shrink-0">
                      {initials(d.name)}
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-slate-900 truncate text-base md:text-sm">{d.name}</p>
                      <p className="text-xs text-slate-500 truncate flex items-center gap-1.5 mt-0.5">
                        <Mail className="w-3 h-3 shrink-0" /> <span className="truncate">{d.email}</span>
                      </p>
                    </div>
                  </div>
                  
                  {/* Status Badge - Visible on Mobile here, hidden on Desktop (moved to column) */}
                  <div className="md:hidden shrink-0">
                    <Badge tone={d.isActive ? 'success' : 'neutral'} className="rounded-full px-2.5 py-0.5 text-[11px] font-medium bg-transparent border border-slate-200 text-slate-600">
                      <span className={`w-1.5 h-1.5 rounded-full mr-1.5 inline-block ${d.isActive ? 'bg-emerald-500' : 'bg-slate-300'}`}></span>
                      {d.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                </div>

                {/* Mobile Middle Row / Desktop Column: Contact */}
                <div className="col-span-4 text-sm text-slate-600 pl-13 md:pl-0 mb-3 md:mb-0 flex items-center justify-between md:justify-start">
                  <span className="text-xs text-slate-400 md:hidden uppercase tracking-wider font-medium">Contact</span>
                  {d.phone ? (
                    <span className="flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-slate-400" /> {d.phone}
                    </span>
                  ) : (
                    <span className="text-slate-400">—</span>
                  )}
                </div>

                {/* Desktop Only: Status Badge */}
                <div className="col-span-2 hidden md:block">
                  <Badge tone={d.isActive ? 'success' : 'neutral'} className="rounded-full px-2.5 py-0.5 text-[11px] font-medium bg-transparent border border-slate-200 text-slate-600">
                    <span className={`w-1.5 h-1.5 rounded-full mr-1.5 inline-block ${d.isActive ? 'bg-emerald-500' : 'bg-slate-300'}`}></span>
                    {d.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </div>

                {/* Mobile Bottom Row / Desktop Column: Action */}
                <div className="col-span-1 flex justify-end pl-13 md:pl-0 mt-2 md:mt-0 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={() => openEdit(d)} 
                    className="flex items-center justify-center gap-2 w-full md:w-auto px-4 py-2 md:p-1.5 rounded-lg md:rounded-md bg-slate-100 md:bg-transparent hover:bg-slate-200 text-slate-600 md:text-slate-400 md:hover:text-slate-600 transition-colors text-sm font-medium md:font-normal"
                  >
                    <span className="md:hidden">Edit Driver</span>
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>

      {/* Modal - Form fields stack nicely on very small screens */}
      <Modal open={open} onClose={closeModal} title={editing ? 'Edit Driver' : 'Add Driver'} size="md">
        <form onSubmit={handleSubmit} className="space-y-5 sm:space-y-6">
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1.5">Full name</label>
              <Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required className="rounded-lg border-slate-200 h-10" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1.5">Email</label>
              <Input type="email" value={form.email} disabled={!!editing} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} required className="rounded-lg border-slate-200 h-10 disabled:bg-slate-50" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1.5">Phone</label>
              <Input value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} className="rounded-lg border-slate-200 h-10" />
            </div>
            {!editing && (
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1.5">Password</label>
                <Input type="password" value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} placeholder="Min 8 characters" required className="rounded-lg border-slate-200 h-10" />
              </div>
            )}
          </div>
          <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 sm:gap-3 pt-4 border-t border-slate-100">
            <Button type="button" variant="secondary" onClick={closeModal} className="rounded-full px-5 h-10 sm:h-9 text-sm w-full sm:w-auto">Cancel</Button>
            <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending} className="bg-black text-white hover:bg-slate-800 rounded-full px-5 h-10 sm:h-9 text-sm w-full sm:w-auto">
              {editing ? 'Save changes' : 'Create driver'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}