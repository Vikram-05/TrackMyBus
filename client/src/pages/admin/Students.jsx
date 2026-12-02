import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Search, X, Link2, QrCode, UserX } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';
import { useDebounce } from '@/hooks/useDebounce';
import { initials } from '@/lib/utils';

const studentsApi = {
  list: (params) =>
    api.get('/students', { params }).then((r) => {
      const d = r.data.data;
      return Array.isArray(d) ? d : d.items ?? [];
    }),
  create: (payload) => api.post('/students', payload).then((r) => r.data.data),
  update: (id, payload) => api.patch(`/students/${id}`, payload).then((r) => r.data.data),
  remove: (id) => api.delete(`/students/${id}`),
  regenerateQr: (id) => api.post(`/students/${id}/qr`).then((r) => r.data.data),
  linkParent: (studentId, payload) =>
    api.post(`/students/${studentId}/parents`, payload).then((r) => r.data.data),
  unlinkParent: (studentId, parentId) =>
    api.delete(`/students/${studentId}/parents/${parentId}`).then((r) => r.data.data),
};

export default function Students() {
  const qc = useQueryClient();

  // Search
  const [search, setSearch] = useState('');
  const debounced = useDebounce(search, 300);

  // Add / Edit Drawer State
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', grade: '', rollNumber: '', busId: '' });

  // Link Parent Drawer State
  const [isLinkDrawerOpen, setIsLinkDrawerOpen] = useState(false);
  const [linkStudent, setLinkStudent] = useState(null);
  const [parentEmail, setParentEmail] = useState('');
  const [relation, setRelation] = useState('MOTHER');
  const [foundParent, setFoundParent] = useState(null);
  const [searching, setSearching] = useState(false);

  // --- Queries ---
  const { data: students = [], isLoading } = useQuery({
    queryKey: ['students'],
    queryFn: () => studentsApi.list(),
  });

  const { data: buses = [] } = useQuery({
    queryKey: ['buses'],
    queryFn: () =>
      api.get('/buses').then((r) => {
        const d = r.data.data;
        return Array.isArray(d) ? d : d.items ?? [];
      }),
  });

  const filtered = useMemo(() => {
    const q = debounced.toLowerCase().trim();
    if (!q) return students;
    return students.filter(
      (s) =>
        s.name?.toLowerCase().includes(q) ||
        s.grade?.toLowerCase().includes(q) ||
        s.rollNumber?.toLowerCase().includes(q)
    );
  }, [students, debounced]);

  // --- Mutations ---
  const createMutation = useMutation({
    mutationFn: (payload) => studentsApi.create(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['students'] });
      toast.success('Student added');
      closeDrawer();
    },
    onError: (e) => toast.error(e.message),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }) => studentsApi.update(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['students'] });
      toast.success('Student updated');
      closeDrawer();
    },
    onError: (e) => toast.error(e.message),
  });

  const deleteMutation = useMutation({
    mutationFn: studentsApi.remove,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['students'] });
      toast.success('Student removed');
    },
    onError: (e) => toast.error(e.message),
  });

  const qrMutation = useMutation({
    mutationFn: studentsApi.regenerateQr,
    onSuccess: (data) => toast.success(`New QR issued: ${data.qrToken.slice(0, 16)}…`),
    onError: (e) => toast.error(e.message),
  });

  const linkMutation = useMutation({
    mutationFn: ({ studentId, parentId, relation }) =>
      studentsApi.linkParent(studentId, { parentId, relation }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['students'] });
      toast.success('Parent linked');
      closeLinkDrawer();
    },
    onError: (e) => toast.error(e.message),
  });

  const unlinkMutation = useMutation({
    mutationFn: ({ studentId, parentId }) => studentsApi.unlinkParent(studentId, parentId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['students'] });
      toast.success('Parent unlinked');
    },
    onError: (e) => toast.error(e.message),
  });

  // --- Helpers ---
  const closeDrawer = () => {
    setIsDrawerOpen(false);
    setEditing(null);
    setForm({ name: '', grade: '', rollNumber: '', busId: '' });
  };

  const openCreate = () => {
    setEditing(null);
    setForm({ name: '', grade: '', rollNumber: '', busId: '' });
    setIsDrawerOpen(true);
  };

  const openEdit = (s) => {
    setEditing(s);
    setForm({
      name: s.name,
      grade: s.grade || '',
      rollNumber: s.rollNumber || '',
      busId: s.busId?._id || s.busId || '',
    });
    setIsDrawerOpen(true);
  };

  const closeLinkDrawer = () => {
    setIsLinkDrawerOpen(false);
    setLinkStudent(null);
    setParentEmail('');
    setRelation('MOTHER');
    setFoundParent(null);
  };

  const openLink = (student) => {
    setLinkStudent(student);
    setParentEmail('');
    setFoundParent(null);
    setRelation('MOTHER');
    setIsLinkDrawerOpen(true);
  };

  const lookupParent = async () => {
    const email = parentEmail.trim().toLowerCase();
    if (!email) return toast.error('Enter an email');
    setSearching(true);
    try {
      const res = await api.get('/parents', { params: { email } });
      const arr = Array.isArray(res.data.data) ? res.data.data : res.data.data?.items ?? [];
      const match = arr.find((p) => p.email?.toLowerCase() === email);
      if (!match) {
        setFoundParent(null);
        toast.error('No parent found with that email. Ask them to register first.');
      } else {
        setFoundParent(match);
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSearching(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editing) updateMutation.mutate({ id: editing._id, payload: form });
    else createMutation.mutate(form);
  };

  const handleLink = () => {
    if (!foundParent) return toast.error('Look up a parent first');
    linkMutation.mutate({
      studentId: linkStudent._id,
      parentId: foundParent._id,
      relation,
    });
  };

  return (
    <div className="min-h-screen bg-[#FAFAF9] text-[#1A1A1A] font-sans pb-20 relative overflow-hidden">
      
      {/* HEADER */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between px-5 lg:px-10 py-6 lg:py-8 border-b border-gray-200 gap-4">
        <div>
          <h1 className="text-[32px] font-light tracking-tight mb-1">Students</h1>
          <p className="text-[13px] text-gray-500 font-medium">Manage student records and parent links</p>
        </div>
        <button 
          onClick={openCreate}
          className="flex items-center justify-center gap-2 px-5 py-2 rounded-full bg-black text-white text-[13px] font-medium hover:bg-gray-800 transition-colors w-full sm:w-auto"
        >
          <Plus className="w-4 h-4" /> Add Student
        </button>
      </header>

      {/* SEARCH & CONTENT */}
      <div className="px-5 lg:px-10 py-8 lg:py-10">
        <div className="relative max-w-sm mb-8">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            placeholder="Search by name, grade, roll..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-10 pl-9 pr-3 bg-white border border-gray-200 rounded-md text-[13px] outline-none focus:border-black transition-colors"
          />
        </div>

        {isLoading ? (
          <p className="text-[13px] text-gray-500">Loading students...</p>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-[15px] font-medium text-gray-900 mb-1">No students found</p>
            <p className="text-[13px] text-gray-500 mb-4">{search ? 'Try a different search term.' : 'Add your first student to get started.'}</p>
            {!search && <button onClick={openCreate} className="px-5 py-2 bg-black text-white text-[13px] rounded-full">Add Student</button>}
          </div>
        ) : (
          <div className="w-full">
            {/* DESKTOP TABLE HEADER */}
            <div className="hidden md:grid grid-cols-12 gap-4 pb-3 border-b border-gray-200 text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
              <div className="col-span-3">Student</div>
              <div className="col-span-2">Grade</div>
              <div className="col-span-2">Roll #</div>
              <div className="col-span-2">Bus</div>
              <div className="col-span-1">Parents</div>
              <div className="col-span-2 text-right">Actions</div>
            </div>

            {/* LIST ROWS */}
            {filtered.map((s) => {
              const parentCount = s.parentIds?.length ?? 0;
              return (
                <div key={s._id} className="flex flex-col md:grid md:grid-cols-12 gap-4 py-5 border-b border-gray-100 md:items-center hover:bg-white transition-colors group">
                  
                  {/* Student */}
                  <div className="col-span-3 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-[11px] font-semibold text-gray-600 shrink-0">
                      {initials(s.name)}
                    </div>
                    <div>
                      <p className="font-medium text-[14px] text-black">{s.name}</p>
                    </div>
                  </div>

                  {/* Grade */}
                  <div className="col-span-2 text-[13px] text-gray-600">
                    <span className="md:hidden text-gray-400 mr-2">Grade:</span>
                    {s.grade || '—'}
                  </div>

                  {/* Roll */}
                  <div className="col-span-2 text-[13px] text-gray-600">
                    <span className="md:hidden text-gray-400 mr-2">Roll:</span>
                    {s.rollNumber || '—'}
                  </div>

                  {/* Bus */}
                  <div className="col-span-2 text-[13px]">
                    {s.busId?.number ? (
                      <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-gray-50 border border-gray-200 text-gray-700 font-medium">
                        Bus {s.busId.number.toUpperCase()}
                      </span>
                    ) : (
                      <span className="text-gray-400">Unassigned</span>
                    )}
                  </div>

                  {/* Parents */}
                  <div className="col-span-1 text-[13px]">
                    {parentCount > 0 ? (
                      <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-green-50 text-green-700 text-[10px] font-bold">
                        {parentCount}
                      </span>
                    ) : (
                      <span className="text-gray-400 text-[11px]">None</span>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="col-span-2 flex items-center md:justify-end gap-2 mt-4 md:mt-0 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => openLink(s)} 
                      className="px-3 py-1.5 text-[12px] font-medium text-gray-600 bg-white border border-gray-200 rounded-md hover:text-black hover:border-gray-300 transition-colors flex items-center gap-1.5"
                    >
                      <Link2 className="w-3.5 h-3.5" /> Parents
                    </button>
                    <button 
                      onClick={() => qrMutation.mutate(s._id)} 
                      className="p-1.5 text-gray-400 hover:text-black hover:bg-gray-100 rounded-md transition-colors" 
                      title="Regenerate QR"
                    >
                      <QrCode className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => openEdit(s)} 
                      className="px-3 py-1.5 text-[12px] font-medium text-gray-600 bg-white border border-gray-200 rounded-md hover:text-black hover:border-gray-300 transition-colors"
                    >
                      Edit
                    </button>
                    <button 
                      onClick={() => window.confirm(`Remove ${s.name}?`) && deleteMutation.mutate(s._id)} 
                      className="px-3 py-1.5 text-[12px] font-medium text-red-600 bg-white border border-gray-200 rounded-md hover:bg-red-50 hover:border-red-200 transition-colors"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ===== ADD/EDIT STUDENT DRAWER ===== */}
      <div className={`fixed inset-0 bg-black/20 backdrop-blur-sm z-40 transition-opacity ${isDrawerOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} onClick={closeDrawer} />
      
      <div className={`fixed top-0 right-0 h-full w-full md:w-[450px] bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out ${isDrawerOpen ? 'translate-x-0' : 'translate-x-full'} flex flex-col`}>
        <div className="flex items-center justify-between px-6 py-6 border-b border-gray-100 shrink-0">
          <h2 className="text-[18px] font-medium">{editing ? 'Edit Student' : 'Add New Student'}</h2>
          <button onClick={closeDrawer} className="p-2 hover:bg-gray-100 rounded-full transition-colors"><X className="w-4 h-4" /></button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto p-6 space-y-5">
            <div>
              <label className="block text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-2">Full Name</label>
              <input required type="text" placeholder="e.g. Aarav Sharma" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full bg-[#FAFAF9] border border-gray-200 rounded-md px-4 py-2.5 text-[13px] outline-none focus:border-black transition-colors" />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-2">Grade</label>
                <input type="text" placeholder="e.g. 4-B" value={form.grade} onChange={(e) => setForm({ ...form, grade: e.target.value })} className="w-full bg-[#FAFAF9] border border-gray-200 rounded-md px-4 py-2.5 text-[13px] outline-none focus:border-black transition-colors" />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-2">Roll Number</label>
                <input type="text" placeholder="e.g. 24" value={form.rollNumber} onChange={(e) => setForm({ ...form, rollNumber: e.target.value })} className="w-full bg-[#FAFAF9] border border-gray-200 rounded-md px-4 py-2.5 text-[13px] outline-none focus:border-black transition-colors" />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-2">Assign Bus</label>
              <select value={form.busId} onChange={(e) => setForm({ ...form, busId: e.target.value })} className="w-full bg-[#FAFAF9] border border-gray-200 rounded-md px-4 py-2.5 text-[13px] outline-none focus:border-black transition-colors">
                <option value="">— Unassigned —</option>
                {buses.map((b) => <option key={b._id} value={b._id}>Bus {b.number.toUpperCase()}</option>)}
              </select>
            </div>
          </div>

          {/* 👇 FIXED: Added pb-24 md:pb-6 */}
          <div className="p-6 pb-24 md:pb-6 border-t border-gray-100 shrink-0 bg-white">
            <button type="submit" disabled={createMutation.isPending || updateMutation.isPending} className="w-full py-3 bg-black text-white rounded-md text-[13px] font-medium hover:bg-gray-800 transition-colors disabled:opacity-50">
              {createMutation.isPending || updateMutation.isPending ? 'Saving...' : (editing ? 'Save Changes' : 'Add Student')}
            </button>
          </div>
        </form>
      </div>

      {/* ===== LINK PARENT DRAWER ===== */}
      <div className={`fixed inset-0 bg-black/20 backdrop-blur-sm z-40 transition-opacity ${isLinkDrawerOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} onClick={closeLinkDrawer} />
      
      <div className={`fixed top-0 right-0 h-full w-full md:w-[450px] bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out ${isLinkDrawerOpen ? 'translate-x-0' : 'translate-x-full'} flex flex-col`}>
        <div className="flex items-center justify-between px-6 py-6 border-b border-gray-100 shrink-0">
          <div>
            <h2 className="text-[18px] font-medium">Manage Parents</h2>
            <p className="text-[12px] text-gray-500">{linkStudent?.name}</p>
          </div>
          <button onClick={closeLinkDrawer} className="p-2 hover:bg-gray-100 rounded-full transition-colors"><X className="w-4 h-4" /></button>
        </div>

        {/* 👇 FIXED: Added pb-32 md:pb-6 to the scrollable area */}
        <div className="flex-1 overflow-y-auto p-6 pb-32 md:pb-6 space-y-6">
          {/* Existing Parents */}
          {linkStudent?.parentIds?.length > 0 && (
            <div>
              <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-3">Currently Linked ({linkStudent.parentIds.length})</p>
              <div className="space-y-2">
                {linkStudent.parentIds.map((p) => {
                  const parent = typeof p === 'string' ? { _id: p, name: p } : p;
                  return (
                    <div key={parent._id} className="flex items-center justify-between gap-3 p-3 bg-[#FAFAF9] border border-gray-200 rounded-md">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-[11px] font-semibold text-gray-600 shrink-0">
                          {initials(parent.name || parent.email || 'P')}
                        </div>
                        <div className="min-w-0">
                          <p className="text-[13px] font-medium truncate">{parent.name || parent.email}</p>
                          {parent.email && <p className="text-[11px] text-gray-500 truncate">{parent.email}</p>}
                        </div>
                      </div>
                      <button
                        onClick={() => window.confirm(`Remove ${parent.name}?`) && unlinkMutation.mutate({ studentId: linkStudent._id, parentId: parent._id })}
                        disabled={unlinkMutation.isPending}
                        className="shrink-0 p-1.5 text-red-500 hover:bg-red-50 rounded-md transition-colors disabled:opacity-50"
                        title="Remove parent"
                      >
                        <UserX className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
              <div className="mt-6 border-t border-gray-100" />
            </div>
          )}

          {/* Lookup New Parent */}
          <div>
            <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-3">Link a New Parent</p>
            <div className="flex gap-2">
              <input
                type="email"
                value={parentEmail}
                onChange={(e) => { setParentEmail(e.target.value); setFoundParent(null); }}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), lookupParent())}
                placeholder="parent@example.com"
                className="flex-1 bg-[#FAFAF9] border border-gray-200 rounded-md px-4 py-2.5 text-[13px] outline-none focus:border-black transition-colors"
              />
              <button type="button" onClick={lookupParent} disabled={searching} className="px-4 py-2.5 bg-gray-100 text-gray-700 rounded-md text-[13px] font-medium hover:bg-gray-200 transition-colors disabled:opacity-50 whitespace-nowrap">
                {searching ? '...' : 'Find'}
              </button>
            </div>
            <p className="text-[11px] text-gray-400 mt-2">The parent must already have an account.</p>
          </div>

          {/* Found Parent */}
          {foundParent && (
            <div className="p-4 bg-green-50/50 border border-green-100 rounded-md">
              <p className="text-[13px] font-medium text-green-800">{foundParent.name}</p>
              <p className="text-[11px] text-green-600 mb-3">{foundParent.email}</p>
              
              <label className="block text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-2">Relation</label>
              <div className="grid grid-cols-3 gap-2 mb-4">
                {['FATHER', 'MOTHER', 'GUARDIAN'].map((r) => (
                  <button key={r} type="button" onClick={() => setRelation(r)} className={`py-1.5 rounded text-[11px] font-medium border transition-colors ${relation === r ? 'bg-green-600 text-white border-green-600' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
                    {r.charAt(0) + r.slice(1).toLowerCase()}
                  </button>
                ))}
              </div>
              
              <button type="button" onClick={handleLink} disabled={linkMutation.isPending} className="w-full py-2 bg-green-600 text-white rounded-md text-[13px] font-medium hover:bg-green-700 transition-colors disabled:opacity-50">
                {linkMutation.isPending ? 'Linking...' : 'Link Parent'}
              </button>
            </div>
          )}
        </div>
      </div>

    </div>
  );
}