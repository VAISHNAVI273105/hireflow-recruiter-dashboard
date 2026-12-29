import React from 'react';
import { CandidateStatus, InterviewStatus } from '../../types/recruitment';

const CANDIDATE_STATUS_STYLES: Record<
  CandidateStatus,
  { bg: string; text: string; dot: string; border: string }
> = {
  Shortlisted: {
    bg: 'bg-[#16A36A]/[0.09]',
    text: 'text-[#117A4F]',
    dot: 'bg-[#16A36A]',
    border: 'border-[#16A36A]/25',
  },
  'On Hold': {
    bg: 'bg-[#E6A23C]/[0.12]',
    text: 'text-[#9E640E]',
    dot: 'bg-[#E6A23C]',
    border: 'border-[#E6A23C]/30',
  },
  Rejected: {
    bg: 'bg-[#E05260]/[0.09]',
    text: 'text-[#B83240]',
    dot: 'bg-[#E05260]',
    border: 'border-[#E05260]/25',
  },
  Scheduled: {
    bg: 'bg-[#2563EB]/[0.09]',
    text: 'text-[#1D4ED8]',
    dot: 'bg-[#2563EB]',
    border: 'border-[#2563EB]/25',
  },
  New: {
    bg: 'bg-[#85899E]/[0.12]',
    text: 'text-[#4B4F66]',
    dot: 'bg-[#85899E]',
    border: 'border-[#85899E]/25',
  },
};

const INTERVIEW_STATUS_STYLES: Record<
  InterviewStatus,
  { bg: string; text: string; dot: string; border: string }
> = {
  Scheduled: {
    bg: 'bg-[#2563EB]/[0.09]',
    text: 'text-[#1D4ED8]',
    dot: 'bg-[#2563EB]',
    border: 'border-[#2563EB]/25',
  },
  Completed: {
    bg: 'bg-[#16A36A]/[0.09]',
    text: 'text-[#117A4F]',
    dot: 'bg-[#16A36A]',
    border: 'border-[#16A36A]/25',
  },
  Rescheduled: {
    bg: 'bg-[#E6A23C]/[0.12]',
    text: 'text-[#9E640E]',
    dot: 'bg-[#E6A23C]',
    border: 'border-[#E6A23C]/30',
  },
  Cancelled: {
    bg: 'bg-[#E05260]/[0.09]',
    text: 'text-[#B83240]',
    dot: 'bg-[#E05260]',
    border: 'border-[#E05260]/25',
  },
};

export const CandidateStatusBadge: React.FC<{
  status: CandidateStatus;
  size?: 'sm' | 'md';
}> = ({ status, size = 'sm' }) => {
  const s = CANDIDATE_STATUS_STYLES[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold tracking-[-0.01em] whitespace-nowrap transition-colors ${
        size === 'sm' ? 'px-2.5 py-0.5 text-[11.5px]' : 'px-3 py-1 text-xs'
      } ${s.bg} ${s.text} ${s.border}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      {status}
    </span>
  );
};

export const InterviewStatusBadge: React.FC<{ status: InterviewStatus }> = ({ status }) => {
  const s = INTERVIEW_STATUS_STYLES[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11.5px] font-semibold tracking-[-0.01em] whitespace-nowrap ${s.bg} ${s.text} ${s.border}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      {status}
    </span>
  );
};
