import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  ActivityEvent,
  AppNotification,
  Candidate,
  CandidateStatus,
  Interview,
  InterviewStatus,
  PageRoute,
  RecruiterSettings,
  ToastMessage,
} from '../types/recruitment';
import {
  AVATAR_PALETTE,
  createSeedActivities,
  createSeedCandidates,
  createSeedInterviews,
  createSeedNotifications,
  DEFAULT_SETTINGS,
} from '../data/seedData';

const STORAGE_KEYS = {
  candidates: 'hireflow_candidates_v1',
  interviews: 'hireflow_interviews_v1',
  activities: 'hireflow_activities_v1',
  notifications: 'hireflow_notifications_v1',
  settings: 'hireflow_settings_v1',
};

function loadFromStorage<T>(key: string, fallback: () => T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback();
    return JSON.parse(raw) as T;
  } catch {
    return fallback();
  }
}

export interface ConfirmDialogState {
  isOpen: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  variant?: 'danger' | 'warning' | 'primary';
  onConfirm: () => void;
}

export type CandidateInput = Omit<
  Candidate,
  'id' | 'appliedDate' | 'updatedAt' | 'avatarColor'
> & {
  appliedDate?: string;
};

export type InterviewInput = Omit<Interview, 'id'>;

interface HireFlowContextValue {
  candidates: Candidate[];
  interviews: Interview[];
  activities: ActivityEvent[];
  notifications: AppNotification[];
  settings: RecruiterSettings;
  toasts: ToastMessage[];
  activeRoute: PageRoute;
  setActiveRoute: (route: PageRoute) => void;
  globalSearch: string;
  setGlobalSearch: (q: string) => void;
  profileCandidateId: string | null;
  openCandidateProfile: (id: string) => void;
  closeCandidateProfile: () => void;
  candidateFormModal: { isOpen: boolean; editingCandidate: Candidate | null };
  openCandidateForm: (candidate?: Candidate | null) => void;
  closeCandidateForm: () => void;
  scheduleModal: {
    isOpen: boolean;
    preselectedCandidateId?: string;
    editingInterview?: Interview | null;
  };
  openScheduleModal: (candidateId?: string, interview?: Interview | null) => void;
  closeScheduleModal: () => void;
  confirmDialog: ConfirmDialogState | null;
  requestConfirmation: (config: Omit<ConfirmDialogState, 'isOpen'>) => void;
  closeConfirmation: () => void;
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
  addCandidate: (input: CandidateInput) => Candidate;
  updateCandidate: (id: string, updates: Partial<Candidate>) => void;
  updateCandidateStatus: (id: string, status: CandidateStatus) => void;
  bulkUpdateStatus: (ids: string[], status: CandidateStatus) => void;
  deleteCandidate: (id: string) => void;
  bulkDeleteCandidates: (ids: string[]) => void;
  importCandidates: (newCandidates: Candidate[]) => void;
  scheduleInterview: (input: InterviewInput) => Interview;
  updateInterview: (id: string, updates: Partial<Interview>) => void;
  updateInterviewStatus: (id: string, status: InterviewStatus) => void;
  deleteInterview: (id: string) => void;
  updateSettings: (updates: Partial<RecruiterSettings>) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  resetDemoData: () => void;
}

const HireFlowContext = createContext<HireFlowContextValue | null>(null);

