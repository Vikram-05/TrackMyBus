import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { BarChart3, Download, TrendingUp, Users, Bus, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import api from '@/lib/api';
import Loader from '@/components/shared/Loader';
import EmptyState from '@/components/shared/EmptyState';

const reportsApi = {
  summary: () => api.get('/analytics/summary').then((r) => r.data.data),
  attendance: (range) => api.get('/analytics/attendance', { params: { range } }).then((r) => r.data.data ?? []),
};

export default function Reports() {
  const [range, setRange] = useState('7d');
  const [isExporting, setIsExporting] = useState(false);

  const { data: summary, isLoading: loadingSummary } = useQuery({
    queryKey: ['reports-summary'],
    queryFn: reportsApi.summary,
  });

  const { data: attendance = [], isLoading: loadingChart } = useQuery({
    queryKey: ['reports-attendance', range],
    queryFn: () => reportsApi.attendance(range),
  });

  const max = Math.max(1, ...attendance.map((d) => d.count));

  // Export CSV functionality
  const handleExportCSV = async () => {
    try {
      setIsExporting(true);
      
      if (attendance.length === 0) {
        toast.error('No data to export');
        return;
      }

      const headers = ['Date', 'Check-ins'];
      const csvRows = [
        headers.join(','),
        ...attendance.map(row => `${row.date},${row.count}`)
      ];
      const csvString = csvRows.join('\n');

      const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `attendance_report_${range}_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast.success('CSV exported successfully');
    } catch (error) {
      toast.error('Failed to export CSV');
      console.error(error);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAF9]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8 sm:mb-10">
          <div>
            <h1 className="text-3xl sm:text-4xl font-light tracking-tight text-slate-900 mb-1 sm:mb-2">Reports</h1>
            <p className="text-slate-500 text-sm">Attendance trends and fleet performance</p>
          </div>
          <div className="shrink-0">
            <button 
              onClick={handleExportCSV}
              disabled={isExporting || loadingChart}
              className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-4 py-2 bg-black border border-black rounded-full text-sm font-medium text-white hover:bg-slate-800 transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isExporting ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <Download className="w-4 h-4" />
              )}
              {isExporting ? 'Exporting...' : 'Export CSV'}
            </button>
          </div>
        </div>

        {/* Summary Stats - Minimalist Typographic Style */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-10 pb-8 border-b border-slate-100">
          <div>
            <p className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <Bus className="w-3.5 h-3.5" /> Total Buses
            </p>
            <p className="text-3xl font-light text-slate-900">{loadingSummary ? '—' : summary?.totalBuses ?? 0}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5" /> Active Trips
            </p>
            <p className="text-3xl font-light text-slate-900">{loadingSummary ? '—' : summary?.activeTrips ?? 0}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" /> On-time %
            </p>
            <p className="text-3xl font-light text-slate-900">{loadingSummary ? '—' : `${summary?.onTimePercent ?? 0}%`}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" /> Students
            </p>
            <p className="text-3xl font-light text-slate-900">{loadingSummary ? '—' : summary?.totalStudents ?? 0}</p>
          </div>
        </div>

        {/* Chart Section */}
        <div className="bg-white rounded-2xl border border-slate-100 p-5 sm:p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <h3 className="text-lg font-medium text-slate-900">Attendance Check-ins</h3>
              <p className="text-sm text-slate-500 mt-0.5">Student boarding activity over time</p>
            </div>
            
            {/* Minimal Segmented Control */}
            <div className="inline-flex items-center p-1 bg-slate-100/80 rounded-full self-start sm:self-auto">
              {['7d', '14d', '30d'].map((r) => (
                <button
                  key={r}
                  onClick={() => setRange(r)}
                  className={`px-4 py-1 rounded-full text-xs font-medium transition-all duration-200 ${
                    range === r
                      ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-900/5'
                      : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          {loadingChart && <div className="py-12"><Loader /></div>}
          
          {!loadingChart && attendance.length === 0 && (
            <div className="py-12">
              <EmptyState 
                icon={BarChart3} 
                title="No attendance data yet"
                description="Once students start scanning, their check-in history will appear here." 
              />
            </div>
          )}

          {!loadingChart && attendance.length > 0 && (
            <div className="relative">
              {/* Y-axis guides */}
              <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
                <div className="border-t border-slate-100 w-full h-0"></div>
                <div className="border-t border-slate-100 w-full h-0"></div>
                <div className="border-t border-slate-100 w-full h-0"></div>
                <div className="border-t border-slate-200 w-full h-0"></div>
              </div>

              {/* Bars */}
              <div className="relative flex items-end gap-1.5 sm:gap-3 h-48 sm:h-64 pt-6">
                {attendance.map((d, i) => (
                  <div key={d.date} className="flex-1 flex flex-col items-center gap-2 group h-full justify-end">
                    <div className="relative w-full flex justify-center h-full items-end">
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: `${(d.count / max) * 100}%` }}
                        transition={{ delay: i * 0.03, duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
                        className="w-full max-w-[40px] bg-black rounded-t-sm sm:rounded-t-md min-h-[4px] hover:bg-slate-800 transition-colors relative"
                      >
                        {/* Tooltip */}
                        <div className="absolute -top-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 text-white text-[10px] sm:text-xs py-1 px-2 rounded pointer-events-none whitespace-nowrap z-10">
                          {d.count} students
                        </div>
                      </motion.div>
                    </div>
                    <span className="text-[10px] sm:text-xs text-slate-400 font-medium rotate-0">
                      {d.date?.slice(5)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}