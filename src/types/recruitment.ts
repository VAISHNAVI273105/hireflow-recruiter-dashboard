export type CandidateStatus =
  | 'New'
  | 'Shortlisted'
  | 'Scheduled'
  | 'On Hold'
  | 'Rejected';

export type InterviewRound =
  | 'Screening Call'
  | 'Technical Round 1'
  | 'Technical Round 2'
  | 'System Design'
  | 'Hiring Manager'
  | 'HR & Culture Fit';

export type InterviewStatus =
  | 'Scheduled'
  | 'Completed'
  | 'Cancelled'
  | 'Rescheduled';

export type MeetingMode = 'Google Meet' | 'Zoom' | 'On-site' | 'Phone';

export type PageRoute =
  | 'dashboard'
  | 'applicants'
  | 'interviews'
  | 'pipeline'
  | 'reports'
  | 'settings'
  | 'support';

export interface Candidate {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  currentLocation: string;
  totalExperience: number;
  currentCompany: string;
  currentDesignation: string;
  previousCompany: string;
  currentCTC: number;
  expectedCTC: number;
  noticePeriod: string;
  currentTenure: string;
  reasonForChange: string;
  skills: string[];
  notes: string;
  resumeName: string;
  resumeSize?: string;
  resumeContent?: string;
  status: CandidateStatus;
  appliedDate: string; // YYYY-MM-DD
  updatedAt: string; // ISO string
  reviewedAt?: string;
  shortlistedAt?: string;
  interviewedAt?: string;
  decisionAt?: string;
  avatarColor: string;
  isDemoRecord?: boolean;
}

export interface Interview {
  id: string;
  candidateId: string;
  candidateName: string;
  candidateRole: string;
  candidateCompany: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm (24h)
  duration: number; // minutes
  round: InterviewRound;
  interviewerName: string;
  meetingMode: MeetingMode;
  status: InterviewStatus;
  notes?: string;
}

export interface ActivityEvent {
  id: string;
  candidateId?: string;
  candidateName: string;
  action: string;
  detail?: string;
  timestamp: string; // ISO string
  type: 'status' | 'interview' | 'create' | 'edit' | 'import' | 'delete';
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  route: PageRoute;
  candidateId?: string;
}

export interface RecruiterSettings {
  recruiterName: string;
  recruiterRole: string;
  recruiterEmail: string;
  organizationName: string;
  defaultRowsPerPage: number;
  emailAlerts: boolean;
  interviewReminders: boolean;
  autoScheduleStatus: boolean;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'info' | 'warning' | 'error';
}
