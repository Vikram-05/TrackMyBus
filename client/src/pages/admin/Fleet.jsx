import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, X } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';

// --- FIXED API MAPPER ---
const fleetApi = {
  list: () =>
    api.get('/buses').then((r) => {
      const d = r.data.data;
      // If backend returns paginated data { items: [...] }, return items
      if (d && Array.isArray(d.items)) return d.items;
      // Otherwise, if it already returns an array, return it
      if (Array.isArray(d)) return d;
      return [];
    }),
};

export default function Fleet() {
  const queryClient = useQueryClient();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  
  const [formData, setFormData] = useState({
    number: '',
    capacity: 40,
    routeId: '',
    driverId: ''
  });

  const { data: buses = [], isLoading } = useQuery({ 
    queryKey: ['buses'], 
    queryFn: fleetApi.list 
  });

  const { data: routes = [] } = useQuery({
    queryKey: ['routes'],
    queryFn: () => api.get('/routes').then(r => {
      const d = r.data.data;
      return Array.isArray(d) ? d : d?.items || [];
    })
  });

  const { data: drivers = [] } = useQuery({
    queryKey: ['drivers'],
    queryFn: () => api.get('/drivers').then(r => {
      const d = r.data.data;
      return Array.isArray(d) ? d : d?.items || [];
    })
  });

  const createMutation = useMutation({
    mutationFn: (newBus) => api.post('/buses', newBus),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['buses'] });
      toast.success('Bus added successfully');
      setIsDrawerOpen(false);
      setFormData({ number: '', capacity: 40, routeId: '', driverId: '' });
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to add bus');
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    createMutation.mutate(formData);
  };

  return (
    <div className="min-h-screen bg-[#FAFAF9] text-[#1A1A1A] font-sans pb-20 relative overflow-hidden">
      
      {/* HEADER */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between px-5 lg:px-10 py-6 lg:py-8 border-b border-gray-200 gap-4">
        <div>
          <h1 className="text-[32px] font-light tracking-tight mb-1">Fleet</h1>
          <p className="text-[13px] text-gray-500 font-medium">Manage all school buses</p>
        </div>
        <button 
          onClick={() => setIsDrawerOpen(true)}
          className="flex items-center justify-center gap-2 px-5 py-2 rounded-full bg-black text-white text-[13px] font-medium hover:bg-gray-800 transition-colors w-full sm:w-auto"
        >
          <Plus className="w-4 h-4" /> Add Bus
        </button>
      </header>

      {/* MAIN CONTENT */}
      <div className="px-5 lg:px-10 py-8 lg:py-10 ">
        {isLoading ? (
          <p className="text-[13px] text-gray-500">Loading fleet...</p>
        ) : buses.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-[15px] font-medium text-gray-900 mb-1">No buses yet</p>
            <p className="text-[13px] text-gray-500 mb-4">Add your first bus to start tracking.</p>
            <button onClick={() => setIsDrawerOpen(true)} className="px-5 py-2 bg-black text-white text-[13px] rounded-full">Add Bus</button>
          </div>
        ) : (
          <>
            {/* DESKTOP TABLE */}
            <div className="hidden md:block w-full text-[13px]">
              <div className="grid grid-cols-12 gap-4 pb-3 border-b border-gray-200 text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                <div className="col-span-3">Bus</div>
                <div className="col-span-3">Driver</div>
                <div className="col-span-3">Route</div>
                <div className="col-span-1">Capacity</div>
                <div className="col-span-2">Status</div>
              </div>
              
              {buses.map((bus) => (
                <div key={bus._id} className=" grid grid-cols-12 gap-4 py-4  border-b border-gray-100 items-center hover:bg-white transition-colors cursor-pointer ">
                  <div className="col-span-3">
                    <p className="font-medium text-black">Bus {bus.number}</p>
                    <p className="text-[11px] text-gray-500">{bus.model || 'Tata Starbus'}</p>
                  </div>
                  <div className="col-span-3">{bus.driverId?.name || 'Unassigned'}</div>
                  <div className="col-span-3">{bus.routeId?.name || 'No route'}</div>
                  <div className="col-span-1">{bus.capacity} seats</div>
                  <div className="col-span-2 flex items-center gap-2 text-[11px] font-medium">
                    <div className={`w-2 h-2 rounded-full ${bus.status === 'ACTIVE' ? 'bg-[#FF4500]' : 'bg-gray-300'}`} />
                    {bus.status || 'IDLE'}
                  </div>
                </div>
              ))}
            </div>

            {/* MOBILE CARDS */}
            <div className="md:hidden space-y-4">
              {buses.map((bus) => (
                <div key={bus._id} className="bg-[#FAFAF9] p-4 rounded-lg border border-gray-200">
                  <div className="flex items-center justify-between mb-3">
                    <p className="font-medium text-black">Bus {bus.number}</p>
                    <div className="flex items-center gap-2 text-[11px] font-medium">
                      <div className={`w-1.5 h-1.5 rounded-full ${bus.status === 'ACTIVE' ? 'bg-[#FF4500]' : 'bg-gray-300'}`} />
                      {bus.status || 'IDLE'}
                    </div>
                  </div>
                  <div className="space-y-2 text-[13px] text-gray-600">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Driver</span>
                      <span>{bus.driverId?.name || 'Unassigned'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Route</span>
                      <span>{bus.routeId?.name || 'No route'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Capacity</span>
                      <span>{bus.capacity} seats</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* ADD BUS DRAWER */}
      <div 
        className={`fixed inset-0 bg-black/20 backdrop-blur-sm z-40 transition-opacity ${isDrawerOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={() => setIsDrawerOpen(false)}
      />
      
      <div 
        className={`fixed top-0 right-0 h-full w-full md:w-[400px] bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out ${isDrawerOpen ? 'translate-x-0' : 'translate-x-full'}`}
      >
        <div className="flex items-center justify-between px-6 py-6 border-b border-gray-100">
          <h2 className="text-lg font-medium">Add New Bus</h2>
          <button onClick={() => setIsDrawerOpen(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div>
            <label className="block text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-2">Bus Number</label>
            <input 
              required
              type="text" 
              placeholder="e.g. TS07UB1234"
              value={formData.number}
              onChange={(e) => setFormData({ ...formData, number: e.target.value })}
              className="w-full bg-[#FAFAF9] border border-gray-200 rounded-md px-4 py-2.5 text-[13px] outline-none focus:border-black transition-colors"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-2">Capacity</label>
            <input 
              required
              type="number" 
              min="1"
              max="100"
              value={formData.capacity}
              onChange={(e) => setFormData({ ...formData, capacity: Number(e.target.value) })}
              className="w-full bg-[#FAFAF9] border border-gray-200 rounded-md px-4 py-2.5 text-[13px] outline-none focus:border-black transition-colors"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-2">Assign Route</label>
            <select 
              value={formData.routeId}
              onChange={(e) => setFormData({ ...formData, routeId: e.target.value })}
              className="w-full bg-[#FAFAF9] border border-gray-200 rounded-md px-4 py-2.5 text-[13px] outline-none focus:border-black transition-colors"
            >
              <option value="">— Select Route —</option>
              {routes.map(r => (
                <option key={r._id} value={r._id}>{r.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-2">Assign Driver</label>
            <select 
              value={formData.driverId}
              onChange={(e) => setFormData({ ...formData, driverId: e.target.value })}
              className="w-full bg-[#FAFAF9] border border-gray-200 rounded-md px-4 py-2.5 text-[13px] outline-none focus:border-black transition-colors"
            >
              <option value="">— Select Driver —</option>
              {drivers.map(d => (
                <option key={d._id} value={d._id}>{d.name}</option>
              ))}
            </select>
          </div>

          <div className="pt-4">
            <button 
              type="submit" 
              disabled={createMutation.isPending}
              className="w-full py-3 bg-black text-white rounded-md text-[13px] font-medium hover:bg-gray-800 transition-colors disabled:opacity-50"
            >
              {createMutation.isPending ? 'Adding...' : 'Add Bus'}
            </button>
          </div>
        </form>
      </div>

    </div>
  );
}