import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Users } from 'lucide-react';
import api from '@/lib/api';
import Loader from '@/components/shared/Loader';
import EmptyState from '@/components/shared/EmptyState';
import { initials } from '@/lib/utils';

const childrenApi = {
  list: () =>
    api.get('/parents/me/children').then((r) => {
      const d = r.data.data;
      return Array.isArray(d) ? d : [];
    }),
};

export default function Children() {
  const { data: children = [], isLoading } = useQuery({
    queryKey: ['my-children'],
    queryFn: childrenApi.list,
  });

  return (
    <div className="min-h-[calc(100dvh-3.75rem)] bg-white text-slate-900 pb-24">
      <div className="max-w-2xl mx-auto px-5 md:px-8 pt-7 md:pt-10">
        <div className="flex items-center gap-3 pb-6 border-b border-slate-100">
          <Link
            to="/parent/home"
            className="w-10 h-10 rounded-full border border-slate-200 text-slate-800 hover:bg-slate-50 transition-colors grid place-items-center shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-xl font-normal tracking-tight">My children</h1>
            <p className="text-xs text-slate-400">Students linked to your account</p>
          </div>
        </div>

        {isLoading && <Loader />}

        {!isLoading && children.length === 0 && (
          <div className="py-12">
            <EmptyState
              icon={Users}
              title="No children linked"
              description="Ask your school administrator to link your account to your child."
            />
          </div>
        )}

        <div className="divide-y divide-slate-100">
          {children.map(({ student, relation }) => (
            <div key={student._id} className="py-5 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-11 h-11 rounded-full border border-slate-200 text-slate-900 grid place-items-center text-sm font-medium shrink-0">
                    {initials(student.name)}
                  </div>
                  <div className="min-w-0">
                    <p className="text-base font-medium text-slate-900 truncate">{student.name}</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Grade {student.grade || '—'}
                      {student.rollNumber ? ` · Roll ${student.rollNumber}` : ''}
                    </p>
                  </div>
                </div>
                {relation && <span className="text-xs text-slate-400 shrink-0">{relation}</span>}
              </div>

              <div className="pl-14 flex flex-wrap items-center gap-x-6 gap-y-1 text-xs">
                <span className="text-slate-400">
                  Bus:{' '}
                  <strong className="font-normal text-slate-900">
                    {student.busId?.number ? `Bus ${student.busId.number}` : 'Not assigned'}
                  </strong>
                </span>
                <span className="text-slate-400">
                  Stop:{' '}
                  <strong className="font-normal text-slate-900">
                    {student.stopName || 'Not set'}
                  </strong>
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}