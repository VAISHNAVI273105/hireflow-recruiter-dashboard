import React, { useEffect, useState } from 'react';
import {
  Briefcase,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  Edit3,
  FileText,
  IndianRupee,
  Mail,
  MapPin,
  Pause,
  Phone,
  RefreshCw,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import { useHireFlow } from '../../context/HireFlowContext';
import { CandidateStatus } from '../../types/recruitment';
import { Avatar } from '../ui/Avatar';
import { CandidateStatusBadge, InterviewStatusBadge } from '../ui/StatusBadge';
import {
  formatCTC,
  formatExperience,
  formatShortDate,
  formatTime12h,
} from '../../utils/formatters';

const STATUS_OPTIONS: CandidateStatus[] = [
  'New',
  'Shortlisted',
  'Scheduled',
  'On Hold',
  'Rejected',
];

export const CandidateProfileDrawer: React.FC = () => {
  const {
    candidates,
    interviews,
    profileCandidateId,
    closeCandidateProfile,
    updateCandidateStatus,
    updateCandidate,
    updateInterviewStatus,
    openCandidateForm,
    openScheduleModal,
    deleteCandidate,
    requestConfirmation,
    pushToast,
  } = useHireFlow();

  const candidate = candidates.find((c) => c.id === profileCandidateId) || null;
  const [notesDraft, setNotesDraft] = useState('');
  const [editingNotes, setEditingNotes] = useState(false);

  useEffect(() => {
    if (candidate) {
      setNotesDraft(candidate.notes);
      setEditingNotes(false);
    }
  }, [candidate]);

  useEffect(() => {
    if (!candidate) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeCandidateProfile();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [candidate, closeCandidateProfile]);

  if (!candidate) return null;

  const candidateInterviews = interviews.filter((iv) => iv.candidateId === candidate.id);

  const hasInterview =
    candidate.status === 'Scheduled' ||
    Boolean(candidate.interviewedAt) ||
    candidateInterviews.length > 0;
  const isFinal = candidate.status === 'Rejected' || Boolean(candidate.decisionAt);
  const isShortlisted =
    candidate.status === 'Shortlisted' ||
    candidate.status === 'Scheduled' ||
    Boolean(candidate.shortlistedAt);
  const isReviewed = candidate.status !== 'New' || Boolean(candidate.reviewedAt);

  const hikePercent =
    candidate.currentCTC > 0 && candidate.expectedCTC > 0
      ? Math.round(
          ((candidate.expectedCTC - candidate.currentCTC) / candidate.currentCTC) * 100
        )
      : null;

  const timelineSteps: {
    label: string;
    state: 'done' | 'active' | 'pending' | 'rejected' | 'hold';
    date: string;
  }[] = [
    {
      label: 'Applied',
      state: candidate.status === 'New' ? 'active' : 'done',
      date: formatShortDate(candidate.appliedDate),
    },
    {
      label: 'Reviewed',
      state:
        candidate.status === 'On Hold' && !isShortlisted
          ? 'hold'
          : isReviewed
          ? 'done'
          : 'pending',
      date: candidate.reviewedAt ? formatShortDate(candidate.reviewedAt) : 'Pending',
    },
    {
      label: 'Shortlisted',
      state:
        candidate.status === 'Shortlisted'
          ? 'active'
          : isShortlisted
          ? 'done'
          : 'pending',
      date: candidate.shortlistedAt ? formatShortDate(candidate.shortlistedAt) : 'Pending',
    },
    {
      label: 'Interview',
      state:
        candidate.status === 'Scheduled'
          ? 'active'
          : hasInterview
          ? 'done'
          : 'pending',
      date: candidate.interviewedAt
        ? formatShortDate(candidate.interviewedAt)
        : candidateInterviews[0]
        ? formatShortDate(candidateInterviews[0].date)
        : 'Pending',
    },
    {
      label: 'Final Decision',
      state:
        candidate.status === 'Rejected'
          ? 'rejected'
          : candidate.status === 'On Hold'
          ? 'hold'
          : isFinal
          ? 'done'
          : 'pending',
      date:
        candidate.status === 'Rejected'
          ? 'Rejected'
          : candidate.status === 'On Hold'
          ? 'On Hold'
          : 'In Progress',
    },
  ];

  const handleCopy = (label: string, value: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(value).catch(() => {});
    }
    pushToast({
      title: `${label} copied`,
      description: value,
      variant: 'info',
    });
  };

  const handleDownloadResume = () => {
    const content = [
      `HIREFLOW CANDIDATE RESUME SUMMARY`,
      `==================================`,
      `Name: ${candidate.fullName}`,
      `Email: ${candidate.email}`,
      `Phone: ${candidate.phone}`,
      `Location: ${candidate.currentLocation}`,
      `Current Role: ${candidate.currentDesignation} at ${candidate.currentCompany}`,
      `Experience: ${formatExperience(candidate.totalExperience)}`,
      `Tenure: ${candidate.currentTenure}`,
      `Current CTC: ${formatCTC(candidate.currentCTC)} | Expected CTC: ${formatCTC(
        candidate.expectedCTC
      )}`,
      `Notice Period: ${candidate.noticePeriod}`,
      `Skills: ${candidate.skills.join(', ')}`,
      `Reason for Change: ${candidate.reasonForChange}`,
      `Recruiter Notes: ${candidate.notes}`,
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = candidate.resumeName.replace(/\.(pdf|docx?)$/i, '') + '_Summary.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    pushToast({
      title: 'Resume summary downloaded',
      description: `Downloaded profile file for ${candidate.fullName}.`,
      variant: 'info',
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#171B2D]/45 backdrop-blur-[2px]">
      <div className="fixed inset-0" onClick={closeCandidateProfile} />
      <aside
        className="animate-hf-drawer relative z-10 flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl border-l border-[#E2E5F0]"
        role="dialog"
        aria-modal="true"
        aria-label={`Profile for ${candidate.fullName}`}
      >
        {/* Drawer Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#EEF0F6] px-6 py-5 bg-[#F7F8FC]/75">
          <div className="flex items-start gap-4 min-w-0">
            <Avatar name={candidate.fullName} color={candidate.avatarColor} size="lg" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-bold tracking-tight text-[#202338] truncate">
                  {candidate.fullName}
                </h2>
                <CandidateStatusBadge status={candidate.status} size="md" />
                {candidate.isDemoRecord && (
                  <span className="rounded-md bg-[#EEF0FF] border border-[#635BDB]/15 px-2 py-0.5 text-[10px] font-semibold text-[#635BDB]">
                    Demo Record
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-sm font-medium text-[#4B4F66]">
                {candidate.currentDesignation} at{' '}
                <span className="text-[#202338] font-semibold">
                  {candidate.currentCompany}
                </span>
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-[#6E738A]">
                <button
                  type="button"
                  onClick={() => handleCopy('Email', candidate.email)}
                  className="inline-flex items-center gap-1.5 rounded-md hover:bg-white hover:text-[#202338] px-1.5 py-0.5 -ml-1.5 transition-colors"
                  title="Copy email"
                >
                  <Mail className="h-3.5 w-3.5 text-[#635BDB]" />
                  <span>{candidate.email}</span>
                  <Copy className="h-3 w-3 opacity-50" />
                </button>
                <button
                  type="button"
                  onClick={() => handleCopy('Phone', candidate.phone)}
                  className="inline-flex items-center gap-1.5 rounded-md hover:bg-white hover:text-[#202338] px-1.5 py-0.5 transition-colors"
                  title="Copy phone"
                >
                  <Phone className="h-3.5 w-3.5 text-[#635BDB]" />
                  <span>{candidate.phone}</span>
                </button>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-[#85899E]" />
                  {candidate.currentLocation}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={closeCandidateProfile}
            className="rounded-xl p-2 text-[#6E738A] hover:bg-white hover:text-[#202338] transition-colors"
            aria-label="Close profile drawer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Action Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EEF0F6] px-6 py-3 bg-white">
          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-[#6E738A]">Stage:</label>
            <select
              value={candidate.status}
              onChange={(e) =>
                updateCandidateStatus(candidate.id, e.target.value as CandidateStatus)
              }
              className="rounded-xl border border-[#E2E5F0] bg-[#F7F8FC] px-3 py-1.5 text-xs font-semibold text-[#202338] focus:border-[#635BDB] focus:outline-none"
            >
              {STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => openScheduleModal(candidate.id)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#635BDB] px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-[#524AC8] transition-colors"
            >
              <Calendar className="h-3.5 w-3.5" />
              Schedule Interview
            </button>
            <button
              type="button"
              onClick={() => openCandidateForm(candidate)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E5F0] bg-white px-3 py-1.5 text-xs font-semibold text-[#202338] hover:bg-[#F7F8FC] transition-colors"
            >
              <Edit3 className="h-3.5 w-3.5" />
              Edit
            </button>
            <button
              type="button"
              onClick={() =>
                requestConfirmation({
                  title: `Delete ${candidate.fullName}?`,
                  description:
                    'This permanently deletes the candidate profile and any linked interviews.',
                  confirmLabel: 'Delete Candidate',
                  variant: 'danger',
                  onConfirm: () => deleteCandidate(candidate.id),
                })
              }
              className="inline-flex items-center justify-center rounded-xl border border-[#E05260]/25 bg-[#E05260]/[0.06] p-1.5 text-[#B83240] hover:bg-[#E05260]/15 transition-colors"
              title="Delete Candidate"
              aria-label="Delete Candidate"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {/* Hiring Timeline */}
          <section className="rounded-2xl border border-[#E6E8F2] bg-[#F7F8FC]/70 p-4">
            <h3 className="mb-4 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#6E738A]">
              Hiring Timeline
            </h3>
            <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
              {timelineSteps.map((step, idx) => {
                const lineActive =
                  idx < timelineSteps.length - 1 &&
                  timelineSteps[idx + 1].state !== 'pending';
                return (
                  <div
                    key={step.label}
                    className="relative flex flex-col items-center text-center"
                  >
                    {idx < timelineSteps.length - 1 && (
                      <div
                        className={`absolute top-3.5 left-1/2 w-full h-[2px] ${
                          lineActive ? 'bg-[#635BDB]' : 'bg-[#DFE2EE]'
                        }`}
                      />
                    )}
                    <div
                      className={`relative z-10 flex h-7 w-7 items-center justify-center rounded-full border-2 text-[11px] font-bold transition-colors ${
                        step.state === 'rejected'
                          ? 'border-[#E05260] bg-[#E05260] text-white'
                          : step.state === 'hold'
                          ? 'border-[#E6A23C] bg-[#E6A23C] text-white'
                          : step.state === 'active'
                          ? 'border-[#635BDB] bg-[#635BDB] text-white ring-4 ring-[#635BDB]/15'
                          : step.state === 'done'
                          ? 'border-[#635BDB] bg-white text-[#635BDB]'
                          : 'border-[#DFE2EE] bg-white text-[#85899E]'
                      }`}
                    >
                      {step.state === 'rejected' ? (
                        <X className="h-3.5 w-3.5" />
                      ) : step.state === 'hold' ? (
                        <Pause className="h-3 w-3" />
                      ) : step.state === 'done' || step.state === 'active' ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        idx + 1
                      )}
                    </div>
                    <p className="mt-2 text-[11px] font-semibold text-[#202338] leading-tight">
                      {step.label}
                    </p>
                    <p className="mt-0.5 text-[10px] text-[#6E738A] tabular-nums">
                      {step.date}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Key Professional Metrics */}
          <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl border border-[#E6E8F2] bg-white p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#6E738A]">
                <Briefcase className="h-3.5 w-3.5 text-[#635BDB]" />
                Experience
              </div>
              <p className="mt-1.5 text-sm font-bold text-[#202338] tabular-nums">
                {formatExperience(candidate.totalExperience)}
              </p>
            </div>
            <div className="rounded-xl border border-[#E6E8F2] bg-white p-3.5">
              <div className="flex items-center justify-between gap-1 text-[11px] font-medium text-[#6E738A]">
                <span className="inline-flex items-center gap-1">
                  <IndianRupee className="h-3.5 w-3.5 text-[#16A36A]" />
                  CTC (LPA)
                </span>
                {hikePercent !== null && (
                  <span className="rounded bg-[#16A36A]/10 px-1.5 py-0.2 text-[10px] font-bold text-[#117A4F] tabular-nums">
                    +{hikePercent}%
                  </span>
                )}
              </div>
              <p className="mt-1.5 text-sm font-bold text-[#202338] tabular-nums">
                {candidate.currentCTC} → {candidate.expectedCTC}
              </p>
            </div>
            <div className="rounded-xl border border-[#E6E8F2] bg-white p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#6E738A]">
                <Clock className="h-3.5 w-3.5 text-[#E6A23C]" />
                Tenure
              </div>
              <p className="mt-1.5 text-sm font-bold text-[#202338]">
                {candidate.currentTenure}
              </p>
            </div>
            <div className="rounded-xl border border-[#E6E8F2] bg-white p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#6E738A]">
                <Building2 className="h-3.5 w-3.5 text-[#8B83F6]" />
                Notice Period
              </div>
              <p className="mt-1.5 text-sm font-bold text-[#202338]">
                {candidate.noticePeriod}
              </p>
            </div>
          </section>

          {/* Career Context */}
          <section className="space-y-3 rounded-2xl border border-[#E6E8F2] p-4">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#6E738A]">
              Experience &amp; Career Context
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-[#6E738A]">Current Company:</span>{' '}
                <span className="font-semibold text-[#202338]">
                  {candidate.currentCompany}
                </span>
              </div>
              <div>
                <span className="text-[#6E738A]">Previous Company:</span>{' '}
                <span className="font-semibold text-[#202338]">
                  {candidate.previousCompany || 'Not specified'}
                </span>
              </div>
              <div>
                <span className="text-[#6E738A]">Applied Date:</span>{' '}
                <span className="font-semibold text-[#202338] tabular-nums">
                  {formatShortDate(candidate.appliedDate)}
                </span>
              </div>
              <div>
                <span className="text-[#6E738A]">Location:</span>{' '}
                <span className="font-semibold text-[#202338]">
                  {candidate.currentLocation}
                </span>
              </div>
            </div>
            <div className="rounded-xl border border-[#EEF0F6] bg-[#F7F8FC] p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6E738A]">
                Reason for Change
              </p>
              <p className="mt-1 text-sm text-[#202338] leading-relaxed">
                {candidate.reasonForChange}
              </p>
            </div>
          </section>

          {/* Skills */}
          <section>
            <h3 className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#6E738A]">
              Key Skills
            </h3>
            <div className="flex flex-wrap gap-2">
              {candidate.skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-lg border border-[#E2E5F0] bg-[#F7F8FC] px-2.5 py-1 text-xs font-medium text-[#202338]"
                >
                  {skill}
                </span>
              ))}
            </div>
          </section>

          {/* Recruiter Notes */}
          <section className="rounded-2xl border border-[#E6E8F2] p-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#6E738A]">
                Recruiter Notes
              </h3>
              {!editingNotes ? (
                <button
                  type="button"
                  onClick={() => setEditingNotes(true)}
                  className="text-xs font-semibold text-[#635BDB] hover:underline"
                >
                  Edit Notes
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setNotesDraft(candidate.notes);
                      setEditingNotes(false);
                    }}
                    className="text-xs font-medium text-[#6E738A] hover:text-[#202338]"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      updateCandidate(candidate.id, { notes: notesDraft.trim() });
                      setEditingNotes(false);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#635BDB] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#524AC8]"
                  >
                    <Save className="h-3 w-3" />
                    Save
                  </button>
                </div>
              )}
            </div>
            {editingNotes ? (
              <textarea
                rows={3}
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
                className="w-full rounded-xl border border-[#635BDB] bg-white p-2.5 text-sm text-[#202338] focus:outline-none focus:ring-2 focus:ring-[#635BDB]/15"
              />
            ) : (
              <p className="text-sm text-[#4B4F66] leading-relaxed">
                {candidate.notes || 'No evaluation notes added yet.'}
              </p>
            )}
          </section>

          {/* Resume Section */}
          <section className="rounded-2xl border border-[#E6E8F2] p-4">
            <h3 className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#6E738A]">
              Resume &amp; Documents
            </h3>
            <div className="flex items-center justify-between gap-3 rounded-xl border border-[#E2E5F0] bg-[#F7F8FC] px-4 py-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#635BDB]/10 text-[#635BDB]">
                  <FileText className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#202338]">
                    {candidate.resumeName}
                  </p>
                  <p className="text-xs text-[#6E738A]">
                    {candidate.resumeSize || 'PDF Document'} • Ready for review
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleDownloadResume}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#E2E5F0] bg-white px-3 py-1.5 text-xs font-semibold text-[#202338] hover:bg-[#EEF0FF] hover:text-[#635BDB] transition-colors"
              >
                <Download className="h-3.5 w-3.5 text-[#635BDB]" />
                Download
              </button>
            </div>
          </section>

          {/* Interviews */}
          <section>
            <div className="mb-2.5 flex items-center justify-between">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#6E738A]">
                Interviews ({candidateInterviews.length})
              </h3>
              <button
                type="button"
                onClick={() => openScheduleModal(candidate.id)}
                className="text-xs font-semibold text-[#635BDB] hover:underline"
              >
                + Book Interview
              </button>
            </div>
            {candidateInterviews.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[#D8DCEB] py-5 text-center text-xs text-[#6E738A]">
                No interviews scheduled yet for {candidate.fullName}.
              </p>
            ) : (
              <div className="space-y-2.5">
                {candidateInterviews.map((iv) => (
                  <div
                    key={iv.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-xl border border-[#E6E8F2] bg-white p-3.5"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-xs font-semibold text-[#202338]">{iv.round}</p>
                        <InterviewStatusBadge status={iv.status} />
                      </div>
                      <p className="mt-1 text-[11.5px] text-[#6E738A]">
                        {formatShortDate(iv.date)} at {formatTime12h(iv.time)} •{' '}
                        {iv.interviewerName} ({iv.meetingMode})
                      </p>
                    </div>
                    {(iv.status === 'Scheduled' || iv.status === 'Rescheduled') && (
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => updateInterviewStatus(iv.id, 'Completed')}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#16A36A]/10 px-2 py-1 text-[11px] font-semibold text-[#117A4F] hover:bg-[#16A36A]/20"
                        >
                          <CheckCircle2 className="h-3 w-3" />
                          Complete
                        </button>
                        <button
                          type="button"
                          onClick={() => openScheduleModal(candidate.id, iv)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#E2E5F0] px-2 py-1 text-[11px] font-medium text-[#202338] hover:bg-[#F7F8FC]"
                        >
                          <RefreshCw className="h-3 w-3 text-[#635BDB]" />
                          Reschedule
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </aside>
    </div>
  );
};
