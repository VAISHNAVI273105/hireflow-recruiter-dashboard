import React, { useEffect, useState } from 'react';
import { Calendar, Clock, X } from 'lucide-react';
import { useHireFlow } from '../../context/HireFlowContext';
import { InterviewRound, InterviewStatus, MeetingMode } from '../../types/recruitment';
import { Avatar } from '../ui/Avatar';

const ROUNDS: InterviewRound[] = [
  'Screening Call',
  'Technical Round 1',
  'Technical Round 2',
  'System Design',
  'Hiring Manager',
  'HR & Culture Fit',
];

const MODES: MeetingMode[] = ['Google Meet', 'Zoom', 'On-site', 'Phone'];

const TIME_PRESETS = ['10:00', '11:30', '14:30', '16:00'];

export const ScheduleInterviewModal: React.FC = () => {
  const {
    candidates,
    scheduleModal,
    closeScheduleModal,
    scheduleInterview,
    updateInterview,
  } = useHireFlow();

  const { isOpen, preselectedCandidateId, editingInterview } = scheduleModal;

  const [candidateId, setCandidateId] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('11:30');
  const [duration, setDuration] = useState('45');
  const [round, setRound] = useState<InterviewRound>('Technical Round 1');
  const [interviewerName, setInterviewerName] = useState('');
  const [meetingMode, setMeetingMode] = useState<MeetingMode>('Google Meet');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!isOpen) return;
    if (editingInterview) {
      setCandidateId(editingInterview.candidateId);
      setDate(editingInterview.date);
      setTime(editingInterview.time);
      setDuration(String(editingInterview.duration));
      setRound(editingInterview.round);
      setInterviewerName(editingInterview.interviewerName);
      setMeetingMode(editingInterview.meetingMode);
      setNotes(editingInterview.notes || '');
    } else {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      setCandidateId(preselectedCandidateId || candidates[0]?.id || '');
      setDate(tomorrow.toISOString().slice(0, 10));
      setTime('11:30');
      setDuration('45');
      setRound('Technical Round 1');
      setInterviewerName('Deepak Nair (Staff Engineer)');
      setMeetingMode('Google Meet');
      setNotes('');
    }
    setErrors({});
  }, [isOpen, preselectedCandidateId, editingInterview, candidates]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeScheduleModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, closeScheduleModal]);

  if (!isOpen) return null;

  const selectedCandidate = candidates.find((c) => c.id === candidateId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!candidateId) nextErrors.candidateId = 'Please select a candidate.';
    if (!date) nextErrors.date = 'Select an interview date.';
    if (!time) nextErrors.time = 'Select an interview time.';
    if (!interviewerName.trim()) nextErrors.interviewerName = 'Enter the interviewer name.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    if (!selectedCandidate) return;

    if (editingInterview) {
      const nextStatus: InterviewStatus =
        editingInterview.date !== date || editingInterview.time !== time
          ? 'Rescheduled'
          : editingInterview.status;
      updateInterview(editingInterview.id, {
        candidateId: selectedCandidate.id,
        candidateName: selectedCandidate.fullName,
        candidateRole: selectedCandidate.currentDesignation,
        candidateCompany: selectedCandidate.currentCompany,
        date,
        time,
        duration: parseInt(duration, 10) || 45,
        round,
        interviewerName: interviewerName.trim(),
        meetingMode,
        status: nextStatus,
        notes: notes.trim(),
      });
    } else {
      scheduleInterview({
        candidateId: selectedCandidate.id,
        candidateName: selectedCandidate.fullName,
        candidateRole: selectedCandidate.currentDesignation,
        candidateCompany: selectedCandidate.currentCompany,
        date,
        time,
        duration: parseInt(duration, 10) || 45,
        round,
        interviewerName: interviewerName.trim(),
        meetingMode,
        status: 'Scheduled',
        notes: notes.trim(),
      });
    }
    closeScheduleModal();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#171B2D]/45 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="schedule-modal-title"
    >
      <div className="animate-hf-modal w-full max-w-lg rounded-2xl border border-[#E2E5F0] bg-white shadow-popover overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#EEF0F6] px-6 py-4 bg-[#F7F8FC]/60">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#635BDB]/10 text-[#635BDB]">
              <Calendar className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 id="schedule-modal-title" className="text-base font-bold text-[#202338]">
                {editingInterview ? 'Reschedule / Edit Interview' : 'Schedule Interview'}
              </h2>
              <p className="text-xs text-[#6E738A]">
                Confirm date, time, panelist, and meeting mode.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeScheduleModal}
            className="rounded-xl p-1.5 text-[#6E738A] hover:bg-white hover:text-[#202338]"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#202338]">
              Candidate <span className="text-[#E05260]">*</span>
            </label>
            <select
              value={candidateId}
              onChange={(e) => setCandidateId(e.target.value)}
              disabled={Boolean(editingInterview)}
              className="w-full rounded-xl border border-[#E2E5F0] bg-white px-3.5 py-2 text-sm text-[#202338] focus:border-[#635BDB] focus:outline-none disabled:bg-[#F7F8FC]"
            >
              <option value="">Select a candidate...</option>
              {candidates.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.fullName} — {c.currentDesignation} ({c.currentCompany})
                </option>
              ))}
            </select>
            {errors.candidateId && (
              <p className="mt-1 text-xs text-[#B83240]">{errors.candidateId}</p>
            )}
          </div>

          {selectedCandidate && (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-[#E6E8F2] bg-[#F7F8FC] px-3.5 py-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <Avatar
                  name={selectedCandidate.fullName}
                  color={selectedCandidate.avatarColor}
                  size="xs"
                />
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-[#202338]">
                    {selectedCandidate.fullName}
                  </p>
                  <p className="truncate text-[11px] text-[#6E738A]">
                    {selectedCandidate.currentDesignation} • {selectedCandidate.currentLocation}
                  </p>
                </div>
              </div>
              <span className="shrink-0 rounded-md bg-white border border-[#E2E5F0] px-2 py-0.5 text-[11px] font-medium text-[#52566B]">
                Notice: {selectedCandidate.noticePeriod}
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#202338]">
                Date <span className="text-[#E05260]">*</span>
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl border border-[#E2E5F0] px-3 py-2 text-sm text-[#202338] focus:border-[#635BDB] focus:outline-none"
              />
              {errors.date && <p className="mt-1 text-xs text-[#B83240]">{errors.date}</p>}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#202338]">
                Time <span className="text-[#E05260]">*</span>
              </label>
              <div className="relative">
                <Clock className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#85899E]" />
                <input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full rounded-xl border border-[#E2E5F0] pl-8 pr-3 py-2 text-sm text-[#202338] focus:border-[#635BDB] focus:outline-none"
                />
              </div>
              {errors.time && <p className="mt-1 text-xs text-[#B83240]">{errors.time}</p>}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#202338]">
                Duration
              </label>
              <select
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full rounded-xl border border-[#E2E5F0] bg-white px-3 py-2 text-sm text-[#202338] focus:border-[#635BDB] focus:outline-none"
              >
                <option value="30">30 mins</option>
                <option value="45">45 mins</option>
                <option value="60">60 mins</option>
                <option value="90">90 mins</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-medium text-[#6E738A] mr-1">
              Quick slots:
            </span>
            {TIME_PRESETS.map((slot) => (
              <button
                key={slot}
                type="button"
                onClick={() => setTime(slot)}
                className={`rounded-lg border px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                  time === slot
                    ? 'border-[#635BDB] bg-[#EEF0FF] text-[#635BDB]'
                    : 'border-[#E2E5F0] bg-white text-[#52566B] hover:bg-[#F7F8FC]'
                }`}
              >
                {slot}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#202338]">
                Interview Round
              </label>
              <select
                value={round}
                onChange={(e) => setRound(e.target.value as InterviewRound)}
                className="w-full rounded-xl border border-[#E2E5F0] bg-white px-3.5 py-2 text-sm text-[#202338] focus:border-[#635BDB] focus:outline-none"
              >
                {ROUNDS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#202338]">
                Meeting Mode
              </label>
              <select
                value={meetingMode}
                onChange={(e) => setMeetingMode(e.target.value as MeetingMode)}
                className="w-full rounded-xl border border-[#E2E5F0] bg-white px-3.5 py-2 text-sm text-[#202338] focus:border-[#635BDB] focus:outline-none"
              >
                {MODES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#202338]">
              Interviewer / Panelist <span className="text-[#E05260]">*</span>
            </label>
            <input
              type="text"
              value={interviewerName}
              onChange={(e) => setInterviewerName(e.target.value)}
              placeholder="e.g. Suresh Iyer (Principal Architect)"
              className="w-full rounded-xl border border-[#E2E5F0] px-3.5 py-2 text-sm text-[#202338] focus:border-[#635BDB] focus:outline-none"
            />
            {errors.interviewerName && (
              <p className="mt-1 text-xs text-[#B83240]">{errors.interviewerName}</p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#202338]">
              Interview Brief / Notes
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Focus areas, rubric notes, or meeting link instructions..."
              className="w-full rounded-xl border border-[#E2E5F0] px-3.5 py-2 text-sm text-[#202338] focus:border-[#635BDB] focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={closeScheduleModal}
              className="rounded-xl border border-[#E2E5F0] bg-white px-4 py-2 text-sm font-medium text-[#202338] hover:bg-[#F7F8FC]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#635BDB] px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-[#524AC8]"
            >
              {editingInterview ? 'Update Interview' : 'Confirm Schedule'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
