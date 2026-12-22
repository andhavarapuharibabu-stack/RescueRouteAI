import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function ToastContainer() {
  const { toasts, dismissToast } = useApp();
  if (toasts.length === 0) return null;

  const iconMap = {
    success: <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />,
    error: <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />,
    info: <Info className="h-4 w-4 shrink-0 text-sky-400" />,
  };

  const borderMap = {
    success: 'border-emerald-500/40',
    error: 'border-rose-500/40',
    info: 'border-sky-500/40',
  };

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="fixed right-4 bottom-4 z-[2000] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2.5"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`flex items-start gap-2.5 rounded-xl border ${
            borderMap[toast.type] || borderMap.info
          } bg-[#09142b]/95 px-3.5 py-3 text-xs font-medium text-slate-100 shadow-2xl shadow-slate-950/75 backdrop-blur-md animate-page-in`}
        >
          {iconMap[toast.type] || iconMap.info}
          <span className="flex-1 leading-relaxed">{toast.message}</span>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            className="rounded-md p-0.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            aria-label="Dismiss notification"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
