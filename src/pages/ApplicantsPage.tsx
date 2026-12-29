import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Calendar,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Edit3,
  Eye,
  Filter,
  MoreVertical,
  PauseCircle,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Upload,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { useHireFlow } from '../context/HireFlowContext';
import { Candidate, CandidateStatus } from '../types/recruitment';
import { Avatar } from '../components/ui/Avatar';
import { CandidateStatusBadge } from '../components/ui/StatusBadge';
import { EmptyState } from '../components/ui/EmptyState';
import { ImportCsvModal } from '../components/modals/ImportCsvModal';
import { exportCandidatesToCSV } from '../utils/csv';
import { formatCTC, formatExperience } from '../utils/formatters';

type SortField =
  | 'fullName'
  | 'totalExperience'
  | 'currentCompany'
  | 'currentDesignation'
  | 'currentLocation'
  | 'currentCTC'
  | 'status';

type SortDirection = 'asc' | 'desc';

interface FloatingMenuState {
  candidate: Candidate;
  top: number;
  left: number;
}

const STATUS_TABS: ('all' | CandidateStatus)[] = [
  'all',
  'New',
  'Shortlisted',
  'Scheduled',
  'On Hold',
  'Rejected',
];

export const ApplicantsPage: React.FC = () => {
  const {
    candidates,
    settings,
    globalSearch,
    openCandidateProfile,
    openCandidateForm,
    openScheduleModal,
    updateCandidateStatus,
    bulkUpdateStatus,
    deleteCandidate,
    bulkDeleteCandidates,
    requestConfirmation,
    pushToast,
  } = useHireFlow();

  const [searchQuery, setSearchQuery] = useState('');
  const [expFilter, setExpFilter] = useState('all');
  const [locationFilter, setLocationFilter] = useState('all');
  const [companyFilter, setCompanyFilter] = useState('all');
  const [designationFilter, setDesignationFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [ctcFilter, setCtcFilter] = useState('all');
  const [filtersExpanded, setFiltersExpanded] = useState(true);

  const [sortField, setSortField] = useState<SortField>('fullName');
  const [sortDir, setSortDir] = useState<SortDirection>('asc');
  const [hasSortedManually, setHasSortedManually] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(settings.defaultRowsPerPage || 8);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const [importModalOpen, setImportModalOpen] = useState(false);
  const [floatingMenu, setFloatingMenu] = useState<FloatingMenuState | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setRowsPerPage(settings.defaultRowsPerPage || 8);
  }, [settings.defaultRowsPerPage]);

  useEffect(() => {
    const closeMenu = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setFloatingMenu(null);
      }
    };
    const closeOnEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFloatingMenu(null);
    };
    const closeOnScroll = () => setFloatingMenu(null);
    document.addEventListener('mousedown', closeMenu);
    window.addEventListener('keydown', closeOnEsc);
    window.addEventListener('scroll', closeOnScroll, true);
    return () => {
      document.removeEventListener('mousedown', closeMenu);
      window.removeEventListener('keydown', closeOnEsc);
      window.removeEventListener('scroll', closeOnScroll, true);
    };
  }, []);

  const filterOptions = useMemo(() => {
    const locations = Array.from(new Set(candidates.map((c) => c.currentLocation))).sort();
    const companies = Array.from(new Set(candidates.map((c) => c.currentCompany))).sort();
    const designations = Array.from(
      new Set(candidates.map((c) => c.currentDesignation))
    ).sort();
    return { locations, companies, designations };
  }, [candidates]);

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = {
      all: candidates.length,
      New: 0,
      Shortlisted: 0,
      Scheduled: 0,
      'On Hold': 0,
      Rejected: 0,
    };
    for (const c of candidates) {
      counts[c.status] = (counts[c.status] || 0) + 1;
    }
    return counts;
  }, [candidates]);

  const effectiveSearch = (searchQuery || globalSearch).trim().toLowerCase();

  const filteredCandidates = useMemo(() => {
    return candidates.filter((c) => {
      if (effectiveSearch) {
        const matches =
          c.fullName.toLowerCase().includes(effectiveSearch) ||
          c.currentCompany.toLowerCase().includes(effectiveSearch) ||
          c.currentDesignation.toLowerCase().includes(effectiveSearch) ||
          c.email.toLowerCase().includes(effectiveSearch);
        if (!matches) return false;
      }

      if (expFilter !== 'all') {
        if (expFilter === '0-2' && !(c.totalExperience >= 0 && c.totalExperience < 2))
          return false;
        if (expFilter === '2-5' && !(c.totalExperience >= 2 && c.totalExperience < 5))
          return false;
        if (expFilter === '5-8' && !(c.totalExperience >= 5 && c.totalExperience < 8))
          return false;
        if (expFilter === '8+' && !(c.totalExperience >= 8)) return false;
      }

      if (locationFilter !== 'all' && c.currentLocation !== locationFilter) return false;
      if (companyFilter !== 'all' && c.currentCompany !== companyFilter) return false;
      if (designationFilter !== 'all' && c.currentDesignation !== designationFilter)
        return false;
      if (statusFilter !== 'all' && c.status !== statusFilter) return false;

      if (ctcFilter !== 'all') {
        if (ctcFilter === '<15' && !(c.currentCTC < 15)) return false;
        if (ctcFilter === '15-25' && !(c.currentCTC >= 15 && c.currentCTC <= 25))
          return false;
        if (ctcFilter === '25-35' && !(c.currentCTC > 25 && c.currentCTC <= 35))
          return false;
        if (ctcFilter === '35+' && !(c.currentCTC > 35)) return false;
      }

      return true;
    });
  }, [
    candidates,
    effectiveSearch,
    expFilter,
    locationFilter,
    companyFilter,
    designationFilter,
    statusFilter,
    ctcFilter,
  ]);

  const sortedCandidates = useMemo(() => {
    if (!hasSortedManually) return filteredCandidates;
    return [...filteredCandidates].sort((a, b) => {
      const aVal = a[sortField];
      const bVal = b[sortField];
      let cmp = 0;
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        cmp = aVal - bVal;
      } else {
        cmp = String(aVal).localeCompare(String(bVal));
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [filteredCandidates, hasSortedManually, sortField, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sortedCandidates.length / rowsPerPage));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedCandidates = useMemo(() => {
    const start = (safePage - 1) * rowsPerPage;
    return sortedCandidates.slice(start, start + rowsPerPage);
  }, [sortedCandidates, safePage, rowsPerPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [
    effectiveSearch,
    expFilter,
    locationFilter,
    companyFilter,
    designationFilter,
    statusFilter,
    ctcFilter,
    rowsPerPage,
  ]);

  useEffect(() => {
    const existing = new Set(candidates.map((c) => c.id));
    setSelectedIds((prev) => prev.filter((id) => existing.has(id)));
  }, [candidates]);

  const activeFilterChips = useMemo(() => {
    const chips: { key: string; label: string; clear: () => void }[] = [];
    if (expFilter !== 'all')
      chips.push({
        key: 'exp',
        label: `Exp: ${expFilter} yrs`,
        clear: () => setExpFilter('all'),
      });
    if (locationFilter !== 'all')
      chips.push({
        key: 'loc',
        label: `Location: ${locationFilter}`,
        clear: () => setLocationFilter('all'),
      });
    if (companyFilter !== 'all')
      chips.push({
        key: 'comp',
        label: `Company: ${companyFilter}`,
        clear: () => setCompanyFilter('all'),
      });
    if (designationFilter !== 'all')
      chips.push({
        key: 'des',
        label: `Role: ${designationFilter}`,
        clear: () => setDesignationFilter('all'),
      });
    if (statusFilter !== 'all')
      chips.push({
        key: 'status',
        label: `Status: ${statusFilter}`,
        clear: () => setStatusFilter('all'),
      });
    if (ctcFilter !== 'all')
      chips.push({
        key: 'ctc',
        label: `CTC: ${ctcFilter} LPA`,
        clear: () => setCtcFilter('all'),
      });
    return chips;
  }, [
    expFilter,
    locationFilter,
    companyFilter,
    designationFilter,
    statusFilter,
    ctcFilter,
  ]);

  const hasActiveFilters = searchQuery.trim() !== '' || activeFilterChips.length > 0;

  const clearFilters = () => {
    setSearchQuery('');
    setExpFilter('all');
    setLocationFilter('all');
    setCompanyFilter('all');
    setDesignationFilter('all');
    setStatusFilter('all');
    setCtcFilter('all');
  };

  const handleSort = (field: SortField) => {
    if (hasSortedManually && sortField === field) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('asc');
      setHasSortedManually(true);
    }
  };

  const renderSortIcon = (field: SortField) => {
    if (!hasSortedManually || sortField !== field) {
      return <ArrowUpDown className="h-3 w-3 opacity-40 group-hover/th:opacity-80" />;
    }
    return sortDir === 'asc' ? (
      <ArrowUp className="h-3 w-3 text-[#635BDB]" />
    ) : (
      <ArrowDown className="h-3 w-3 text-[#635BDB]" />
    );
  };

  const pageIds = paginatedCandidates.map((c) => c.id);
  const allPageSelected =
    pageIds.length > 0 && pageIds.every((id) => selectedIds.includes(id));

  const toggleSelectAllPage = () => {
    if (allPageSelected) {
      setSelectedIds((prev) => prev.filter((id) => !pageIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...pageIds])));
    }
  };

  const toggleSelectOne = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleExportCsv = () => {
    const target =
      selectedIds.length > 0
        ? candidates.filter((c) => selectedIds.includes(c.id))
        : sortedCandidates;
    if (target.length === 0) {
      pushToast({
        title: 'Nothing to export',
        description: 'No candidates match the current selection or filters.',
        variant: 'warning',
      });
      return;
    }
    exportCandidatesToCSV(target);
    pushToast({
      title: 'CSV exported',
      description: `Downloaded ${target.length} candidate record${
        target.length > 1 ? 's' : ''
      }.`,
      variant: 'success',
    });
  };

  const openRowMenu = (e: React.MouseEvent<HTMLButtonElement>, candidate: Candidate) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    const menuWidth = 216;
    const menuHeight = 320;
    const openUpwards = rect.bottom + menuHeight > window.innerHeight - 16;
    const top = openUpwards ? Math.max(12, rect.top - menuHeight) : rect.bottom + 6;
    const left = Math.max(12, Math.min(window.innerWidth - menuWidth - 12, rect.right - menuWidth));
    setFloatingMenu({ candidate, top, left });
  };

  const handleBulkStatus = (status: CandidateStatus) => {
    bulkUpdateStatus(selectedIds, status);
    setSelectedIds([]);
  };

  const handleBulkDelete = () => {
    const count = selectedIds.length;
    requestConfirmation({
      title: `Delete ${count} selected candidate${count > 1 ? 's' : ''}?`,
      description:
        'This action permanently removes the selected candidates and their scheduled interviews.',
      confirmLabel: `Delete ${count} Candidate${count > 1 ? 's' : ''}`,
      variant: 'danger',
      onConfirm: () => {
        bulkDeleteCandidates(selectedIds);
        setSelectedIds([]);
      },
    });
  };

  const startIndex = sortedCandidates.length === 0 ? 0 : (safePage - 1) * rowsPerPage + 1;
  const endIndex = Math.min(safePage * rowsPerPage, sortedCandidates.length);

  return (
    <div className="space-y-5">
      {/* Page Heading & Header Actions */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-[-0.02em] text-[#202338]">
              Applicants
            </h1>
            <span className="rounded-full border border-[#635BDB]/20 bg-[#EEF0FF] px-2.5 py-0.5 text-xs font-semibold text-[#635BDB] tabular-nums">
              {sortedCandidates.length} of {candidates.length}
            </span>
          </div>
          <p className="mt-1 text-sm text-[#6E738A]">
            Manage, review and track all your candidates in one place.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setImportModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E5F0] bg-white px-3.5 py-2 text-xs sm:text-[13px] font-semibold text-[#202338] shadow-sm hover:bg-[#F7F8FC] hover:border-[#D3D7E8] transition-all"
          >
            <Upload className="h-4 w-4 text-[#635BDB]" />
            Import CSV
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E5F0] bg-white px-3.5 py-2 text-xs sm:text-[13px] font-semibold text-[#202338] shadow-sm hover:bg-[#F7F8FC] hover:border-[#D3D7E8] transition-all"
          >
            <Download className="h-4 w-4 text-[#635BDB]" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => openCandidateForm(null)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#635BDB] px-4 py-2 text-xs sm:text-[13px] font-semibold text-white shadow-sm hover:bg-[#524AC8] active:scale-[0.99] transition-all"
          >
            <Plus className="h-4 w-4" />
            Add Candidate
          </button>
        </div>
      </div>

      {/* Quick Status Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
        {STATUS_TABS.map((tab) => {
          const active = statusFilter === tab;
          const label = tab === 'all' ? 'All Applicants' : tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all ${
                active
                  ? 'border-[#635BDB] bg-[#635BDB] text-white shadow-sm'
                  : 'border-[#E5E7F0] bg-white text-[#52566B] hover:border-[#D3D7E8] hover:text-[#202338]'
              }`}
            >
              <span>{label}</span>
              <span
                className={`rounded-full px-1.5 py-0.2 text-[10.5px] tabular-nums ${
                  active ? 'bg-white/20 text-white' : 'bg-[#F3F4FA] text-[#6E738A]'
                }`}
              >
                {statusCounts[tab] ?? 0}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search & Filters Card */}
      <section className="rounded-2xl border border-[#E6E8F2] bg-white p-4 shadow-card space-y-3.5">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#85899E]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search instantly by candidate name, current company, or designation..."
              className="w-full rounded-xl border border-[#E2E5F0] bg-[#F7F8FC] py-2.5 pl-10 pr-9 text-sm text-[#202338] placeholder:text-[#85899E] focus:border-[#635BDB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#635BDB]/15 transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-0.5 text-[#85899E] hover:text-[#202338]"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFiltersExpanded((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-colors ${
                filtersExpanded
                  ? 'border-[#635BDB]/30 bg-[#EEF0FF] text-[#635BDB]'
                  : 'border-[#E2E5F0] bg-white text-[#202338] hover:bg-[#F7F8FC]'
              }`}
            >
              <Filter className="h-3.5 w-3.5" />
              Filters
              {activeFilterChips.length > 0 && (
                <span className="rounded-full bg-[#635BDB] px-1.5 py-0.2 text-[10px] font-bold text-white tabular-nums">
                  {activeFilterChips.length}
                </span>
              )}
            </button>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E05260]/25 bg-[#E05260]/[0.06] px-3 py-2.5 text-xs font-semibold text-[#B83240] hover:bg-[#E05260]/12 transition-colors"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Clear
              </button>
            )}
          </div>
        </div>

        {/* 6 Filter Dropdowns */}
        {filtersExpanded && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-2.5 pt-1">
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[#6E738A]">
                Experience Range
              </label>
              <select
                value={expFilter}
                onChange={(e) => setExpFilter(e.target.value)}
                className="w-full rounded-xl border border-[#E2E5F0] bg-white px-3 py-2 text-xs font-medium text-[#202338] focus:border-[#635BDB] focus:outline-none"
              >
                <option value="all">All Experience</option>
                <option value="0-2">0 – 2 years</option>
                <option value="2-5">2 – 5 years</option>
                <option value="5-8">5 – 8 years</option>
                <option value="8+">8+ years</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[#6E738A]">
                Current Location
              </label>
              <select
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                className="w-full rounded-xl border border-[#E2E5F0] bg-white px-3 py-2 text-xs font-medium text-[#202338] focus:border-[#635BDB] focus:outline-none"
              >
                <option value="all">All Locations</option>
                {filterOptions.locations.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[#6E738A]">
                Current Company
              </label>
              <select
                value={companyFilter}
                onChange={(e) => setCompanyFilter(e.target.value)}
                className="w-full rounded-xl border border-[#E2E5F0] bg-white px-3 py-2 text-xs font-medium text-[#202338] focus:border-[#635BDB] focus:outline-none"
              >
                <option value="all">All Companies</option>
                {filterOptions.companies.map((comp) => (
                  <option key={comp} value={comp}>
                    {comp}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[#6E738A]">
                Current Designation
              </label>
              <select
                value={designationFilter}
                onChange={(e) => setDesignationFilter(e.target.value)}
                className="w-full rounded-xl border border-[#E2E5F0] bg-white px-3 py-2 text-xs font-medium text-[#202338] focus:border-[#635BDB] focus:outline-none"
              >
                <option value="all">All Designations</option>
                {filterOptions.designations.map((des) => (
                  <option key={des} value={des}>
                    {des}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[#6E738A]">
                Candidate Status
              </label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full rounded-xl border border-[#E2E5F0] bg-white px-3 py-2 text-xs font-medium text-[#202338] focus:border-[#635BDB] focus:outline-none"
              >
                <option value="all">All Statuses</option>
                <option value="New">New</option>
                <option value="Shortlisted">Shortlisted</option>
                <option value="Scheduled">Scheduled</option>
                <option value="On Hold">On Hold</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[#6E738A]">
                CTC Range (LPA)
              </label>
              <select
                value={ctcFilter}
                onChange={(e) => setCtcFilter(e.target.value)}
                className="w-full rounded-xl border border-[#E2E5F0] bg-white px-3 py-2 text-xs font-medium text-[#202338] focus:border-[#635BDB] focus:outline-none"
              >
                <option value="all">All CTC Ranges</option>
                <option value="<15">Under ₹15 LPA</option>
                <option value="15-25">₹15 – ₹25 LPA</option>
                <option value="25-35">₹25 – ₹35 LPA</option>
                <option value="35+">₹35+ LPA</option>
              </select>
            </div>
          </div>
        )}

        {/* Active Filter Chips */}
        {activeFilterChips.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-[#F2F3F8]">
            <span className="text-[11px] font-medium text-[#85899E] mr-1">
              Active filters:
            </span>
            {activeFilterChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={chip.clear}
                className="inline-flex items-center gap-1 rounded-full border border-[#635BDB]/20 bg-[#EEF0FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#635BDB] hover:bg-[#E1E4FF] transition-colors"
              >
                {chip.label}
                <X className="h-3 w-3" />
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Bulk Action Bar */}
      {selectedIds.length > 0 && (
        <div className="animate-hf-modal flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#635BDB]/30 bg-[#171B2D] px-4 py-3 text-white shadow-popover">
          <div className="flex items-center gap-2.5">
            <span className="flex h-6 min-w-[24px] items-center justify-center rounded-full bg-[#635BDB] px-2 text-xs font-bold tabular-nums">
              {selectedIds.length}
            </span>
            <span className="text-xs sm:text-sm font-medium">
              candidate{selectedIds.length > 1 ? 's' : ''} selected
            </span>
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="ml-1 text-xs text-[#A5A9BE] hover:text-white underline"
            >
              Clear selection
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleBulkStatus('Shortlisted')}
              className="inline-flex items-center gap-1 rounded-lg bg-[#16A36A] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#138959] transition-colors"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Shortlist
            </button>
            <button
              type="button"
              onClick={() => handleBulkStatus('Scheduled')}
              className="inline-flex items-center gap-1 rounded-lg bg-[#2563EB] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#1D4ED8] transition-colors"
            >
              <Calendar className="h-3.5 w-3.5" />
              Schedule
            </button>
            <button
              type="button"
              onClick={() => handleBulkStatus('On Hold')}
              className="inline-flex items-center gap-1 rounded-lg bg-[#E6A23C] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#CE8D2A] transition-colors"
            >
              <PauseCircle className="h-3.5 w-3.5" />
              On Hold
            </button>
            <button
              type="button"
              onClick={() => handleBulkStatus('Rejected')}
              className="inline-flex items-center gap-1 rounded-lg bg-white/15 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-white/25 transition-colors"
            >
              <XCircle className="h-3.5 w-3.5" />
              Reject
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-white/20 transition-colors"
            >
              <Download className="h-3.5 w-3.5" />
              Export
            </button>
            <button
              type="button"
              onClick={handleBulkDelete}
              className="inline-flex items-center gap-1 rounded-lg bg-[#E05260] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#C9414E] transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </button>
          </div>
        </div>
      )}

      {/* Main Data Table */}
      {sortedCandidates.length === 0 ? (
        <EmptyState
          icon={<Users className="h-6 w-6" />}
          title="No candidates match your criteria"
          description="Try adjusting your search keywords or clearing active filters to see all applicants."
          action={
            <>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="rounded-xl border border-[#E2E5F0] bg-white px-4 py-2 text-xs font-semibold text-[#202338] hover:bg-[#F7F8FC] transition-colors"
                >
                  Clear All Filters
                </button>
              )}
              <button
                type="button"
                onClick={() => openCandidateForm(null)}
                className="rounded-xl bg-[#635BDB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#524AC8] transition-colors"
              >
                Add Candidate
              </button>
            </>
          }
        />
      ) : (
        <section className="rounded-2xl border border-[#E6E8F2] bg-white shadow-card overflow-hidden">
          <div className="max-h-[600px] overflow-auto">
            <table className="w-full min-w-[1180px] text-left border-collapse">
              <thead className="sticky top-0 z-10 bg-[#F7F8FC] shadow-[0_1px_0_#E6E8F2]">
                <tr className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[#6E738A]">
                  <th className="w-11 py-3.5 pl-4 pr-2">
                    <input
                      type="checkbox"
                      checked={allPageSelected}
                      onChange={toggleSelectAllPage}
                      aria-label="Select all candidates on current page"
                      className="h-4 w-4 rounded border-[#CBD0E0] text-[#635BDB] focus:ring-[#635BDB]"
                    />
                  </th>
                  <th className="px-3 py-3.5">
                    <button
                      type="button"
                      onClick={() => handleSort('fullName')}
                      className="group/th inline-flex items-center gap-1.5 hover:text-[#202338] transition-colors"
                    >
                      Candidate Name
                      {renderSortIcon('fullName')}
                    </button>
                  </th>
                  <th className="px-3 py-3.5">
                    <button
                      type="button"
                      onClick={() => handleSort('totalExperience')}
                      className="group/th inline-flex items-center gap-1.5 hover:text-[#202338] transition-colors"
                    >
                      Experience
                      {renderSortIcon('totalExperience')}
                    </button>
                  </th>
                  <th className="px-3 py-3.5">
                    <button
                      type="button"
                      onClick={() => handleSort('currentCompany')}
                      className="group/th inline-flex items-center gap-1.5 hover:text-[#202338] transition-colors"
                    >
                      Current Company
                      {renderSortIcon('currentCompany')}
                    </button>
                  </th>
                  <th className="px-3 py-3.5">
                    <button
                      type="button"
                      onClick={() => handleSort('currentDesignation')}
                      className="group/th inline-flex items-center gap-1.5 hover:text-[#202338] transition-colors"
                    >
                      Current Designation
                      {renderSortIcon('currentDesignation')}
                    </button>
                  </th>
                  <th className="px-3 py-3.5">
                    <button
                      type="button"
                      onClick={() => handleSort('currentLocation')}
                      className="group/th inline-flex items-center gap-1.5 hover:text-[#202338] transition-colors"
                    >
                      Current Location
                      {renderSortIcon('currentLocation')}
                    </button>
                  </th>
                  <th className="px-3 py-3.5">
                    <button
                      type="button"
                      onClick={() => handleSort('currentCTC')}
                      className="group/th inline-flex items-center gap-1.5 hover:text-[#202338] transition-colors"
                    >
                      Current CTC
                      {renderSortIcon('currentCTC')}
                    </button>
                  </th>
                  <th className="px-3 py-3.5">Tenure</th>
                  <th className="px-3 py-3.5">Reason for Change</th>
                  <th className="px-3 py-3.5">
                    <button
                      type="button"
                      onClick={() => handleSort('status')}
                      className="group/th inline-flex items-center gap-1.5 hover:text-[#202338] transition-colors"
                    >
                      Status
                      {renderSortIcon('status')}
                    </button>
                  </th>
                  <th className="py-3.5 pl-2 pr-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#F2F3F8] text-sm">
                {paginatedCandidates.map((cand) => {
                  const isSelected = selectedIds.includes(cand.id);
                  return (
                    <tr
                      key={cand.id}
                      onClick={() => openCandidateProfile(cand.id)}
                      className={`group cursor-pointer transition-colors ${
                        isSelected ? 'bg-[#635BDB]/[0.05]' : 'hover:bg-[#F7F8FC]'
                      }`}
                    >
                      <td
                        className="py-3.5 pl-4 pr-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelectOne(cand.id)}
                          aria-label={`Select ${cand.fullName}`}
                          className="h-4 w-4 rounded border-[#CBD0E0] text-[#635BDB] focus:ring-[#635BDB]"
                        />
                      </td>

                      <td className="px-3 py-3.5">
                        <div className="flex items-center gap-3">
                          <Avatar
                            name={cand.fullName}
                            color={cand.avatarColor}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <p className="text-[13.5px] font-semibold text-[#202338] group-hover:text-[#635BDB] transition-colors truncate">
                              {cand.fullName}
                            </p>
                            <p className="text-xs text-[#6E738A] truncate">{cand.email}</p>
                          </div>
                        </div>
                      </td>

                      <td className="px-3 py-3.5 text-xs font-semibold text-[#202338] whitespace-nowrap tabular-nums">
                        {formatExperience(cand.totalExperience)}
                      </td>

                      <td className="px-3 py-3.5 text-[13px] font-medium text-[#202338] whitespace-nowrap">
                        {cand.currentCompany}
                      </td>

                      <td
                        className="px-3 py-3.5 text-[12.5px] text-[#4B4F66] max-w-[185px] truncate"
                        title={cand.currentDesignation}
                      >
                        {cand.currentDesignation}
                      </td>

                      <td className="px-3 py-3.5 text-xs text-[#52566B] whitespace-nowrap">
                        {cand.currentLocation}
                      </td>

                      <td className="px-3 py-3.5 whitespace-nowrap">
                        <p className="text-xs font-semibold text-[#202338] tabular-nums">
                          {formatCTC(cand.currentCTC)}
                        </p>
                        <p className="text-[11px] text-[#85899E] tabular-nums">
                          Exp {formatCTC(cand.expectedCTC)}
                        </p>
                      </td>

                      <td className="px-3 py-3.5 whitespace-nowrap">
                        <p className="text-xs font-medium text-[#202338]">
                          {cand.currentTenure}
                        </p>
                        <p className="text-[11px] text-[#85899E]">{cand.noticePeriod}</p>
                      </td>

                      <td
                        className="px-3 py-3.5 text-xs text-[#6E738A] max-w-[210px] truncate"
                        title={cand.reasonForChange}
                      >
                        {cand.reasonForChange}
                      </td>

                      <td className="px-3 py-3.5">
                        <CandidateStatusBadge status={cand.status} />
                      </td>

                      <td
                        className="py-3.5 pl-2 pr-4 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={(e) => openRowMenu(e, cand)}
                          className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                            floatingMenu?.candidate.id === cand.id
                              ? 'bg-[#EEF0FF] text-[#635BDB]'
                              : 'text-[#6E738A] hover:bg-[#EEF0FF] hover:text-[#635BDB]'
                          }`}
                          aria-label={`Actions for ${cand.fullName}`}
                        >
                          <MoreVertical className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-[#EEF0F6] bg-white px-5 py-3.5 text-xs text-[#6E738A]">
            <div className="flex flex-wrap items-center gap-3">
              <span className="tabular-nums">
                Showing <strong className="text-[#202338]">{startIndex}</strong>–
                <strong className="text-[#202338]">{endIndex}</strong> of{' '}
                <strong className="text-[#202338]">{sortedCandidates.length}</strong>{' '}
                candidates
              </span>

              <div className="flex items-center gap-1.5">
                <span>Rows:</span>
                <select
                  value={rowsPerPage}
                  onChange={(e) => setRowsPerPage(Number(e.target.value))}
                  aria-label="Rows per page"
                  className="rounded-lg border border-[#E2E5F0] bg-[#F7F8FC] px-2 py-1 text-xs font-semibold text-[#202338] focus:border-[#635BDB] focus:outline-none"
                >
                  <option value={5}>5</option>
                  <option value={8}>8</option>
                  <option value={12}>12</option>
                  <option value={20}>20</option>
                </select>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E5F0] bg-white text-[#202338] hover:bg-[#F7F8FC] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                aria-label="Previous page"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                <button
                  key={pageNum}
                  type="button"
                  onClick={() => setCurrentPage(pageNum)}
                  className={`inline-flex h-8 min-w-[32px] items-center justify-center rounded-lg px-2 text-xs font-semibold tabular-nums transition-colors ${
                    pageNum === safePage
                      ? 'bg-[#635BDB] text-white shadow-sm'
                      : 'border border-[#E2E5F0] bg-white text-[#202338] hover:bg-[#F7F8FC]'
                  }`}
                >
                  {pageNum}
                </button>
              ))}

              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E5F0] bg-white text-[#202338] hover:bg-[#F7F8FC] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                aria-label="Next page"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Smart Fixed Three-Dot Row Action Menu */}
      {floatingMenu && (
        <div
          ref={menuRef}
          style={{ top: floatingMenu.top, left: floatingMenu.left }}
          className="animate-hf-menu fixed z-50 w-56 rounded-2xl border border-[#E2E5F0] bg-white p-1.5 shadow-popover"
        >
          <p className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#85899E]">
            Candidate
          </p>
          <button
            type="button"
            onClick={() => {
              openCandidateProfile(floatingMenu.candidate.id);
              setFloatingMenu(null);
            }}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#202338] hover:bg-[#F7F8FC] transition-colors"
          >
            <Eye className="h-3.5 w-3.5 text-[#635BDB]" />
            View Profile
          </button>
          <button
            type="button"
            onClick={() => {
              openCandidateForm(floatingMenu.candidate);
              setFloatingMenu(null);
            }}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#202338] hover:bg-[#F7F8FC] transition-colors"
          >
            <Edit3 className="h-3.5 w-3.5 text-[#52566B]" />
            Edit Candidate
          </button>
          <button
            type="button"
            onClick={() => {
              openScheduleModal(floatingMenu.candidate.id);
              setFloatingMenu(null);
            }}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#2563EB] hover:bg-[#2563EB]/10 transition-colors"
          >
            <Calendar className="h-3.5 w-3.5" />
            Schedule Interview
          </button>

          <div className="my-1 border-t border-[#F2F3F8]" />
          <p className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#85899E]">
            Move Stage
          </p>

          <button
            type="button"
            onClick={() => {
              updateCandidateStatus(floatingMenu.candidate.id, 'Shortlisted');
              setFloatingMenu(null);
            }}
            className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-medium text-[#117A4F] hover:bg-[#16A36A]/10 transition-colors"
          >
            <span className="flex items-center gap-2.5">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Shortlist
            </span>
            {floatingMenu.candidate.status === 'Shortlisted' && (
              <Check className="h-3.5 w-3.5" />
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              updateCandidateStatus(floatingMenu.candidate.id, 'On Hold');
              setFloatingMenu(null);
            }}
            className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-medium text-[#9E640E] hover:bg-[#E6A23C]/12 transition-colors"
          >
            <span className="flex items-center gap-2.5">
              <PauseCircle className="h-3.5 w-3.5" />
              Put on Hold
            </span>
            {floatingMenu.candidate.status === 'On Hold' && (
              <Check className="h-3.5 w-3.5" />
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              updateCandidateStatus(floatingMenu.candidate.id, 'Rejected');
              setFloatingMenu(null);
            }}
            className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-medium text-[#B83240] hover:bg-[#E05260]/10 transition-colors"
          >
            <span className="flex items-center gap-2.5">
              <XCircle className="h-3.5 w-3.5" />
              Reject
            </span>
            {floatingMenu.candidate.status === 'Rejected' && (
              <Check className="h-3.5 w-3.5" />
            )}
          </button>

          <div className="my-1 border-t border-[#F2F3F8]" />
          <button
            type="button"
            onClick={() => {
              const target = floatingMenu.candidate;
              setFloatingMenu(null);
              requestConfirmation({
                title: `Delete ${target.fullName}?`,
                description:
                  'Are you sure you want to permanently remove this candidate and all linked interview records?',
                confirmLabel: 'Delete Candidate',
                variant: 'danger',
                onConfirm: () => deleteCandidate(target.id),
              });
            }}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#B83240] hover:bg-[#E05260]/10 transition-colors"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete Candidate
          </button>
        </div>
      )}

      <ImportCsvModal
        isOpen={importModalOpen}
        onClose={() => setImportModalOpen(false)}
      />
    </div>
  );
};
