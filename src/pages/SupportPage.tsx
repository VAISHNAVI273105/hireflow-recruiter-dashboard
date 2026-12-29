import React, { useState } from 'react';
import { BookOpen, CheckCircle2, FileSpreadsheet, HelpCircle, Send } from 'lucide-react';
import { useHireFlow } from '../context/HireFlowContext';
import { downloadSampleCsvTemplate } from '../utils/csv';

export const SupportPage: React.FC = () => {
  const { pushToast, setActiveRoute } = useHireFlow();
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;
    pushToast({
      title: 'Support request logged',
      description: 'Our workspace team has received your inquiry.',
      variant: 'success',
    });
    setSubject('');
    setMessage('');
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-[-0.02em] text-[#202338]">
          Help &amp; Support
        </h1>
        <p className="mt-1 text-sm text-[#6E738A]">
          Quick guides for managing applicants, CSV imports, interview scheduling, and pipeline workflows.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-[#EAECF4] bg-white p-5 shadow-card">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#635BDB]/10 text-[#635BDB]">
            <BookOpen className="h-4.5 w-4.5" />
          </div>
          <h2 className="mt-3 text-sm font-semibold text-[#202338]">
            Candidate Evaluation
          </h2>
          <p className="mt-1 text-xs text-[#85899E] leading-relaxed">
            Click any candidate row or card to open their detailed drawer with CTC details, recruiter notes, and hiring timeline.
          </p>
          <button
            type="button"
            onClick={() => setActiveRoute('applicants')}
            className="mt-3 text-xs font-semibold text-[#635BDB] hover:underline"
          >
            Go to Applicants →
          </button>
        </div>

        <div className="rounded-2xl border border-[#EAECF4] bg-white p-5 shadow-card">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#16A36A]/10 text-[#16A36A]">
            <FileSpreadsheet className="h-4.5 w-4.5" />
          </div>
          <h2 className="mt-3 text-sm font-semibold text-[#202338]">
            CSV Bulk Import
          </h2>
          <p className="mt-1 text-xs text-[#85899E] leading-relaxed">
            Import candidates in bulk with automatic email and experience validation. Download the template to match headers.
          </p>
          <button
            type="button"
            onClick={downloadSampleCsvTemplate}
            className="mt-3 text-xs font-semibold text-[#16A36A] hover:underline"
          >
            Download CSV Template →
          </button>
        </div>

        <div className="rounded-2xl border border-[#EAECF4] bg-white p-5 shadow-card">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#2563EB]/10 text-[#2563EB]">
            <CheckCircle2 className="h-4.5 w-4.5" />
          </div>
          <h2 className="mt-3 text-sm font-semibold text-[#202338]">
            Local Persistence
          </h2>
          <p className="mt-1 text-xs text-[#85899E] leading-relaxed">
            All demonstration records, edits, interviews, and settings persist automatically in browser LocalStorage.
          </p>
          <button
            type="button"
            onClick={() => setActiveRoute('settings')}
            className="mt-3 text-xs font-semibold text-[#2563EB] hover:underline"
          >
            Manage Workspace →
          </button>
        </div>
      </div>

      {/* Contact Form */}
      <section className="rounded-2xl border border-[#EAECF4] bg-white p-6 shadow-card">
        <div className="flex items-center gap-2 mb-4">
          <HelpCircle className="h-4.5 w-4.5 text-[#635BDB]" />
          <h2 className="text-base font-semibold text-[#202338]">
            Send Feedback or Request Assistance
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#202338]">
              Subject
            </label>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Custom ATS webhook integration inquiry"
              className="w-full rounded-xl border border-[#E2E5F0] px-3.5 py-2 text-sm text-[#202338] focus:border-[#635BDB] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#202338]">
              Details
            </label>
            <textarea
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Describe how we can help your recruiting team..."
              className="w-full rounded-xl border border-[#E2E5F0] px-3.5 py-2 text-sm text-[#202338] focus:border-[#635BDB] focus:outline-none"
            />
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#635BDB] px-5 py-2 text-sm font-semibold text-white hover:bg-[#524AC8] transition-colors"
            >
              <Send className="h-3.5 w-3.5" />
              Submit Request
            </button>
          </div>
        </form>
      </section>
    </div>
  );
};
