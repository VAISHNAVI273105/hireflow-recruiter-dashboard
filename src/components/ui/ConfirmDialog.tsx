import React, { useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { useHireFlow } from '../../context/HireFlowContext';

export const ConfirmDialog: React.FC = () => {
  const { confirmDialog, closeConfirmation } = useHireFlow();

  useEffect(() => {
    if (!confirmDialog?.isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeConfirmation();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirmDialog, closeConfirmation]);

  if (!confirmDialog?.isOpen) return null;

  const isDanger = confirmDialog.variant !== 'primary';

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-[#171B2D]/45 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="animate-hf-modal w-full max-w-md rounded-2xl border border-[#E2E5F0] bg-white p-6 shadow-popover">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                isDanger ? 'bg-[#E05260]/10 text-[#E05260]' : 'bg-[#635BDB]/10 text-[#635BDB]'
              }`}
            >
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h3 id="confirm-dialog-title" className="text-base font-semibold text-[#202338]">
                {confirmDialog.title}
              </h3>
              <p className="mt-1.5 text-sm text-[#85899E] leading-relaxed">
                {confirmDialog.description}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeConfirmation}
            className="rounded-lg p-1.5 text-[#85899E] hover:bg-[#F7F8FC] hover:text-[#202338] transition-colors"
            aria-label="Close dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={closeConfirmation}
            className="rounded-xl border border-[#E2E5F0] bg-white px-4 py-2 text-sm font-medium text-[#202338] hover:bg-[#F7F8FC] transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              confirmDialog.onConfirm();
              closeConfirmation();
            }}
            className={`rounded-xl px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors ${
              isDanger
                ? 'bg-[#E05260] hover:bg-[#C9414E]'
                : 'bg-[#635BDB] hover:bg-[#524AC8]'
            }`}
          >
            {confirmDialog.confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
