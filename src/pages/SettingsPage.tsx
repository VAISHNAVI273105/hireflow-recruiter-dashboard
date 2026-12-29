import React, { useState } from 'react';
import { RotateCcw, Save, ShieldCheck, Sliders } from 'lucide-react';
import { useHireFlow } from '../context/HireFlowContext';
import { Avatar } from '../components/ui/Avatar';

const ToggleSwitch: React.FC<{
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}> = ({ checked, onChange, label }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    onClick={() => onChange(!checked)}
    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#635BDB]/30 ${
      checked ? 'bg-[#635BDB]' : 'bg-[#D5D9EA]'
    }`}
  >
    <span
      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition duration-200 ${
        checked ? 'translate-x-5' : 'translate-x-0'
      }`}
    />
  </button>
);

export const SettingsPage: React.FC = () => {
  const { settings, updateSettings, resetDemoData, requestConfirmation } = useHireFlow();

  const [form, setForm] = useState(settings);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(form);
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-[-0.02em] text-[#202338]">Settings</h1>
        <p className="mt-1 text-sm text-[#6E738A]">
          Configure your recruiter profile, workspace defaults, and automation preferences.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-5">
        {/* Profile Card */}
        <section className="rounded-2xl border border-[#E6E8F2] bg-white p-6 shadow-card space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4.5 w-4.5 text-[#635BDB]" />
              <h2 className="text-base font-semibold tracking-tight text-[#202338]">
                Recruiter Profile
              </h2>
            </div>

            <div className="flex items-center gap-2.5 rounded-xl border border-[#E6E8F2] bg-[#F7F8FC] px-3 py-1.5">
              <Avatar name={form.recruiterName || 'Recruiter'} color="#635BDB" size="xs" />
              <div>
                <p className="text-xs font-semibold text-[#202338] leading-tight">
                  {form.recruiterName || 'Recruiter'}
                </p>
                <p className="text-[10.5px] text-[#6E738A] leading-tight">
                  {form.organizationName}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#202338]">
                Recruiter Name
              </label>
              <input
                type="text"
                required
                value={form.recruiterName}
                onChange={(e) => setForm({ ...form, recruiterName: e.target.value })}
                className="w-full rounded-xl border border-[#E2E5F0] px-3.5 py-2 text-sm text-[#202338] focus:border-[#635BDB] focus:outline-none focus:ring-2 focus:ring-[#635BDB]/15"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#202338]">
                Role / Title
              </label>
              <input
                type="text"
                required
                value={form.recruiterRole}
                onChange={(e) => setForm({ ...form, recruiterRole: e.target.value })}
                className="w-full rounded-xl border border-[#E2E5F0] px-3.5 py-2 text-sm text-[#202338] focus:border-[#635BDB] focus:outline-none focus:ring-2 focus:ring-[#635BDB]/15"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#202338]">
                Work Email
              </label>
              <input
                type="email"
                required
                value={form.recruiterEmail}
                onChange={(e) => setForm({ ...form, recruiterEmail: e.target.value })}
                className="w-full rounded-xl border border-[#E2E5F0] px-3.5 py-2 text-sm text-[#202338] focus:border-[#635BDB] focus:outline-none focus:ring-2 focus:ring-[#635BDB]/15"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#202338]">
                Organization / Agency Name
              </label>
              <input
                type="text"
                required
                value={form.organizationName}
                onChange={(e) => setForm({ ...form, organizationName: e.target.value })}
                className="w-full rounded-xl border border-[#E2E5F0] px-3.5 py-2 text-sm text-[#202338] focus:border-[#635BDB] focus:outline-none focus:ring-2 focus:ring-[#635BDB]/15"
              />
            </div>
          </div>
        </section>

        {/* Workflow Preferences */}
        <section className="rounded-2xl border border-[#E6E8F2] bg-white p-6 shadow-card space-y-4">
          <div className="flex items-center gap-2">
            <Sliders className="h-4.5 w-4.5 text-[#635BDB]" />
            <h2 className="text-base font-semibold tracking-tight text-[#202338]">
              Workspace &amp; Automation
            </h2>
          </div>

          <div className="max-w-xs">
            <label className="mb-1.5 block text-xs font-semibold text-[#202338]">
              Default Applicants Table Page Size
            </label>
            <select
              value={form.defaultRowsPerPage}
              onChange={(e) =>
                setForm({ ...form, defaultRowsPerPage: Number(e.target.value) })
              }
              className="w-full rounded-xl border border-[#E2E5F0] bg-white px-3.5 py-2 text-sm text-[#202338] focus:border-[#635BDB] focus:outline-none"
            >
              <option value={5}>5 rows per page</option>
              <option value={8}>8 rows per page</option>
              <option value={12}>12 rows per page</option>
              <option value={20}>20 rows per page</option>
            </select>
          </div>

          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between gap-4 rounded-xl border border-[#E6E8F2] p-4 hover:bg-[#F7F8FC]/60 transition-colors">
              <div>
                <p className="text-sm font-semibold text-[#202338]">
                  Auto-move candidate to &quot;Scheduled&quot; on interview booking
                </p>
                <p className="mt-0.5 text-xs text-[#6E738A]">
                  Automatically updates candidate status when a new interview slot is confirmed.
                </p>
              </div>
              <ToggleSwitch
                checked={form.autoScheduleStatus}
                onChange={(val) => setForm({ ...form, autoScheduleStatus: val })}
                label="Auto-move candidate to Scheduled on interview booking"
              />
            </div>

            <div className="flex items-center justify-between gap-4 rounded-xl border border-[#E6E8F2] p-4 hover:bg-[#F7F8FC]/60 transition-colors">
              <div>
                <p className="text-sm font-semibold text-[#202338]">
                  Interview Reminder Alerts
                </p>
                <p className="mt-0.5 text-xs text-[#6E738A]">
                  Show upcoming interview alerts in the top navigation notification bell.
                </p>
              </div>
              <ToggleSwitch
                checked={form.interviewReminders}
                onChange={(val) => setForm({ ...form, interviewReminders: val })}
                label="Interview Reminder Alerts"
              />
            </div>

            <div className="flex items-center justify-between gap-4 rounded-xl border border-[#E6E8F2] p-4 hover:bg-[#F7F8FC]/60 transition-colors">
              <div>
                <p className="text-sm font-semibold text-[#202338]">
                  Candidate Activity Digest
                </p>
                <p className="mt-0.5 text-xs text-[#6E738A]">
                  Highlight new CSV imports and status changes in workspace feed.
                </p>
              </div>
              <ToggleSwitch
                checked={form.emailAlerts}
                onChange={(val) => setForm({ ...form, emailAlerts: val })}
                label="Candidate Activity Digest"
              />
            </div>
          </div>
        </section>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() =>
              requestConfirmation({
                title: 'Restore demonstration dataset?',
                description:
                  'This clears local edits and restores the initial 18 demonstration candidate profiles and sample interviews.',
                confirmLabel: 'Reset Demo Data',
                variant: 'warning',
                onConfirm: resetDemoData,
              })
            }
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E05260]/30 bg-white px-4 py-2 text-xs font-semibold text-[#B83240] hover:bg-[#E05260]/10 transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Demonstration Data
          </button>

          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#635BDB] px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-[#524AC8] transition-colors"
          >
            <Save className="h-4 w-4" />
            Save Preferences
          </button>
        </div>
      </form>
    </div>
  );
};
