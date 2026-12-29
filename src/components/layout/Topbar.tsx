import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  Calendar,
  CheckCheck,
  ChevronDown,
  ChevronRight,
  HelpCircle,
  Menu,
  Plus,
  RotateCcw,
  Search,
  Settings,
  UserPlus,
  X,
} from 'lucide-react';
import { useHireFlow } from '../../context/HireFlowContext';
import { PageRoute } from '../../types/recruitment';
import { Avatar } from '../ui/Avatar';
import { CandidateStatusBadge, InterviewStatusBadge } from '../ui/StatusBadge';
import { formatRelativeTime, formatShortDate, formatTime12h } from '../../utils/formatters';

interface TopbarProps {
  onOpenMobileMenu: () => void;
}

const ROUTE_LABELS: Record<PageRoute, string> = {
  dashboard: 'Dashboard',
  applicants: 'Applicants',
  interviews: 'Interview Schedule',
  pipeline: 'Hiring Pipeline',
  reports: 'Reports & Analytics',
  settings: 'Settings',
  support: 'Help & Support',
};

export const Topbar: React.FC<TopbarProps> = ({ onOpenMobileMenu }) => {
  const {
    activeRoute,
    setActiveRoute,
    globalSearch,
    setGlobalSearch,
    candidates,
    interviews,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    settings,
    openCandidateProfile,
    openCandidateForm,
    openScheduleModal,
    requestConfirmation,
    resetDemoData,
  } = useHireFlow();

  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        setSearchFocused(true);
      }
      if (e.key === 'Escape') {
        setSearchFocused(false);
        setNotifOpen(false);
        setProfileOpen(false);
        searchInputRef.current?.blur();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const quickCandidates = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    if (!q) return [];
    return candidates
      .filter(
        (c) =>
          c.fullName.toLowerCase().includes(q) ||
          c.currentCompany.toLowerCase().includes(q) ||
          c.currentDesignation.toLowerCase().includes(q) ||
          c.currentLocation.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q)
      )
      .slice(0, 5);
  }, [candidates, globalSearch]);

  const quickInterviews = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    if (!q) return [];
    return interviews
      .filter(
        (iv) =>
          iv.candidateName.toLowerCase().includes(q) ||
          iv.round.toLowerCase().includes(q) ||
          iv.interviewerName.toLowerCase().includes(q)
      )
      .slice(0, 3);
  }, [interviews, globalSearch]);

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-[#E6E8F2] bg-white/95 px-4 sm:px-6 lg:px-8 backdrop-blur-md">
      {/* Left: Mobile Menu + Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="inline-flex lg:hidden items-center justify-center rounded-xl border border-[#E2E5F0] bg-white p-2 text-[#202338] hover:bg-[#F7F8FC] transition-colors"
          aria-label="Open navigation menu"
        >
          <Menu className="h-4 w-4" />
        </button>

        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm min-w-0">
          <button
            type="button"
            onClick={() => setActiveRoute('dashboard')}
            className="hidden sm:inline text-[#6E738A] hover:text-[#202338] font-medium transition-colors"
          >
            HireFlow
          </button>
          <ChevronRight className="hidden sm:inline h-3.5 w-3.5 text-[#85899E]/70 shrink-0" />
          <span className="font-semibold tracking-tight text-[#202338] truncate">
            {ROUTE_LABELS[activeRoute]}
          </span>
        </nav>
      </div>

      {/* Right: Global Search + Quick Add + Notifications + Profile */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        {/* Global Search */}
        <div ref={searchRef} className="relative w-36 sm:w-64 md:w-80">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#85899E]" />
          <input
            ref={searchInputRef}
            type="text"
            value={globalSearch}
            onFocus={() => setSearchFocused(true)}
            onChange={(e) => {
              setGlobalSearch(e.target.value);
              setSearchFocused(true);
            }}
            placeholder="Search candidates..."
            className="w-full rounded-xl border border-[#E2E5F0] bg-[#F7F8FC] py-2 pl-8 pr-14 text-xs sm:text-[13px] text-[#202338] placeholder:text-[#85899E] focus:border-[#635BDB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#635BDB]/15 transition-all"
          />
          {globalSearch ? (
            <button
              type="button"
              onClick={() => setGlobalSearch('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-0.5 text-[#85899E] hover:text-[#202338]"
              aria-label="Clear global search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : (
            <kbd className="pointer-events-none hidden md:inline-flex items-center rounded-md border border-[#DFE2EE] bg-white px-1.5 py-0.5 text-[10px] font-medium text-[#85899E] absolute right-2.5 top-1/2 -translate-y-1/2">
              ⌘K
            </kbd>
          )}

          {/* Global search popover */}
          {searchFocused && globalSearch.trim().length > 0 && (
            <div className="animate-hf-menu absolute right-0 sm:left-auto w-[310px] sm:w-[400px] mt-2 rounded-2xl border border-[#E2E5F0] bg-white p-2 shadow-popover z-40">
              <div className="flex items-center justify-between px-2.5 py-1.5">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#85899E]">
                  Candidates ({quickCandidates.length})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setActiveRoute('applicants');
                    setSearchFocused(false);
                  }}
                  className="text-[11px] font-semibold text-[#635BDB] hover:underline"
                >
                  Open in Applicants →
                </button>
              </div>
              {quickCandidates.length === 0 ? (
                <div className="px-3 py-4 text-center text-xs text-[#85899E]">
                  No candidates matched &ldquo;{globalSearch}&rdquo;.
                </div>
              ) : (
                <div className="divide-y divide-[#F2F3F8]">
                  {quickCandidates.map((cand) => (
                    <button
                      key={cand.id}
                      type="button"
                      onClick={() => {
                        openCandidateProfile(cand.id);
                        setSearchFocused(false);
                      }}
                      className="flex w-full items-center justify-between gap-3 rounded-xl px-2.5 py-2 text-left hover:bg-[#F7F8FC] transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Avatar name={cand.fullName} color={cand.avatarColor} size="xs" />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-[#202338]">
                            {cand.fullName}
                          </p>
                          <p className="truncate text-[11px] text-[#6B7088]">
                            {cand.currentDesignation} • {cand.currentCompany}
                          </p>
                        </div>
                      </div>
                      <CandidateStatusBadge status={cand.status} />
                    </button>
                  ))}
                </div>
              )}

              {quickInterviews.length > 0 && (
                <>
                  <div className="mt-1.5 border-t border-[#F0F1F6] px-2.5 pt-2 pb-1 flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#85899E]">
                      Interviews ({quickInterviews.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveRoute('interviews');
                        setSearchFocused(false);
                      }}
                      className="text-[11px] font-semibold text-[#635BDB] hover:underline"
                    >
                      View Schedule →
                    </button>
                  </div>
                  <div className="space-y-0.5">
                    {quickInterviews.map((iv) => (
                      <button
                        key={iv.id}
                        type="button"
                        onClick={() => {
                          setActiveRoute('interviews');
                          setSearchFocused(false);
                        }}
                        className="flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left hover:bg-[#F7F8FC] transition-colors"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-[#202338]">
                            {iv.candidateName} — {iv.round}
                          </p>
                          <p className="truncate text-[11px] text-[#85899E]">
                            {formatShortDate(iv.date)} at {formatTime12h(iv.time)}
                          </p>
                        </div>
                        <InterviewStatusBadge status={iv.status} />
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Quick Add */}
        <button
          type="button"
          onClick={() => openCandidateForm(null)}
          className="hidden md:inline-flex items-center gap-1.5 rounded-xl bg-[#635BDB] px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#524AC8] active:scale-[0.99] transition-all"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Candidate
        </button>

        {/* Notifications */}
        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setNotifOpen((o) => !o);
              setProfileOpen(false);
            }}
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#E2E5F0] bg-white text-[#202338] hover:bg-[#F7F8FC] transition-colors"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4 text-[#52566B]" />
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#E05260] px-1 text-[10px] font-bold text-white ring-2 ring-white tabular-nums">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="animate-hf-menu absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl border border-[#E2E5F0] bg-white shadow-popover z-40 overflow-hidden">
              <div className="flex items-center justify-between border-b border-[#F0F1F6] px-4 py-3 bg-[#F7F8FC]/60">
                <div>
                  <h3 className="text-sm font-semibold text-[#202338]">Notifications</h3>
                  <p className="text-[11px] text-[#6B7088]">
                    {unreadCount} unread update{unreadCount === 1 ? '' : 's'}
                  </p>
                </div>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-[#635BDB] hover:bg-[#635BDB]/10 transition-colors"
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-[#F4F5FA]">
                {notifications.length === 0 ? (
                  <p className="py-10 text-center text-xs text-[#85899E]">
                    You&apos;re all caught up!
                  </p>
                ) : (
                  notifications.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        markNotificationRead(n.id);
                        setActiveRoute(n.route);
                        if (n.candidateId) {
                          openCandidateProfile(n.candidateId);
                        }
                        setNotifOpen(false);
                      }}
                      className={`flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-[#F7F8FC] transition-colors ${
                        !n.read ? 'bg-[#635BDB]/[0.035]' : ''
                      }`}
                    >
                      <span
                        className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                          n.read ? 'bg-transparent' : 'bg-[#635BDB]'
                        }`}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs font-semibold text-[#202338] truncate">
                            {n.title}
                          </p>
                          <span className="shrink-0 text-[10px] text-[#85899E]">
                            {formatRelativeTime(n.timestamp)}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-[#6B7088] leading-relaxed">
                          {n.message}
                        </p>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Recruiter Profile Menu */}
        <div ref={profileRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setProfileOpen((o) => !o);
              setNotifOpen(false);
            }}
            className="flex items-center gap-2 rounded-xl border border-[#E2E5F0] bg-white p-1 pr-2 hover:bg-[#F7F8FC] transition-colors"
            aria-label="Open recruiter menu"
          >
            <Avatar name={settings.recruiterName} color="#635BDB" size="xs" />
            <div className="hidden sm:block text-left">
              <p className="text-xs font-semibold text-[#202338] leading-tight">
                {settings.recruiterName}
              </p>
              <p className="text-[10px] text-[#6B7088] leading-tight">
                {settings.recruiterRole}
              </p>
            </div>
            <ChevronDown className="hidden sm:block h-3.5 w-3.5 text-[#85899E]" />
          </button>

          {profileOpen && (
            <div className="animate-hf-menu absolute right-0 mt-2 w-60 rounded-2xl border border-[#E2E5F0] bg-white p-1.5 shadow-popover z-40">
              <div className="border-b border-[#F0F1F6] px-3 py-2.5">
                <p className="text-xs font-semibold text-[#202338]">{settings.recruiterName}</p>
                <p className="text-[11px] text-[#6B7088] truncate">{settings.recruiterEmail}</p>
              </div>
              <div className="py-1 space-y-0.5">
                <button
                  type="button"
                  onClick={() => {
                    openCandidateForm(null);
                    setProfileOpen(false);
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#202338] hover:bg-[#F7F8FC] transition-colors"
                >
                  <UserPlus className="h-3.5 w-3.5 text-[#635BDB]" />
                  Add New Candidate
                </button>
                <button
                  type="button"
                  onClick={() => {
                    openScheduleModal();
                    setProfileOpen(false);
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#202338] hover:bg-[#F7F8FC] transition-colors"
                >
                  <Calendar className="h-3.5 w-3.5 text-[#635BDB]" />
                  Schedule Interview
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveRoute('settings');
                    setProfileOpen(false);
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#202338] hover:bg-[#F7F8FC] transition-colors"
                >
                  <Settings className="h-3.5 w-3.5 text-[#6B7088]" />
                  Workspace Settings
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveRoute('support');
                    setProfileOpen(false);
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#202338] hover:bg-[#F7F8FC] transition-colors"
                >
                  <HelpCircle className="h-3.5 w-3.5 text-[#6B7088]" />
                  Help &amp; Support
                </button>
              </div>
              <div className="border-t border-[#F0F1F6] pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    requestConfirmation({
                      title: 'Reset demonstration data?',
                      description:
                        'This will restore the default 18 demonstration candidate records, interviews, and activity feed.',
                      confirmLabel: 'Reset Demo Data',
                      variant: 'warning',
                      onConfirm: resetDemoData,
                    });
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#E05260] hover:bg-[#E05260]/10 transition-colors"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Demo Data
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
