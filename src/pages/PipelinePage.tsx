import React, { useMemo, useState } from 'react';
import {
  Briefcase,
  Building2,
  Calendar,
  GripVertical,
  IndianRupee,
  MapPin,
  Plus,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { useHireFlow } from '../context/HireFlowContext';
import { CandidateStatus } from '../types/recruitment';
import { Avatar } from '../components/ui/Avatar';
import { CandidateStatusBadge } from '../components/ui/StatusBadge';
import { formatExperience } from '../utils/formatters';

const PIPELINE_COLUMNS: {
  status: CandidateStatus;
  title: string;
  description: string;
  accent: string;
  headerBg: string;
}[] = [
  {
    status: 'Shortlisted',
    title: 'Shortlisted',
    description: 'Cleared initial screening',
    accent: '#16A36A',
    headerBg: 'bg-[#16A36A]/[0.08]',
  },
  {
    status: 'Scheduled',
    title: 'Scheduled',
    description: 'In active interview loops',
    accent: '#2563EB',
    headerBg: 'bg-[#2563EB]/[0.08]',
  },
  {
    status: 'On Hold',
    title: 'On Hold',
    description: 'Paused / awaiting sign-off',
    accent: '#E6A23C',
    headerBg: 'bg-[#E6A23C]/[0.10]',
  },
  {
    status: 'Rejected',
    title: 'Rejected',
    description: 'Archived from active role',
    accent: '#E05260',
    headerBg: 'bg-[#E05260]/[0.08]',
  },
];

export const PipelinePage: React.FC = () => {
  const {
    candidates,
    updateCandidateStatus,
    openCandidateProfile,
    openCandidateForm,
    openScheduleModal,
  } = useHireFlow();

  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverStatus, setDragOverStatus] = useState<CandidateStatus | null>(null);
  const [boardSearch, setBoardSearch] = useState('');

  const filteredPool = useMemo(() => {
    const q = boardSearch.trim().toLowerCase();
    if (!q) return candidates;
    return candidates.filter(
      (c) =>
        c.fullName.toLowerCase().includes(q) ||
        c.currentCompany.toLowerCase().includes(q) ||
        c.currentDesignation.toLowerCase().includes(q) ||
        c.currentLocation.toLowerCase().includes(q)
    );
  }, [candidates, boardSearch]);

  const newApplicants = useMemo(
    () => filteredPool.filter((c) => c.status === 'New'),
    [filteredPool]
  );

  const handleDrop = (targetStatus: CandidateStatus) => {
    if (draggedId) {
      const target = candidates.find((c) => c.id === draggedId);
      if (target && target.status !== targetStatus) {
        updateCandidateStatus(draggedId, targetStatus);
      }
    }
    setDraggedId(null);
    setDragOverStatus(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-[#202338]">
            Hiring Pipeline
          </h1>
          <p className="mt-1 text-sm text-[#6E738A]">
            Drag candidate cards across stages or use the quick stage selector to update status instantly.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#85899E]" />
            <input
              type="text"
              value={boardSearch}
              onChange={(e) => setBoardSearch(e.target.value)}
              placeholder="Filter pipeline cards..."
              className="w-full rounded-xl border border-[#E2E5F0] bg-white py-2 pl-8 pr-8 text-xs sm:text-[13px] text-[#202338] placeholder:text-[#85899E] focus:border-[#635BDB] focus:outline-none focus:ring-2 focus:ring-[#635BDB]/15"
            />
            {boardSearch && (
              <button
                type="button"
                onClick={() => setBoardSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#85899E] hover:text-[#202338]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => openCandidateForm(null)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#635BDB] px-4 py-2 text-xs sm:text-[13px] font-semibold text-white shadow-sm hover:bg-[#524AC8] transition-colors"
          >
            <Plus className="h-4 w-4" />
            Add Candidate
          </button>
        </div>
      </div>

      {/* New Inbox Triage Strip */}
      {newApplicants.length > 0 && (
        <section className="rounded-2xl border border-[#E6E8F2] bg-white p-4 shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#635BDB]" />
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#202338]">
                New Applications Awaiting Triage ({newApplicants.length})
              </h2>
            </div>
            <span className="text-[11px] text-[#6E738A]">
              Drag into any column or shortlist immediately
            </span>
          </div>

          <div className="flex gap-3 overflow-x-auto pb-1">
            {newApplicants.map((cand) => (
              <div
                key={cand.id}
                draggable
                onDragStart={() => setDraggedId(cand.id)}
                onDragEnd={() => {
                  setDraggedId(null);
                  setDragOverStatus(null);
                }}
                className="flex min-w-[268px] items-center justify-between gap-3 rounded-xl border border-[#E6E8F2] bg-[#F7F8FC] p-3 cursor-grab active:cursor-grabbing hover:border-[#635BDB]/35 transition-colors"
              >
                <button
                  type="button"
                  onClick={() => openCandidateProfile(cand.id)}
                  className="flex items-center gap-2.5 text-left min-w-0"
                >
                  <Avatar name={cand.fullName} color={cand.avatarColor} size="xs" />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-[#202338] hover:text-[#635BDB]">
                      {cand.fullName}
                    </p>
                    <p className="truncate text-[11px] text-[#6E738A]">
                      {cand.currentDesignation} • {cand.currentCompany}
                    </p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => updateCandidateStatus(cand.id, 'Shortlisted')}
                  className="shrink-0 rounded-lg bg-[#16A36A]/10 px-2.5 py-1 text-[11px] font-semibold text-[#117A4F] hover:bg-[#16A36A]/20 transition-colors"
                >
                  Shortlist
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 4-Column Kanban Board */}
      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
        {PIPELINE_COLUMNS.map((col) => {
          const items = filteredPool.filter((c) => c.status === col.status);
          const isDropTarget = dragOverStatus === col.status;

          return (
            <div
              key={col.status}
              onDragOver={(e) => {
                e.preventDefault();
                if (dragOverStatus !== col.status) setDragOverStatus(col.status);
              }}
              onDragLeave={() => setDragOverStatus(null)}
              onDrop={(e) => {
                e.preventDefault();
                handleDrop(col.status);
              }}
              className={`flex flex-col rounded-2xl border bg-[#F1F3F9]/85 p-3 min-h-[480px] transition-all ${
                isDropTarget
                  ? 'border-[#635BDB] ring-2 ring-[#635BDB]/20 bg-[#EEF0FF]/60'
                  : 'border-[#E4E7F2]'
              }`}
            >
              {/* Column Header */}
              <div
                className={`mb-3 flex items-center justify-between rounded-xl px-3.5 py-2.5 ${col.headerBg}`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: col.accent }}
                    />
                    <h2 className="text-sm font-bold text-[#202338]">{col.title}</h2>
                  </div>
                  <p className="mt-0.5 text-[11px] text-[#6E738A]">{col.description}</p>
                </div>
                <span className="flex h-6 min-w-[24px] items-center justify-center rounded-full bg-white px-2 text-xs font-bold text-[#202338] shadow-sm tabular-nums">
                  {items.length}
                </span>
              </div>

              {/* Cards */}
              <div className="flex-1 space-y-3">
                {items.length === 0 ? (
                  <div className="flex h-36 items-center justify-center rounded-xl border border-dashed border-[#D3D7E8] bg-white/60 px-4 text-center text-xs text-[#6E738A]">
                    Drop candidates here to mark as {col.title}
                  </div>
                ) : (
                  items.map((cand) => (
                    <article
                      key={cand.id}
                      draggable
                      onDragStart={() => setDraggedId(cand.id)}
                      onDragEnd={() => {
                        setDraggedId(null);
                        setDragOverStatus(null);
                      }}
                      className={`group rounded-2xl border border-[#E6E8F2] bg-white p-4 shadow-card hover:shadow-card-hover hover:border-[#635BDB]/35 transition-all cursor-grab active:cursor-grabbing ${
                        draggedId === cand.id ? 'opacity-50 scale-[0.98]' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => openCandidateProfile(cand.id)}
                          className="flex items-center gap-2.5 text-left min-w-0"
                        >
                          <Avatar
                            name={cand.fullName}
                            color={cand.avatarColor}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <h3 className="truncate text-[13.5px] font-bold text-[#202338] group-hover:text-[#635BDB] transition-colors">
                              {cand.fullName}
                            </h3>
                            <p className="truncate text-xs text-[#52566B]">
                              {cand.currentDesignation}
                            </p>
                          </div>
                        </button>
                        <GripVertical className="h-4 w-4 text-[#85899E]/45 group-hover:text-[#635BDB] shrink-0 transition-colors" />
                      </div>

                      <div className="mt-3 space-y-1.5 text-xs text-[#52566B]">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 min-w-0">
                            <Building2 className="h-3.5 w-3.5 text-[#85899E] shrink-0" />
                            <span className="truncate font-medium text-[#202338]">
                              {cand.currentCompany}
                            </span>
                          </span>
                          <CandidateStatusBadge status={cand.status} />
                        </div>

                        <div className="flex items-center justify-between gap-2 text-[11.5px]">
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Briefcase className="h-3.5 w-3.5 text-[#85899E]" />
                            {formatExperience(cand.totalExperience)}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[#6E738A]">
                            <MapPin className="h-3.5 w-3.5" />
                            {cand.currentLocation}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-2 text-[11.5px] text-[#6E738A]">
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <IndianRupee className="h-3 w-3 text-[#16A36A]" />
                            {cand.currentCTC}L → {cand.expectedCTC}L
                          </span>
                          <span className="rounded bg-[#F7F8FC] border border-[#E6E8F2] px-1.5 py-0.5 text-[10.5px] font-medium">
                            {cand.noticePeriod}
                          </span>
                        </div>
                      </div>

                      <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-[#F2F3F8] pt-3">
                        <select
                          aria-label={`Move ${cand.fullName} to stage`}
                          value={cand.status}
                          onChange={(e) =>
                            updateCandidateStatus(
                              cand.id,
                              e.target.value as CandidateStatus
                            )
                          }
                          className="rounded-lg border border-[#E2E5F0] bg-[#F7F8FC] px-2 py-1 text-[11px] font-semibold text-[#202338] focus:border-[#635BDB] focus:outline-none"
                        >
                          <option value="Shortlisted">Shortlisted</option>
                          <option value="Scheduled">Scheduled</option>
                          <option value="On Hold">On Hold</option>
                          <option value="Rejected">Rejected</option>
                          <option value="New">New</option>
                        </select>

                        <button
                          type="button"
                          onClick={() => openScheduleModal(cand.id)}
                          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-[#635BDB] hover:bg-[#EEF0FF] transition-colors"
                          title="Schedule interview"
                        >
                          <Calendar className="h-3 w-3" />
                          Schedule
                        </button>
                      </div>
                    </article>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
};
