import React, { useState } from 'react';
import { HireFlowProvider, useHireFlow } from './context/HireFlowContext';
import { Sidebar } from './components/layout/Sidebar';
import { Topbar } from './components/layout/Topbar';
import { DashboardPage } from './pages/DashboardPage';
import { ApplicantsPage } from './pages/ApplicantsPage';
import { InterviewsPage } from './pages/InterviewsPage';
import { PipelinePage } from './pages/PipelinePage';
import { ReportsPage } from './pages/ReportsPage';
import { SettingsPage } from './pages/SettingsPage';
import { SupportPage } from './pages/SupportPage';
import { CandidateFormModal } from './components/modals/CandidateFormModal';
import { CandidateProfileDrawer } from './components/modals/CandidateProfileDrawer';
import { ScheduleInterviewModal } from './components/modals/ScheduleInterviewModal';
import { ConfirmDialog } from './components/ui/ConfirmDialog';
import { ToastContainer } from './components/ui/ToastContainer';

const WorkspaceContent: React.FC = () => {
  const { activeRoute } = useHireFlow();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const renderPage = () => {
    switch (activeRoute) {
      case 'dashboard':
        return <DashboardPage />;
      case 'applicants':
        return <ApplicantsPage />;
      case 'interviews':
        return <InterviewsPage />;
      case 'pipeline':
        return <PipelinePage />;
      case 'reports':
        return <ReportsPage />;
      case 'settings':
        return <SettingsPage />;
      case 'support':
        return <SupportPage />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F8FC] text-[#202338]">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div
        className={`flex min-h-screen flex-col transition-all duration-200 ${
          sidebarCollapsed ? 'lg:pl-[74px]' : 'lg:pl-[256px]'
        }`}
      >
        <Topbar onOpenMobileMenu={() => setMobileMenuOpen(true)} />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 max-w-[1600px] w-full mx-auto">
          {renderPage()}
        </main>

        <footer className="border-t border-[#E8EAF2] bg-white/60 px-6 py-3 text-[11px] text-[#85899E] flex flex-wrap items-center justify-between gap-2">
          <span>
            HireFlow — Smart Recruitment Workspace • Seed records are fictional demonstration data persisted locally in your browser.
          </span>
          <span>v1.0 • LocalStorage Synced</span>
        </footer>
      </div>

      {/* Global Interactive Overlays */}
      <CandidateProfileDrawer />
      <CandidateFormModal />
      <ScheduleInterviewModal />
      <ConfirmDialog />
      <ToastContainer />
    </div>
  );
};

export function App() {
  return (
    <HireFlowProvider>
      <WorkspaceContent />
    </HireFlowProvider>
  );
}

export default App;
