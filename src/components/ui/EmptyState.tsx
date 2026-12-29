import React from 'react';

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
}) => {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#D8DCEB] bg-white px-6 py-14 text-center shadow-card">
      <div className="relative flex items-center justify-center">
        <div className="absolute h-20 w-20 rounded-full bg-[#635BDB]/[0.04]" />
        <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl border border-[#635BDB]/15 bg-[#635BDB]/[0.08] text-[#635BDB] shadow-sm">
          {icon}
        </div>
      </div>
      <h3 className="mt-5 text-[15px] font-semibold tracking-tight text-[#202338]">
        {title}
      </h3>
      <p className="mt-1.5 max-w-sm text-xs text-[#6B7088] leading-relaxed">
        {description}
      </p>
      {action && (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          {action}
        </div>
      )}
    </div>
  );
};
