import { CheckCircle2, Info, AlertCircle, X } from 'lucide-react';
import { ToastMessage } from '../types';

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export function Toast({ toast, onDismiss }: ToastProps) {
  if (!toast) return null;

  const toneStyles = {
    success: 'bg-slate-900 text-white border-slate-800',
    info: 'bg-slate-900 text-white border-slate-800',
    error: 'bg-rose-900 text-white border-rose-800',
  };

  const Icon =
    toast.tone === 'success'
      ? CheckCircle2
      : toast.tone === 'error'
      ? AlertCircle
      : Info;

  return (
    <div
      className="fixed bottom-5 left-5 z-50 max-w-sm animate-toast-in"
      role="status"
      aria-live="polite"
    >
      <div
        className={`flex items-center gap-3 rounded-lg border px-4 py-3 text-sm shadow-lg ${toneStyles[toast.tone]}`}
      >
        <Icon className="h-4 w-4 shrink-0 text-teal-300" />
        <span className="flex-1 leading-snug">{toast.message}</span>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="بستن پیام"
          className="rounded p-0.5 text-slate-300 hover:text-white focus:outline-none"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
