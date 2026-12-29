import React from 'react';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { useHireFlow } from '../../context/HireFlowContext';
import { ToastMessage } from '../../types/recruitment';

const VARIANT_CONFIG: Record<
  ToastMessage['variant'],
  { icon: React.ReactNode; border: string; accent: string }
> = {
  success: {
    icon: <CheckCircle2 className="h-4 w-4 text-[#16A36A]" />,
    border: 'border-[#16A36A]/25',
    accent: 'bg-[#16A36A]/10',
  },
  info: {
    icon: <Info className="h-4 w-4 text-[#635BDB]" />,
    border: 'border-[#635BDB]/25',
    accent: 'bg-[#635BDB]/10',
  },
  warning: {
    icon: <AlertTriangle className="h-4 w-4 text-[#E6A23C]" />,
    border: 'border-[#E6A23C]/25',
    accent: 'bg-[#E6A23C]/10',
  },
  error: {
    icon: <XCircle className="h-4 w-4 text-[#E05260]" />,
    border: 'border-[#E05260]/25',
    accent: 'bg-[#E05260]/10',
  },
};

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useHireFlow();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-5 right-5 z-[90] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const cfg = VARIANT_CONFIG[toast.variant];
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 rounded-xl border bg-white p-3.5 shadow-popover transition-all duration-200 ${cfg.border}`}
          >
            <div className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${cfg.accent}`}>
              {cfg.icon}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[#202338]">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 text-xs text-[#85899E] leading-relaxed">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="rounded-lg p-1 text-[#85899E] hover:bg-[#F7F8FC] hover:text-[#202338] transition-colors"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
