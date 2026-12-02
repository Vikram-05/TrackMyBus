import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, X, MapPin } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';

const routesApi = {
  list: () => api.get('/routes').then((r) => {
    const d = r.data.data;
    return Array.isArray(d) ? d : d.items ?? [];
  }),
  create: (payload) => api.post('/routes', payload).then((r) => r.data.data),
  update: (id, payload) => api.patch(`/routes/${id}`, payload).then((r) => r.data.data),
  remove: (id) => api.delete(`/routes/${id}`),
};

export default function RoutesPage() {
  const qc = useQueryClient();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  
  const [form, setForm] = useState({ 
    name: '', 
    stops: [{ name: '', order: 1, lng: '', lat: '' }] 
  });

  const { data: routes = [], isLoading } = useQuery({
    queryKey: ['routes'],
    queryFn: routesApi.list,
  });

  const createMutation = useMutation({
    mutationFn: routesApi.create,
    onSuccess: () => { 
      qc.invalidateQueries({ queryKey: ['routes'] }); 
      toast.success('Route created'); 
      closeDrawer(); 
    },
    onError: (e) => toast.error(e.message),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }) => routesApi.update(id, payload),
    onSuccess: () => { 
      qc.invalidateQueries({ queryKey: ['routes'] }); 
      toast.success('Route updated'); 
      closeDrawer(); 
    },
    onError: (e) => toast.error(e.message),
  });

  const deleteMutation = useMutation({
    mutationFn: routesApi.remove,
    onSuccess: () => { 
      qc.invalidateQueries({ queryKey: ['routes'] }); 
      toast.success('Route deleted'); 
    },
    onError: (e) => toast.error(e.message),
  });

  const closeDrawer = () => { 
    setIsDrawerOpen(false); 
    setEditing(null); 
    setForm({ name: '', stops: [{ name: '', order: 1, lng: '', lat: '' }] }); 
  };

  const openCreate = () => { 
    setEditing(null); 
    setForm({ name: '', stops: [{ name: '', order: 1, lng: '', lat: '' }] });
    setIsDrawerOpen(true); 
  };

  const openEdit = (r) => {
    setEditing(r);
    setForm({
      name: r.name,
      stops: r.stops.map((s) => ({
        name: s.name,
        order: s.order,
        lng: s.location?.coordinates?.[0] ?? '',
        lat: s.location?.coordinates?.[1] ?? '',
      })),
    });
    setIsDrawerOpen(true);
  };

  const addStop = () => setForm((f) => ({ 
    ...f, 
    stops: [...f.stops, { name: '', order: f.stops.length + 1, lng: '', lat: '' }] 
  }));

  const removeStop = (i) => setForm((f) => ({ 
    ...f, 
    stops: f.stops.filter((_, idx) => idx !== i).map((s, idx) => ({ ...s, order: idx + 1 })) 
  }));

  const updateStop = (i, key, val) => setForm((f) => {
    const stops = [...f.stops];
    stops[i] = { ...stops[i], [key]: val };
    return { ...f, stops };
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      name: form.name,
      stops: form.stops.map((s, i) => ({
        name: s.name,
        order: i + 1,
        location: { type: 'Point', coordinates: [Number(s.lng), Number(s.lat)] },
      })),
    };
    if (editing) updateMutation.mutate({ id: editing._id, payload });
    else createMutation.mutate(payload);
  };

  return (
    <div className="min-h-screen bg-[#FAFAF9] text-[#1A1A1A] font-sans pb-20 relative overflow-hidden">
      
      {/* HEADER */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between px-5 lg:px-10 py-6 lg:py-8 border-b border-gray-200 gap-4">
        <div>
          <h1 className="text-[32px] font-light tracking-tight mb-1">Routes</h1>
          <p className="text-[13px] text-gray-500 font-medium">Manage bus routes and stops</p>
        </div>
        <button 
          onClick={openCreate}
          className="flex items-center justify-center gap-2 px-5 py-2 rounded-full bg-black text-white text-[13px] font-medium hover:bg-gray-800 transition-colors w-full sm:w-auto"
        >
          <Plus className="w-4 h-4" /> Add Route
        </button>
      </header>

      {/* MAIN CONTENT */}
      <div className="px-5 lg:px-10 py-8 lg:py-10">
        {isLoading ? (
          <p className="text-[13px] text-gray-500">Loading routes...</p>
        ) : routes.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-[15px] font-medium text-gray-900 mb-1">No routes yet</p>
            <p className="text-[13px] text-gray-500 mb-4">Create your first route to assign buses and students.</p>
            <button onClick={openCreate} className="px-5 py-2 bg-black text-white text-[13px] rounded-full">Add Route</button>
          </div>
        ) : (
          <div className="w-full">
            {/* DESKTOP TABLE HEADER */}
            <div className="hidden md:grid grid-cols-12 gap-4 pb-3 border-b border-gray-200 text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
              <div className="col-span-4">Route Name</div>
              <div className="col-span-6">Stops</div>
              <div className="col-span-2 text-right">Actions</div>
            </div>

            {/* LIST ROWS */}
            {routes.map((route) => (
              <div key={route._id} className="flex flex-col md:grid md:grid-cols-12 gap-4 py-5 border-b border-gray-100 md:items-center hover:bg-white transition-colors group">
                
                {/* Route Name */}
                <div className="col-span-4 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4 text-gray-500" />
                  </div>
                  <div>
                    <p className="font-medium text-[14px] text-black">{route.name}</p>
                    <p className="text-[11px] text-gray-500">{route.stops?.length || 0} total stops</p>
                  </div>
                </div>

                {/* Stops Preview */}
                <div className="col-span-6">
                  <div className="flex flex-wrap gap-2">
                    {route.stops?.slice(0, 4).map((stop, i) => (
                      <span key={i} className="inline-flex items-center px-2.5 py-1 rounded-md bg-gray-50 border border-gray-200 text-[11px] text-gray-600">
                        <span className="text-gray-400 mr-1.5">{i + 1}.</span> {stop.name}
                      </span>
                    ))}
                    {route.stops?.length > 4 && (
                      <span className="inline-flex items-center px-2 py-1 text-[11px] text-gray-400">
                        +{route.stops.length - 4} more
                      </span>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="col-span-2 flex items-center md:justify-end gap-2 mt-4 md:mt-0 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={() => openEdit(route)} 
                    className="px-3 py-1.5 text-[12px] font-medium text-gray-600 bg-white border border-gray-200 rounded-md hover:text-black hover:border-gray-300 transition-colors"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => window.confirm('Delete this route?') && deleteMutation.mutate(route._id)}
                    className="px-3 py-1.5 text-[12px] font-medium text-red-600 bg-white border border-gray-200 rounded-md hover:bg-red-50 hover:border-red-200 transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* SLIDE-OVER DRAWER */}
      <div 
        className={`fixed inset-0 bg-black/20 backdrop-blur-sm z-40 transition-opacity ${isDrawerOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={closeDrawer}
      />
      
      <div 
        className={`fixed top-0 right-0 h-full w-full md:w-[500px] bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out ${isDrawerOpen ? 'translate-x-0' : 'translate-x-full'} flex flex-col`}
      >
        <div className="flex items-center justify-between px-6 py-6 border-b border-gray-100 shrink-0">
          <h2 className="text-[18px] font-medium">{editing ? 'Edit Route' : 'Add New Route'}</h2>
          <button onClick={closeDrawer} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            <div>
              <label className="block text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-2">Route Name</label>
              <input 
                required
                type="text" 
                placeholder="e.g. Route A - North"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                className="w-full bg-[#FAFAF9] border border-gray-200 rounded-md px-4 py-2.5 text-[13px] outline-none focus:border-black transition-colors"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="block text-[11px] font-semibold text-gray-500 uppercase tracking-wider">Stops</label>
                <button type="button" onClick={addStop} className="text-[12px] font-medium text-black hover:underline">
                  + Add Stop
                </button>
              </div>
              
              <div className="space-y-3">
                {form.stops.map((stop, i) => (
                  <div key={i} className="p-4 bg-[#FAFAF9] border border-gray-200 rounded-md relative">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[12px] font-semibold text-gray-500">Stop {i + 1}</span>
                      {form.stops.length > 1 && (
                        <button type="button" onClick={() => removeStop(i)} className="text-[11px] text-red-500 hover:underline">
                          Remove
                        </button>
                      )}
                    </div>
                    
                    <div className="grid grid-cols-1 gap-3">
                      <input 
                        required
                        placeholder="Stop Name (e.g. Kukatpally)" 
                        value={stop.name} 
                        onChange={(e) => updateStop(i, 'name', e.target.value)}
                        className="w-full bg-white border border-gray-200 rounded-md px-3 py-2 text-[13px] outline-none focus:border-black" 
                      />
                      <div className="grid grid-cols-2 gap-3">
                        <input 
                          required
                          type="number"
                          step="any"
                          placeholder="Longitude (Lng)" 
                          value={stop.lng} 
                          onChange={(e) => updateStop(i, 'lng', e.target.value)}
                          className="w-full bg-white border border-gray-200 rounded-md px-3 py-2 text-[13px] outline-none focus:border-black" 
                        />
                        <input 
                          required
                          type="number"
                          step="any"
                          placeholder="Latitude (Lat)" 
                          value={stop.lat} 
                          onChange={(e) => updateStop(i, 'lat', e.target.value)}
                          className="w-full bg-white border border-gray-200 rounded-md px-3 py-2 text-[13px] outline-none focus:border-black" 
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

                    <div className="p-6 pb-24 md:pb-6 border-t border-gray-100 shrink-0 bg-white">
            <button 
              type="submit" 
              disabled={createMutation.isPending || updateMutation.isPending}
              className="w-full py-3 bg-black text-white rounded-md text-[13px] font-medium hover:bg-gray-800 transition-colors disabled:opacity-50"
            >
              {createMutation.isPending || updateMutation.isPending ? 'Saving...' : (editing ? 'Save Changes' : 'Create Route')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}