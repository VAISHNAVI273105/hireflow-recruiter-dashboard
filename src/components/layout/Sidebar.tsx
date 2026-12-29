import React from 'react';
import {
  BarChart3,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Kanban,
  LayoutDashboard,
  Settings,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { useHireFlow } from '../../context/HireFlowContext';
import { PageRoute } from '../../types/recruitment';
import { Avatar } from '../ui/Avatar';

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: {
  id: PageRoute;
  label: string;
  icon: React.ReactNode;
  badgeKey?: 'candidates' | 'interviews';
}[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: <LayoutDashboard className="h-[18px] w-[18px]" />,
  },
  {
    id: 'applicants',
    label: 'Applicants',
    icon: <Users className="h-[18px] w-[18px]" />,
    badgeKey: 'candidates',
  },
  {
    id: 'interviews',
    label: 'Interview Schedule',
    icon: <CalendarClock className="h-[18px] w-[18px]" />,
    badgeKey: 'interviews',
  },
  {
    id: 'pipeline',
    label: 'Hiring Pipeline',
    icon: <Kanban className="h-[18px] w-[18px]" />,
  },
  {
    id: 'reports',
    label: 'Reports & Analytics',
    icon: <BarChart3 className="h-[18px] w-[18px]" />,
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: <Settings className="h-[18px] w-[18px]" />,
  },
];

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) => {
  const { activeRoute, setActiveRoute, candidates, interviews, settings } = useHireFlow();

  const upcomingInterviewsCount = interviews.filter(
    (iv) => iv.status === 'Scheduled' || iv.status === 'Rescheduled'
  ).length;

  const handleSelectRoute = (route: PageRoute) => {
    setActiveRoute(route);
    onCloseMobile();
  };

  const renderSidebarContent = (isMobile = false) => {
    const isCollapsed = collapsed && !isMobile;

    return (
      <div className="flex h-full flex-col bg-[#171B2D] text-white select-none border-r border-white/[0.06]">
        {/* Brand Header */}
        <div
          className={`flex h-16 items-center border-b border-white/[0.07] ${
            isCollapsed ? 'justify-center px-2' : 'justify-between px-4'
          }`}
        >
          <button
            type="button"
            onClick={() => handleSelectRoute('dashboard')}
            className="flex items-center gap-2.5 text-left focus:outline-none group"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#635BDB] text-white shadow-sm ring-1 ring-white/20 transition-transform duration-200 group-hover:scale-105">
              <Sparkles className="h-4 w-4" />
            </div>
            {!isCollapsed && (
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-[15px] font-bold tracking-tight text-white">
                    HireFlow
                  </span>
                  <span className="rounded-md bg-[#635BDB]/25 border border-[#8B83F6]/30 px-1.5 py-0.5 text-[9.5px] font-semibold uppercase tracking-wider text-[#C7C3FF]">
                    Workspace
                  </span>
                </div>
                <p className="text-[11px] text-[#9498AE] truncate">
                  {settings.organizationName}
                </p>
              </div>
            )}
          </button>

          {isMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              className="rounded-lg p-1.5 text-[#9498AE] hover:bg-white/10 hover:text-white transition-colors"
              aria-label="Close navigation menu"
            >
              <X className="h-5 w-5" />
            </button>
          ) : (
            !isCollapsed && (
              <button
                type="button"
                onClick={onToggleCollapse}
                className="hidden lg:inline-flex rounded-lg p-1.5 text-[#9498AE] hover:bg-white/10 hover:text-white transition-colors"
                title="Collapse sidebar"
                aria-label="Collapse sidebar"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            )
          )}
        </div>

        {/* Expand toggle when collapsed */}
        {isCollapsed && (
          <div className="hidden lg:flex justify-center pt-3">
            <button
              type="button"
              onClick={onToggleCollapse}
              className="rounded-lg p-1.5 text-[#9498AE] hover:bg-white/10 hover:text-white transition-colors"
              title="Expand sidebar"
              aria-label="Expand sidebar"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Primary Navigation */}
        <nav
          className="flex-1 space-y-1 px-3 py-4 overflow-y-auto"
          aria-label="Primary Navigation"
        >
          {!isCollapsed && (
            <p className="px-2.5 pb-2 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#7D829B]">
              Recruitment
            </p>
          )}
          {NAV_ITEMS.map((item) => {
            const isActive = activeRoute === item.id;
            const badge =
              item.badgeKey === 'candidates'
                ? candidates.length
                : item.badgeKey === 'interviews'
                ? upcomingInterviewsCount
                : null;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectRoute(item.id)}
                title={isCollapsed ? item.label : undefined}
                className={`group relative flex w-full items-center rounded-xl transition-all duration-150 ${
                  isCollapsed ? 'justify-center px-2 py-2.5' : 'justify-between px-3 py-2.5'
                } ${
                  isActive
                    ? 'bg-[#635BDB] text-white shadow-sm ring-1 ring-white/15'
                    : 'text-[#C2C6DA] hover:bg-white/[0.06] hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`shrink-0 transition-colors ${
                      isActive ? 'text-white' : 'text-[#8D92AA] group-hover:text-white'
                    }`}
                  >
                    {item.icon}
                  </span>
                  {!isCollapsed && (
                    <span className="truncate text-[13.5px] font-medium tracking-[-0.01em]">
                      {item.label}
                    </span>
                  )}
                </div>

                {!isCollapsed && badge !== null && (
                  <span
                    className={`ml-2 rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-white/[0.08] text-[#B8BCD0]'
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Section */}
        <div className="border-t border-white/[0.07] p-3 space-y-2">
          <button
            type="button"
            onClick={() => handleSelectRoute('support')}
            title={isCollapsed ? 'Help & Support' : undefined}
            className={`flex w-full items-center gap-3 rounded-xl transition-colors ${
              isCollapsed ? 'justify-center px-2 py-2.5' : 'px-3 py-2.5'
            } ${
              activeRoute === 'support'
                ? 'bg-[#635BDB] text-white ring-1 ring-white/15'
                : 'text-[#C2C6DA] hover:bg-white/[0.06] hover:text-white'
            }`}
          >
            <HelpCircle
              className={`h-[18px] w-[18px] shrink-0 ${
                activeRoute === 'support' ? 'text-white' : 'text-[#8D92AA]'
              }`}
            />
            {!isCollapsed && (
              <span className="text-[13.5px] font-medium">Help &amp; Support</span>
            )}
          </button>

          <button
            type="button"
            onClick={() => handleSelectRoute('settings')}
            title={
              isCollapsed
                ? `${settings.recruiterName} — ${settings.recruiterRole}`
                : undefined
            }
            className={`flex w-full items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.04] hover:bg-white/[0.08] transition-colors text-left ${
              isCollapsed ? 'justify-center p-2' : 'px-3 py-2.5'
            }`}
          >
            <Avatar name={settings.recruiterName} color="#635BDB" size="sm" />
            {!isCollapsed && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-white">
                  {settings.recruiterName}
                </p>
                <p className="truncate text-[11px] text-[#9498AE]">
                  {settings.recruiterRole}
                </p>
              </div>
            )}
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
      <aside
        className={`hidden lg:block fixed inset-y-0 left-0 z-30 transition-all duration-200 ${
          collapsed ? 'w-[74px]' : 'w-[256px]'
        }`}
      >
        {renderSidebarContent(false)}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-[#171B2D]/60 backdrop-blur-[2px]"
            onClick={onCloseMobile}
          />
          <aside className="fixed inset-y-0 left-0 w-[268px] z-10 shadow-2xl">
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}
    </>
  );
};
