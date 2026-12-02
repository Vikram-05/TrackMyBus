import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ClipboardList, Clock, CheckCircle2, ChevronRight, Users } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '@/lib/api';
import Loader from '@/components/shared/Loader';
import EmptyState from '@/components/shared/EmptyState';
import { listContainer, listItem } from '@/animations/variants';
import { formatTime, formatDate } from '@/lib/utils';

const tripsApi = {
  list: (params) => api.get('/trips', { params }).then((r) => {
    const d = r.data.data;
    return Array.isArray(d) ? d : d.items ?? [];
  }),
  active: () => api.get('/trips/active').then((r) => r.data.data ?? []),
};

const STATUS_TONE = {
  ACTIVE: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  ENDED: 'bg-slate-100 text-slate-700 ring-slate-600/20',
  NOT_STARTED: 'bg-amber-50 text-amber-700 ring-amber-600/20',
};

export default function Trips() {
  const [tab, setTab] = useState('active');

  const { data: active = [], isLoading: loadingActive } = useQuery({
    queryKey: ['trips-active'],
    queryFn: tripsApi.active,
    refetchInterval: 15_000,
  });

  const { data: all = [], isLoading: loadingAll } = useQuery({
    queryKey: ['trips-all'],
    queryFn: () => tripsApi.list({ limit: 50 }),
    enabled: tab === 'all',
  });

  const trips = tab === 'active' ? active : all;
  const loading = tab === 'active' ? loadingActive : loadingAll;

  return (
    <div className="min-h-screen bg-[#FAFAF9]">
      <div className="max-w-[1000px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-medium tracking-tight text-slate-900 mb-1">Trips</h1>
          <p className="text-slate-500 text-sm">Track all bus trips and their status in real time</p>
        </div>

        {/* Minimal Segmented Control (Tabs) */}
        <div className="inline-flex items-center p-1 bg-slate-100/80 rounded-full mb-6 sm:mb-8">
          {[
            { k: 'active', l: `Active (${active.length})` },
            { k: 'all', l: 'All trips' },
          ].map(({ k, l }) => (
            <button
              key={k}
              onClick={() => setTab(k)}
              className={`px-4 py-1 rounded-full text-xs sm:text-sm font-medium transition-all duration-200 ${
                tab === k
                  ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-900/5'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {l}
            </button>
          ))}
        </div>

        {loading && <div className="py-20"><Loader /></div>}
        
        {!loading && trips.length === 0 && (
          <EmptyState 
            icon={ClipboardList} 
            title={tab === 'active' ? 'No active trips' : 'No trips yet'}
            description={tab === 'active' ? 'Active trips will show up here in real time.' : 'Trips will appear here once drivers start them.'} 
          />
        )}

        {/* Responsive List */}
        {!loading && trips.length > 0 && (
          <motion.div variants={listContainer} initial="initial" animate="animate" className="flex flex-col">
            
            {/* Desktop Table Header (Hidden on Mobile) */}
            <div className="hidden md:grid grid-cols-12 gap-4 px-3 py-2 border-b border-slate-100 text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
              <div className="col-span-5">Trip & Route</div>
              <div className="col-span-3 text-center">Occupancy</div>
              <div className="col-span-4 text-right">Timing</div>
            </div>

            {trips.map((trip) => (
              <motion.div 
                key={trip._id} 
                variants={listItem}
                className="group flex flex-col md:grid md:grid-cols-12 md:gap-4 md:items-center py-3.5 md:py-3 border-b border-slate-100 hover:bg-slate-50/50 transition-colors px-3 -mx-3 rounded-lg"
              >
                
                {/* Mobile: Top Row (Identity + Status) */}
                <div className="col-span-5 flex items-start md:items-center justify-between gap-4 mb-2.5 md:mb-0">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <h3 className="text-base md:text-sm font-semibold text-slate-900 leading-tight truncate">
                        Bus {trip.busId?.number || trip.bus?.number || '—'}
                      </h3>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold tracking-wide uppercase ring-1 ring-inset ${STATUS_TONE[trip.status] || 'bg-slate-100 text-slate-600 ring-slate-200'}`}>
                        {trip.status.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="text-xs md:text-sm text-slate-500 truncate">
                      {trip.driverId?.name || trip.driver?.name || 'No driver'} 
                      <span className="text-slate-300 mx-1">·</span> 
                      {trip.routeId?.name || trip.route?.name || 'No route'}
                    </p>
                  </div>
                </div>

                {/* Mobile: Middle Row / Desktop: Center Column (Occupancy) */}
                <div className="col-span-3 flex items-center justify-between md:justify-center text-xs md:text-sm text-slate-600 mb-2 md:mb-0">
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider md:hidden">Occupancy</span>
                  <div className="flex items-center gap-1.5 bg-slate-50 md:bg-transparent px-2 py-1 md:p-0 rounded-md">
                    <Users className="w-3.5 h-3.5 text-slate-400 md:hidden" />
                    <CheckCircle2 className="w-4 h-4 text-slate-400 hidden md:block" />
                    <span className="font-medium text-slate-900">{trip.boardedCount ?? 0}</span>
                    <span className="text-slate-400">/ {trip.expectedCount ?? trip.expected ?? 0}</span>
                  </div>
                </div>

                {/* Mobile: Bottom Row / Desktop: Right Column (Timing) */}
                <div className="col-span-4 flex items-center justify-between md:justify-end text-xs md:text-sm text-slate-500">
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider md:hidden">Started</span>
                  <div className="flex items-center gap-2 md:gap-3">
                    <div className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span className="font-mono">{trip.startedAt ? formatTime(trip.startedAt) : '—'}</span>
                    </div>
                    <span className="text-[11px] text-slate-400 border-l border-slate-200 pl-2">
                      {trip.startedAt ? formatDate(trip.startedAt) : ''}
                    </span>
                    <ChevronRight className="w-4 h-4 text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity hidden md:block ml-1" />
                  </div>
                </div>

              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}