export const HireFlowProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [candidates, setCandidates] = useState<Candidate[]>(() =>
    loadFromStorage(STORAGE_KEYS.candidates, createSeedCandidates)
  );
  const [interviews, setInterviews] = useState<Interview[]>(() =>
    loadFromStorage(STORAGE_KEYS.interviews, createSeedInterviews)
  );
  const [activities, setActivities] = useState<ActivityEvent[]>(() =>
    loadFromStorage(STORAGE_KEYS.activities, createSeedActivities)
  );
  const [notifications, setNotifications] = useState<AppNotification[]>(() =>
    loadFromStorage(STORAGE_KEYS.notifications, createSeedNotifications)
  );
  const [settings, setSettings] = useState<RecruiterSettings>(() =>
    loadFromStorage(STORAGE_KEYS.settings, () => DEFAULT_SETTINGS)
  );

  const [activeRoute, setActiveRoute] = useState<PageRoute>('dashboard');
  const [globalSearch, setGlobalSearch] = useState('');
  const [profileCandidateId, setProfileCandidateId] = useState<string | null>(null);
  const [candidateFormModal, setCandidateFormModal] = useState<{
    isOpen: boolean;
    editingCandidate: Candidate | null;
  }>({ isOpen: false, editingCandidate: null });
  const [scheduleModal, setScheduleModal] = useState<{
    isOpen: boolean;
    preselectedCandidateId?: string;
    editingInterview?: Interview | null;
  }>({ isOpen: false });
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogState | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.candidates, JSON.stringify(candidates));
    } catch {
      // Ignore storage quota issues
    }
  }, [candidates]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.interviews, JSON.stringify(interviews));
    } catch {
      // Ignore
    }
  }, [interviews]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.activities, JSON.stringify(activities));
    } catch {
      // Ignore
    }
  }, [activities]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.notifications, JSON.stringify(notifications));
    } catch {
      // Ignore
    }
  }, [notifications]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
    } catch {
      // Ignore
    }
  }, [settings]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastMessage, 'id'>) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { ...toast, id }]);
      setTimeout(() => {
        dismissToast(id);
      }, 3800);
    },
    [dismissToast]
  );

  const appendActivity = useCallback((event: Omit<ActivityEvent, 'id' | 'timestamp'>) => {
    const newEvent: ActivityEvent = {
      ...event,
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString(),
    };
    setActivities((prev) => [newEvent, ...prev].slice(0, 40));
  }, []);

  const appendNotification = useCallback(
    (notif: Omit<AppNotification, 'id' | 'timestamp' | 'read'>) => {
      const item: AppNotification = {
        ...notif,
        id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: new Date().toISOString(),
        read: false,
      };
      setNotifications((prev) => [item, ...prev].slice(0, 20));
    },
    []
  );

  const addCandidate = useCallback(
    (input: CandidateInput): Candidate => {
      const nowIso = new Date().toISOString();
      const status = input.status || 'New';
      const created: Candidate = {
        ...input,
        id: `cand-${Date.now()}`,
        status,
        appliedDate: input.appliedDate || nowIso.slice(0, 10),
        updatedAt: nowIso,
        reviewedAt: status !== 'New' ? nowIso : undefined,
        shortlistedAt:
          status === 'Shortlisted' || status === 'Scheduled' ? nowIso : undefined,
        interviewedAt: status === 'Scheduled' ? nowIso : undefined,
        decisionAt: status === 'Rejected' ? nowIso : undefined,
        avatarColor: AVATAR_PALETTE[Math.floor(Math.random() * AVATAR_PALETTE.length)],
        isDemoRecord: false,
      };

      setCandidates((prev) => [created, ...prev]);
      appendActivity({
        candidateId: created.id,
        candidateName: created.fullName,
        action: 'added to candidate database',
        detail: `${created.currentDesignation} • ${created.currentCompany}`,
        type: 'create',
      });
      appendNotification({
        title: 'Candidate added',
        message: `${created.fullName} (${created.currentDesignation}) was added to Applicants.`,
        route: 'applicants',
        candidateId: created.id,
      });
      pushToast({
        title: 'Candidate saved',
        description: `${created.fullName} has been added to your pipeline.`,
        variant: 'success',
      });
      return created;
    },
    [appendActivity, appendNotification, pushToast]
  );

  const updateCandidate = useCallback(
    (id: string, updates: Partial<Candidate>) => {
      const nowIso = new Date().toISOString();
      let updatedName = '';
      setCandidates((prev) =>
        prev.map((c) => {
          if (c.id !== id) return c;
          updatedName = updates.fullName ?? c.fullName;
          return {
            ...c,
            ...updates,
            updatedAt: nowIso,
          };
        })
      );
      if (updatedName) {
        appendActivity({
          candidateId: id,
          candidateName: updatedName,
          action: 'profile details updated',
          type: 'edit',
        });
        pushToast({
          title: 'Candidate updated',
          description: `Changes to ${updatedName}'s profile have been saved.`,
          variant: 'success',
        });
      }
    },
    [appendActivity, pushToast]
  );

  const updateCandidateStatus = useCallback(
    (id: string, status: CandidateStatus) => {
      const nowIso = new Date().toISOString();
      let targetName = '';
      setCandidates((prev) =>
        prev.map((c) => {
          if (c.id !== id) return c;
          targetName = c.fullName;
          return {
            ...c,
            status,
            updatedAt: nowIso,
            reviewedAt: c.reviewedAt || (status !== 'New' ? nowIso : undefined),
            shortlistedAt:
              status === 'Shortlisted' || status === 'Scheduled'
                ? c.shortlistedAt || nowIso
                : c.shortlistedAt,
            interviewedAt:
              status === 'Scheduled' ? c.interviewedAt || nowIso : c.interviewedAt,
            decisionAt: status === 'Rejected' ? nowIso : c.decisionAt,
          };
        })
      );

      if (targetName) {
        appendActivity({
          candidateId: id,
          candidateName: targetName,
          action: `status updated to ${status}`,
          type: 'status',
        });
        pushToast({
          title: 'Status updated',
          description: `${targetName} is now marked as ${status}.`,
          variant: 'success',
        });
      }
    },
    [appendActivity, pushToast]
  );

  const bulkUpdateStatus = useCallback(
    (ids: string[], status: CandidateStatus) => {
      if (ids.length === 0) return;
      const nowIso = new Date().toISOString();
      const idSet = new Set(ids);
      setCandidates((prev) =>
        prev.map((c) => {
          if (!idSet.has(c.id)) return c;
          return {
            ...c,
            status,
            updatedAt: nowIso,
            reviewedAt: c.reviewedAt || (status !== 'New' ? nowIso : undefined),
            shortlistedAt:
              status === 'Shortlisted' || status === 'Scheduled'
                ? c.shortlistedAt || nowIso
                : c.shortlistedAt,
            interviewedAt:
              status === 'Scheduled' ? c.interviewedAt || nowIso : c.interviewedAt,
            decisionAt: status === 'Rejected' ? nowIso : c.decisionAt,
          };
        })
      );
      appendActivity({
        candidateName: `${ids.length} candidates`,
        action: `bulk moved to ${status}`,
        type: 'status',
      });
      pushToast({
        title: 'Bulk status updated',
        description: `${ids.length} candidate${ids.length > 1 ? 's' : ''} moved to ${status}.`,
        variant: 'success',
      });
    },
    [appendActivity, pushToast]
  );

  const deleteCandidate = useCallback(
    (id: string) => {
      const target = candidates.find((c) => c.id === id);
      setCandidates((prev) => prev.filter((c) => c.id !== id));
      setInterviews((prev) => prev.filter((iv) => iv.candidateId !== id));
      if (profileCandidateId === id) {
        setProfileCandidateId(null);
      }
      if (target) {
        appendActivity({
          candidateName: target.fullName,
          action: 'removed from pipeline',
          type: 'delete',
        });
        pushToast({
          title: 'Candidate deleted',
          description: `${target.fullName} has been permanently removed.`,
          variant: 'info',
        });
      }
    },
    [candidates, profileCandidateId, appendActivity, pushToast]
  );

  const bulkDeleteCandidates = useCallback(
    (ids: string[]) => {
      if (ids.length === 0) return;
      const idSet = new Set(ids);
      setCandidates((prev) => prev.filter((c) => !idSet.has(c.id)));
      setInterviews((prev) => prev.filter((iv) => !idSet.has(iv.candidateId)));
      if (profileCandidateId && idSet.has(profileCandidateId)) {
        setProfileCandidateId(null);
      }
      appendActivity({
        candidateName: `${ids.length} candidates`,
        action: 'removed via bulk delete',
        type: 'delete',
      });
      pushToast({
        title: 'Candidates deleted',
        description: `${ids.length} candidate${ids.length > 1 ? 's' : ''} removed.`,
        variant: 'info',
      });
    },
    [profileCandidateId, appendActivity, pushToast]
  );

  const importCandidates = useCallback(
    (newCandidates: Candidate[]) => {
      if (newCandidates.length === 0) return;
      setCandidates((prev) => [...newCandidates, ...prev]);
      appendActivity({
        candidateName: `${newCandidates.length} imported candidates`,
        action: 'imported from CSV',
        type: 'import',
      });
      appendNotification({
        title: 'CSV import completed',
        message: `${newCandidates.length} new candidate records imported successfully.`,
        route: 'applicants',
      });
      pushToast({
        title: 'CSV imported',
        description: `${newCandidates.length} candidate${newCandidates.length > 1 ? 's' : ''} added.`,
        variant: 'success',
      });
    },
    [appendActivity, appendNotification, pushToast]
  );

  const scheduleInterview = useCallback(
    (input: InterviewInput): Interview => {
      const created: Interview = {
        ...input,
        id: `int-${Date.now()}`,
      };
      setInterviews((prev) => [created, ...prev]);

      if (settings.autoScheduleStatus) {
        const nowIso = new Date().toISOString();
        setCandidates((prev) =>
          prev.map((c) =>
            c.id === input.candidateId
              ? {
                  ...c,
                  status: 'Scheduled',
                  updatedAt: nowIso,
                  reviewedAt: c.reviewedAt || nowIso,
                  shortlistedAt: c.shortlistedAt || nowIso,
                  interviewedAt: nowIso,
                }
              : c
          )
        );
      }

      appendActivity({
        candidateId: input.candidateId,
        candidateName: input.candidateName,
        action: `scheduled for ${input.round}`,
        detail: `${input.date} at ${input.time} • ${input.interviewerName}`,
        type: 'interview',
      });
      appendNotification({
        title: 'Interview scheduled',
        message: `${input.candidateName} — ${input.round} on ${input.date} at ${input.time}.`,
        route: 'interviews',
        candidateId: input.candidateId,
      });
      pushToast({
        title: 'Interview scheduled',
        description: `${input.round} booked for ${input.candidateName}.`,
        variant: 'success',
      });
      return created;
    },
    [settings.autoScheduleStatus, appendActivity, appendNotification, pushToast]
  );

  const updateInterview = useCallback(
    (id: string, updates: Partial<Interview>) => {
      let target: Interview | undefined;
      setInterviews((prev) =>
        prev.map((iv) => {
          if (iv.id !== id) return iv;
          target = { ...iv, ...updates };
          return target;
        })
      );
      if (target) {
        appendActivity({
          candidateId: target.candidateId,
          candidateName: target.candidateName,
          action: `interview updated (${target.status})`,
          detail: `${target.round} • ${target.date} ${target.time}`,
          type: 'interview',
        });
        pushToast({
          title: 'Interview updated',
          description: `${target.candidateName}'s ${target.round} has been updated.`,
          variant: 'success',
        });
      }
    },
    [appendActivity, pushToast]
  );

  const updateInterviewStatus = useCallback(
    (id: string, status: InterviewStatus) => {
      updateInterview(id, { status });
    },
    [updateInterview]
  );

  const deleteInterview = useCallback(
    (id: string) => {
      const target = interviews.find((iv) => iv.id === id);
      setInterviews((prev) => prev.filter((iv) => iv.id !== id));
      if (target) {
        appendActivity({
          candidateId: target.candidateId,
          candidateName: target.candidateName,
          action: `removed ${target.round} interview`,
          type: 'delete',
        });
        pushToast({
          title: 'Interview removed',
          description: `${target.round} for ${target.candidateName} was deleted.`,
          variant: 'info',
        });
      }
    },
    [interviews, appendActivity, pushToast]
  );

  const updateSettings = useCallback(
    (updates: Partial<RecruiterSettings>) => {
      setSettings((prev) => ({ ...prev, ...updates }));
      pushToast({
        title: 'Settings saved',
        description: 'Workspace preferences updated.',
        variant: 'success',
      });
    },
    [pushToast]
  );

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const resetDemoData = useCallback(() => {
    setCandidates(createSeedCandidates());
    setInterviews(createSeedInterviews());
    setActivities(createSeedActivities());
    setNotifications(createSeedNotifications());
    setSettings(DEFAULT_SETTINGS);
    pushToast({
      title: 'Demo data restored',
      description: 'Sample Indian recruitment dataset has been reset.',
      variant: 'info',
    });
  }, [pushToast]);

  const openCandidateProfile = useCallback((id: string) => {
    setProfileCandidateId(id);
  }, []);

  const closeCandidateProfile = useCallback(() => {
    setProfileCandidateId(null);
  }, []);

  const openCandidateForm = useCallback((candidate: Candidate | null = null) => {
    setCandidateFormModal({ isOpen: true, editingCandidate: candidate });
  }, []);

  const closeCandidateForm = useCallback(() => {
    setCandidateFormModal({ isOpen: false, editingCandidate: null });
  }, []);

  const openScheduleModal = useCallback(
    (preselectedCandidateId?: string, editingInterview: Interview | null = null) => {
      setScheduleModal({ isOpen: true, preselectedCandidateId, editingInterview });
    },
    []
  );

  const closeScheduleModal = useCallback(() => {
    setScheduleModal({ isOpen: false });
  }, []);

  const requestConfirmation = useCallback(
    (config: Omit<ConfirmDialogState, 'isOpen'>) => {
      setConfirmDialog({ ...config, isOpen: true });
    },
    []
  );

  const closeConfirmation = useCallback(() => {
    setConfirmDialog(null);
  }, []);

  return (
    <HireFlowContext.Provider
      value={{
        candidates,
        interviews,
        activities,
        notifications,
        settings,
        toasts,
        activeRoute,
        setActiveRoute,
        globalSearch,
        setGlobalSearch,
        profileCandidateId,
        openCandidateProfile,
        closeCandidateProfile,
        candidateFormModal,
        openCandidateForm,
        closeCandidateForm,
        scheduleModal,
        openScheduleModal,
        closeScheduleModal,
        confirmDialog,
        requestConfirmation,
        closeConfirmation,
        pushToast,
        dismissToast,
        addCandidate,
        updateCandidate,
        updateCandidateStatus,
        bulkUpdateStatus,
        deleteCandidate,
        bulkDeleteCandidates,
        importCandidates,
        scheduleInterview,
        updateInterview,
        updateInterviewStatus,
        deleteInterview,
        updateSettings,
        markNotificationRead,
        markAllNotificationsRead,
        resetDemoData,
      }}
    >
      {children}
    </HireFlowContext.Provider>
  );
};

export function useHireFlow(): HireFlowContextValue {
  const ctx = useContext(HireFlowContext);
  if (!ctx) {
    throw new Error('useHireFlow must be used within a HireFlowProvider');
  }
  return ctx;
}
