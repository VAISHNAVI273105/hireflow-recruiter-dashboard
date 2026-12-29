import React, { useMemo, useState } from 'react';
import {
  Calendar as CalendarIcon,
  CalendarClock,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Plus,
  RefreshCw,
  Search,
  User,
  Video,
  X,
  XCircle,
} from 'lucide-react';
import { useHireFlow } from '../context/HireFlowContext';
import { Interview } from '../types/recruitment';
import { InterviewStatusBadge } from '../components/ui/StatusBadge';
import { EmptyState } from '../components/ui/EmptyState';
import { formatShortDate, formatTime12h } from '../utils/formatters';

type TabFilter = 'upcoming' | 'all' | 'completed' | 'cancelled';

function toYMD(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const InterviewsPage: React.FC = () => {
  const {
    interviews,
    openScheduleModal,
    updateInterviewStatus,
    openCandidateProfile,
    requestConfirmation,
  } = useHireFlow();

  const todayStr = useMemo(() => toYMD(new Date()), []);
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [tab, setTab] = useState<TabFilter>('upcoming');
  const [searchQuery, setSearchQuery] = useState('');

  const sortedInterviews = useMemo(
    () =>
      [...interviews].sort((a, b) => {
        const cmp = a.date.localeCompare(b.date);
        return cmp !== 0 ? cmp : a.time.localeCompare(b.time);
      }),
    [interviews]
  );

  const visibleInterviews = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sortedInterviews.filter((iv) => {
      if (selectedDate && iv.date !== selectedDate) return false;
      if (q) {
        const match =
          iv.candidateName.toLowerCase().includes(q) ||
          iv.round.toLowerCase().includes(q) ||
          iv.interviewerName.toLowerCase().includes(q) ||
          iv.candidateCompany.toLowerCase().includes(q);
        if (!match) return false;
      }
      if (tab === 'upcoming') {
        return iv.status === 'Scheduled' || iv.status === 'Rescheduled';
      }
      if (tab === 'completed') return iv.status === 'Completed';
      if (tab === 'cancelled') return iv.status === 'Cancelled';
      return true;
    });
  }, [sortedInterviews, selectedDate, tab, searchQuery]);

  const counts = useMemo(
    () => ({
      upcoming: interviews.filter(
        (iv) => iv.status === 'Scheduled' || iv.status === 'Rescheduled'
      ).length,
      completed: interviews.filter((iv) => iv.status === 'Completed').length,
      cancelled: interviews.filter((iv) => iv.status === 'Cancelled').length,
      all: interviews.length,
    }),
    [interviews]
  );

  const calendarDays = useMemo(() => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const firstWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: { dateStr: string | null; dayNum: number | null }[] = [];
    for (let i = 0; i < firstWeekday; i++) {
      cells.push({ dateStr: null, dayNum: null });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(
        2,
        '0'
      )}`;
      cells.push({ dateStr, dayNum: d });
    }
    return cells;
  }, [calendarMonth]);

  const interviewsByDate = useMemo(() => {
    const map: Record<string, Interview[]> = {};
    for (const iv of interviews) {
      if (!map[iv.date]) map[iv.date] = [];
      map[iv.date].push(iv);
    }
    return map;
  }, [interviews]);

  const monthLabel = calendarMonth.toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  });

  const handleCancel = (iv: Interview) => {
    requestConfirmation({
      title: `Cancel interview with ${iv.candidateName}?`,
      description: `This will mark the ${iv.round} on ${formatShortDate(iv.date)} at ${formatTime12h(
        iv.time
      )} as Cancelled.`,
      confirmLabel: 'Cancel Interview',
      variant: 'danger',
      onConfirm: () => updateInterviewStatus(iv.id, 'Cancelled'),
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-[#202338]">
            Interview Schedule
          </h1>
          <p className="mt-1 text-sm text-[#6E738A]">
            Coordinate interview rounds, track panelist assignments, and manage calendar slots.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openScheduleModal()}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#635BDB] px-4 py-2 text-xs sm:text-[13px] font-semibold text-white shadow-sm hover:bg-[#524AC8] active:scale-[0.99] transition-all self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          Schedule Interview
        </button>
      </div>

      {/* Main Split: Calendar View + Upcoming List */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Calendar Card */}
        <section className="xl:col-span-5 rounded-2xl border border-[#E6E8F2] bg-white p-5 sm:p-6 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EEF0FF] text-[#635BDB]">
                <CalendarIcon className="h-4 w-4" />
              </div>
              <h2 className="text-base font-semibold tracking-tight text-[#202338]">
                {monthLabel}
              </h2>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  const now = new Date();
                  setCalendarMonth(new Date(now.getFullYear(), now.getMonth(), 1));
                  setSelectedDate(todayStr);
                }}
                className="rounded-lg border border-[#E2E5F0] px-2.5 py-1 text-xs font-semibold text-[#202338] hover:bg-[#F7F8FC] transition-colors"
              >
                Today
              </button>
              <button
                type="button"
                onClick={() =>
                  setCalendarMonth(
                    (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1)
                  )
                }
                className="rounded-lg border border-[#E2E5F0] p-1.5 text-[#202338] hover:bg-[#F7F8FC] transition-colors"
                aria-label="Previous month"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setCalendarMonth(
                    (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1)
                  )
                }
                className="rounded-lg border border-[#E2E5F0] p-1.5 text-[#202338] hover:bg-[#F7F8FC] transition-colors"
                aria-label="Next month"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Weekday headers */}
          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold uppercase tracking-wider text-[#85899E] mb-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d} className="py-1">
                {d}
              </div>
            ))}
          </div>

          {/* Days grid */}
          <div className="grid grid-cols-7 gap-1.5">
            {calendarDays.map((cell, idx) => {
              if (!cell.dateStr || !cell.dayNum) {
                return <div key={`empty-${idx}`} className="h-12 rounded-xl" />;
              }
              const dayInterviews = interviewsByDate[cell.dateStr] || [];
              const isToday = cell.dateStr === todayStr;
              const isSelected = cell.dateStr === selectedDate;
              const activeCount = dayInterviews.filter(
                (i) => i.status !== 'Cancelled'
              ).length;

              return (
                <button
                  key={cell.dateStr}
                  type="button"
                  onClick={() =>
                    setSelectedDate((prev) =>
                      prev === cell.dateStr ? null : cell.dateStr
                    )
                  }
                  className={`relative flex h-12 flex-col items-center justify-center rounded-xl border text-xs font-medium tabular-nums transition-all ${
                    isSelected
                      ? 'border-[#635BDB] bg-[#635BDB] text-white shadow-sm'
                      : isToday
                      ? 'border-[#635BDB]/50 bg-[#EEF0FF] text-[#635BDB] font-bold'
                      : 'border-transparent hover:border-[#E2E5F0] hover:bg-[#F7F8FC] text-[#202338]'
                  }`}
                >
                  <span>{cell.dayNum}</span>
                  {activeCount > 0 && (
                    <div className="mt-1 flex items-center gap-0.5">
                      {dayInterviews.slice(0, 3).map((iv) => (
                        <span
                          key={iv.id}
                          className={`h-1.5 w-1.5 rounded-full ${
                            isSelected
                              ? 'bg-white'
                              : iv.status === 'Completed'
                              ? 'bg-[#16A36A]'
                              : iv.status === 'Rescheduled'
                              ? 'bg-[#E6A23C]'
                              : 'bg-[#635BDB]'
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Calendar Legend */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#F0F1F6] pt-3.5 text-[11px] text-[#6E738A]">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#635BDB]" />
                Scheduled
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#E6A23C]" />
                Rescheduled
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#16A36A]" />
                Completed
              </span>
            </div>
            <span>Click any date to filter</span>
          </div>

          {selectedDate && (
            <div className="mt-3 flex items-center justify-between rounded-xl border border-[#635BDB]/20 bg-[#EEF0FF] px-3.5 py-2.5 text-xs">
              <span className="font-medium text-[#202338]">
                Agenda for <strong>{formatShortDate(selectedDate)}</strong>
              </span>
              <button
                type="button"
                onClick={() => setSelectedDate(null)}
                className="font-semibold text-[#635BDB] hover:underline"
              >
                Show All Dates
              </button>
            </div>
          )}
        </section>

        {/* Interviews List */}
        <section className="xl:col-span-7 rounded-2xl border border-[#E6E8F2] bg-white p-5 sm:p-6 shadow-card flex flex-col">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#EEF0F6] pb-4 mb-4">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'upcoming', label: 'Upcoming', count: counts.upcoming },
                  { id: 'completed', label: 'Completed', count: counts.completed },
                  { id: 'cancelled', label: 'Cancelled', count: counts.cancelled },
                  { id: 'all', label: 'All', count: counts.all },
                ] as { id: TabFilter; label: string; count: number }[]
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                    tab === t.id
                      ? 'bg-[#635BDB] text-white shadow-sm'
                      : 'bg-[#F7F8FC] text-[#52566B] hover:bg-[#ECEEF8]'
                  }`}
                >
                  {t.label}
                  <span
                    className={`rounded-full px-1.5 py-0.2 text-[10px] tabular-nums ${
                      tab === t.id
                        ? 'bg-white/20 text-white'
                        : 'bg-white text-[#6E738A]'
                    }`}
                  >
                    {t.count}
                  </span>
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-56">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#85899E]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter interviews..."
                className="w-full rounded-xl border border-[#E2E5F0] bg-[#F7F8FC] py-1.5 pl-8 pr-7 text-xs text-[#202338] placeholder:text-[#85899E] focus:border-[#635BDB] focus:bg-white focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-[#85899E] hover:text-[#202338]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {visibleInterviews.length === 0 ? (
            <EmptyState
              icon={<CalendarClock className="h-6 w-6" />}
              title="No interviews in this view"
              description={
                selectedDate
                  ? `No interviews found on ${formatShortDate(selectedDate)} for the selected filter.`
                  : 'Schedule an interview with a shortlisted candidate to populate your calendar.'
              }
              action={
                <>
                  {selectedDate && (
                    <button
                      type="button"
                      onClick={() => setSelectedDate(null)}
                      className="rounded-xl border border-[#E2E5F0] bg-white px-4 py-2 text-xs font-semibold text-[#202338] hover:bg-[#F7F8FC]"
                    >
                      Clear Date Filter
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => openScheduleModal()}
                    className="rounded-xl bg-[#635BDB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#524AC8]"
                  >
                    Schedule Interview
                  </button>
                </>
              }
            />
          ) : (
            <div className="space-y-3 overflow-y-auto max-h-[560px] pr-1">
              {visibleInterviews.map((iv) => (
                <div
                  key={iv.id}
                  className="rounded-2xl border border-[#E6E8F2] bg-white p-4 hover:border-[#635BDB]/35 hover:shadow-card transition-all"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openCandidateProfile(iv.candidateId)}
                          className="text-sm font-bold text-[#202338] hover:text-[#635BDB] transition-colors"
                        >
                          {iv.candidateName}
                        </button>
                        <InterviewStatusBadge status={iv.status} />
                        <span className="rounded-md bg-[#F7F8FC] border border-[#E2E5F0] px-2 py-0.5 text-[11px] font-semibold text-[#4B4F66]">
                          {iv.round}
                        </span>
                      </div>

                      <p className="text-xs text-[#6E738A]">
                        {iv.candidateRole} • {iv.candidateCompany}
                      </p>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs text-[#4B4F66]">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-[#202338] tabular-nums">
                          <CalendarIcon className="h-3.5 w-3.5 text-[#635BDB]" />
                          {formatShortDate(iv.date)}
                        </span>
                        <span className="inline-flex items-center gap-1.5 tabular-nums">
                          <Clock className="h-3.5 w-3.5 text-[#635BDB]" />
                          {formatTime12h(iv.time)} ({iv.duration}m)
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <User className="h-3.5 w-3.5 text-[#85899E]" />
                          {iv.interviewerName}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          {iv.meetingMode === 'On-site' ? (
                            <MapPin className="h-3.5 w-3.5 text-[#85899E]" />
                          ) : (
                            <Video className="h-3.5 w-3.5 text-[#85899E]" />
                          )}
                          {iv.meetingMode}
                        </span>
                      </div>

                      {iv.notes && (
                        <p className="pt-1 text-xs text-[#6E738A] italic leading-relaxed">
                          {iv.notes}
                        </p>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex flex-wrap sm:flex-col items-end gap-1.5 shrink-0">
                      {(iv.status === 'Scheduled' || iv.status === 'Rescheduled') && (
                        <>
                          <button
                            type="button"
                            onClick={() => updateInterviewStatus(iv.id, 'Completed')}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#16A36A]/10 px-2.5 py-1.5 text-xs font-semibold text-[#117A4F] hover:bg-[#16A36A]/20 transition-colors"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Mark Completed
                          </button>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openScheduleModal(iv.candidateId, iv)}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#E2E5F0] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#202338] hover:bg-[#F7F8FC] transition-colors"
                            >
                              <RefreshCw className="h-3 w-3 text-[#635BDB]" />
                              Reschedule
                            </button>
                            <button
                              type="button"
                              onClick={() => handleCancel(iv)}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#E05260]/25 bg-[#E05260]/[0.06] px-2.5 py-1.5 text-xs font-semibold text-[#B83240] hover:bg-[#E05260]/12 transition-colors"
                            >
                              <XCircle className="h-3 w-3" />
                              Cancel
                            </button>
                          </div>
                        </>
                      )}

                      {iv.status === 'Cancelled' && (
                        <button
                          type="button"
                          onClick={() => openScheduleModal(iv.candidateId, iv)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#E2E5F0] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#635BDB] hover:bg-[#EEF0FF] transition-colors"
                        >
                          <RefreshCw className="h-3 w-3" />
                          Rebook Slot
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
