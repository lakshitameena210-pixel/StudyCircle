import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useStudyCircle } from '../context/StudyCircleContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useStudyCircle();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.type === 'error'
            ? AlertCircle
            : toast.type === 'info'
            ? Info
            : CheckCircle2;
        const style =
          toast.type === 'error'
            ? 'border-rose-200 bg-white text-slate-900'
            : toast.type === 'info'
            ? 'border-slate-200 bg-white text-slate-900'
            : 'border-indigo-200 bg-white text-slate-900';
        const iconColor =
          toast.type === 'error'
            ? 'text-rose-600'
            : toast.type === 'info'
            ? 'text-slate-600'
            : 'text-indigo-600';

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 px-4 py-3 rounded-xl border shadow-md ${style}`}
          >
            <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${iconColor}`} />
            <p className="text-sm font-medium flex-1 leading-snug">{toast.message}</p>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="text-slate-400 hover:text-slate-700 p-0.5 rounded"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
