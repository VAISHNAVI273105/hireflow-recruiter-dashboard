import React, { useEffect, useMemo, useState } from 'react';
import { FileText, Plus, Upload, X } from 'lucide-react';
import { useHireFlow } from '../../context/HireFlowContext';
import { CandidateStatus } from '../../types/recruitment';

interface FormState {
  fullName: string;
  email: string;
  phone: string;
  currentLocation: string;
  totalExperience: string;
  currentCompany: string;
  currentDesignation: string;
  previousCompany: string;
  currentCTC: string;
  expectedCTC: string;
  noticePeriod: string;
  currentTenure: string;
  reasonForChange: string;
  skillsText: string;
  notes: string;
  resumeName: string;
  resumeSize: string;
  status: CandidateStatus;
}

const INITIAL_FORM: FormState = {
  fullName: '',
  email: '',
  phone: '',
  currentLocation: 'Bangalore',
  totalExperience: '',
  currentCompany: '',
  currentDesignation: '',
  previousCompany: '',
  currentCTC: '',
  expectedCTC: '',
  noticePeriod: '30 Days',
  currentTenure: '',
  reasonForChange: '',
  skillsText: '',
  notes: '',
  resumeName: '',
  resumeSize: '',
  status: 'New',
};

const LOCATION_SUGGESTIONS = [
  'Bangalore',
  'Chennai',
  'Hyderabad',
  'Pune',
  'Mumbai',
  'Delhi NCR',
  'Remote',
];

const NOTICE_OPTIONS = ['Immediate', '15 Days', '30 Days', '45 Days', '60 Days', '90 Days'];

export const CandidateFormModal: React.FC = () => {
  const {
    candidateFormModal,
    closeCandidateForm,
    addCandidate,
    updateCandidate,
  } = useHireFlow();

  const { isOpen, editingCandidate } = candidateFormModal;

  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});

  useEffect(() => {
    if (!isOpen) return;
    if (editingCandidate) {
      setForm({
        fullName: editingCandidate.fullName,
        email: editingCandidate.email,
        phone: editingCandidate.phone,
        currentLocation: editingCandidate.currentLocation,
        totalExperience: String(editingCandidate.totalExperience),
        currentCompany: editingCandidate.currentCompany,
        currentDesignation: editingCandidate.currentDesignation,
        previousCompany: editingCandidate.previousCompany,
        currentCTC: String(editingCandidate.currentCTC),
        expectedCTC: String(editingCandidate.expectedCTC),
        noticePeriod: editingCandidate.noticePeriod,
        currentTenure: editingCandidate.currentTenure,
        reasonForChange: editingCandidate.reasonForChange,
        skillsText: editingCandidate.skills.join(', '),
        notes: editingCandidate.notes,
        resumeName: editingCandidate.resumeName,
        resumeSize: editingCandidate.resumeSize || '',
        status: editingCandidate.status,
      });
    } else {
      setForm(INITIAL_FORM);
    }
    setErrors({});
  }, [isOpen, editingCandidate]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeCandidateForm();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, closeCandidateForm]);

  const parsedSkillPreview = useMemo(
    () =>
      form.skillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 10),
    [form.skillsText]
  );

  if (!isOpen) return null;

  const setField = <K extends keyof FormState>(field: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const validate = (): boolean => {
    const nextErrors: Partial<Record<keyof FormState, string>> = {};

    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter the candidate’s full name.';
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!form.email.trim() || !emailRegex.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!form.phone.trim() || form.phone.trim().replace(/\D/g, '').length < 8) {
      nextErrors.phone = 'Please enter a valid phone number.';
    }
    if (!form.currentLocation.trim()) {
      nextErrors.currentLocation = 'Current location is required.';
    }

    const exp = parseFloat(form.totalExperience);
    if (form.totalExperience.trim() === '' || Number.isNaN(exp) || exp < 0 || exp > 45) {
      nextErrors.totalExperience = 'Enter valid experience between 0 and 45 years.';
    }
    if (!form.currentCompany.trim()) {
      nextErrors.currentCompany = 'Current company is required.';
    }
    if (!form.currentDesignation.trim()) {
      nextErrors.currentDesignation = 'Current designation is required.';
    }

    const ctc = parseFloat(form.currentCTC);
    if (form.currentCTC.trim() === '' || Number.isNaN(ctc) || ctc < 0) {
      nextErrors.currentCTC = 'Enter valid current CTC in LPA (e.g. 18.5).';
    }
    const expCtc = parseFloat(form.expectedCTC);
    if (form.expectedCTC.trim() === '' || Number.isNaN(expCtc) || expCtc < 0) {
      nextErrors.expectedCTC = 'Enter valid expected CTC in LPA (e.g. 24).';
    }
    if (!form.currentTenure.trim()) {
      nextErrors.currentTenure = 'Enter tenure at current company (e.g. 2 yrs 4 mos).';
    }
    if (!form.reasonForChange.trim()) {
      nextErrors.reasonForChange = 'Please provide the candidate’s reason for change.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleResumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const sizeKb = Math.max(1, Math.round(file.size / 1024));
    const sizeLabel = sizeKb >= 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`;
    setField('resumeName', file.name);
    setField('resumeSize', sizeLabel);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const skills = form.skillsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      currentLocation: form.currentLocation.trim(),
      totalExperience: parseFloat(form.totalExperience),
      currentCompany: form.currentCompany.trim(),
      currentDesignation: form.currentDesignation.trim(),
      previousCompany: form.previousCompany.trim(),
      currentCTC: parseFloat(form.currentCTC),
      expectedCTC: parseFloat(form.expectedCTC),
      noticePeriod: form.noticePeriod,
      currentTenure: form.currentTenure.trim(),
      reasonForChange: form.reasonForChange.trim(),
      skills: skills.length > 0 ? skills : ['General Engineering'],
      notes: form.notes.trim(),
      resumeName:
        form.resumeName.trim() ||
        `${form.fullName.trim().replace(/\s+/g, '_')}_Resume.pdf`,
      resumeSize: form.resumeSize || '320 KB',
      status: form.status,
    };

    if (editingCandidate) {
      updateCandidate(editingCandidate.id, payload);
    } else {
      addCandidate(payload);
    }
    closeCandidateForm();
  };

  const inputClass = (hasError?: string) =>
    `w-full rounded-xl border px-3.5 py-2 text-sm text-[#202338] placeholder:text-[#85899E]/75 focus:outline-none focus:ring-2 transition-all ${
      hasError
        ? 'border-[#E05260] bg-[#E05260]/[0.03] focus:border-[#E05260] focus:ring-[#E05260]/15'
        : 'border-[#E2E5F0] bg-white focus:border-[#635BDB] focus:ring-[#635BDB]/15'
    }`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#171B2D]/45 backdrop-blur-[2px] p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="candidate-form-title"
    >
      <div className="animate-hf-modal flex max-h-[92vh] w-full max-w-3xl flex-col rounded-2xl border border-[#E2E5F0] bg-white shadow-popover overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-[#EEF0F6] px-6 py-4 bg-[#F7F8FC]/60">
          <div>
            <h2 id="candidate-form-title" className="text-lg font-bold tracking-tight text-[#202338]">
              {editingCandidate ? 'Edit Candidate Profile' : 'Add New Candidate'}
            </h2>
            <p className="mt-0.5 text-xs text-[#6E738A]">
              Fields marked with <span className="text-[#E05260]">*</span> are required.
            </p>
          </div>
          <button
            type="button"
            onClick={closeCandidateForm}
            className="rounded-xl p-2 text-[#6E738A] hover:bg-white hover:text-[#202338] transition-colors"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex-1 overflow-y-auto px-6 py-5 space-y-6"
        >
          {/* Personal Information */}
          <section>
            <div className="mb-3.5 flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#635BDB]" />
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[#6E738A]">
                Personal Information
              </h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#202338]">
                  Full Name <span className="text-[#E05260]">*</span>
                </label>
                <input
                  type="text"
                  value={form.fullName}
                  onChange={(e) => setField('fullName', e.target.value)}
                  placeholder="e.g. Aarav Subramanian"
                  className={inputClass(errors.fullName)}
                />
                {errors.fullName && (
                  <p className="mt-1 text-xs text-[#B83240]">{errors.fullName}</p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#202338]">
                  Email Address <span className="text-[#E05260]">*</span>
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setField('email', e.target.value)}
                  placeholder="e.g. aarav@company.in"
                  className={inputClass(errors.email)}
                />
                {errors.email && (
                  <p className="mt-1 text-xs text-[#B83240]">{errors.email}</p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#202338]">
                  Phone Number <span className="text-[#E05260]">*</span>
                </label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setField('phone', e.target.value)}
                  placeholder="e.g. +91 98401 23410"
                  className={inputClass(errors.phone)}
                />
                {errors.phone && (
                  <p className="mt-1 text-xs text-[#B83240]">{errors.phone}</p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#202338]">
                  Current Location <span className="text-[#E05260]">*</span>
                </label>
                <input
                  type="text"
                  list="hireflow-locations"
                  value={form.currentLocation}
                  onChange={(e) => setField('currentLocation', e.target.value)}
                  placeholder="e.g. Bangalore"
                  className={inputClass(errors.currentLocation)}
                />
                <datalist id="hireflow-locations">
                  {LOCATION_SUGGESTIONS.map((loc) => (
                    <option key={loc} value={loc} />
                  ))}
                </datalist>
                {errors.currentLocation && (
                  <p className="mt-1 text-xs text-[#B83240]">{errors.currentLocation}</p>
                )}
              </div>
            </div>
          </section>

          <hr className="border-[#EEF0F6]" />

          {/* Professional Information */}
          <section>
            <div className="mb-3.5 flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#635BDB]" />
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[#6E738A]">
                Professional Information
              </h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#202338]">
                  Total Experience (Years) <span className="text-[#E05260]">*</span>
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  max="45"
                  value={form.totalExperience}
                  onChange={(e) => setField('totalExperience', e.target.value)}
                  placeholder="e.g. 5.5"
                  className={inputClass(errors.totalExperience)}
                />
                {errors.totalExperience && (
                  <p className="mt-1 text-xs text-[#B83240]">{errors.totalExperience}</p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#202338]">
                  Current Company <span className="text-[#E05260]">*</span>
                </label>
                <input
                  type="text"
                  value={form.currentCompany}
                  onChange={(e) => setField('currentCompany', e.target.value)}
                  placeholder="e.g. Razorpay"
                  className={inputClass(errors.currentCompany)}
                />
                {errors.currentCompany && (
                  <p className="mt-1 text-xs text-[#B83240]">{errors.currentCompany}</p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#202338]">
                  Current Designation <span className="text-[#E05260]">*</span>
                </label>
                <input
                  type="text"
                  value={form.currentDesignation}
                  onChange={(e) => setField('currentDesignation', e.target.value)}
                  placeholder="e.g. Senior Frontend Engineer"
                  className={inputClass(errors.currentDesignation)}
                />
                {errors.currentDesignation && (
                  <p className="mt-1 text-xs text-[#B83240]">{errors.currentDesignation}</p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#202338]">
                  Previous Company
                </label>
                <input
                  type="text"
                  value={form.previousCompany}
                  onChange={(e) => setField('previousCompany', e.target.value)}
                  placeholder="e.g. Zoho Corporation"
                  className={inputClass()}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#202338]">
                  Current CTC (LPA) <span className="text-[#E05260]">*</span>
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  value={form.currentCTC}
                  onChange={(e) => setField('currentCTC', e.target.value)}
                  placeholder="e.g. 22"
                  className={inputClass(errors.currentCTC)}
                />
                {errors.currentCTC && (
                  <p className="mt-1 text-xs text-[#B83240]">{errors.currentCTC}</p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#202338]">
                  Expected CTC (LPA) <span className="text-[#E05260]">*</span>
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  value={form.expectedCTC}
                  onChange={(e) => setField('expectedCTC', e.target.value)}
                  placeholder="e.g. 28"
                  className={inputClass(errors.expectedCTC)}
                />
                {errors.expectedCTC && (
                  <p className="mt-1 text-xs text-[#B83240]">{errors.expectedCTC}</p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#202338]">
                  Notice Period <span className="text-[#E05260]">*</span>
                </label>
                <select
                  value={form.noticePeriod}
                  onChange={(e) => setField('noticePeriod', e.target.value)}
                  className={inputClass()}
                >
                  {NOTICE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#202338]">
                  Current Company Tenure <span className="text-[#E05260]">*</span>
                </label>
                <input
                  type="text"
                  value={form.currentTenure}
                  onChange={(e) => setField('currentTenure', e.target.value)}
                  placeholder="e.g. 2 yrs 6 mos"
                  className={inputClass(errors.currentTenure)}
                />
                {errors.currentTenure && (
                  <p className="mt-1 text-xs text-[#B83240]">{errors.currentTenure}</p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#202338]">
                  Pipeline Status
                </label>
                <select
                  value={form.status}
                  onChange={(e) => setField('status', e.target.value as CandidateStatus)}
                  className={inputClass()}
                >
                  <option value="New">New</option>
                  <option value="Shortlisted">Shortlisted</option>
                  <option value="Scheduled">Scheduled</option>
                  <option value="On Hold">On Hold</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>
            </div>
          </section>

          <hr className="border-[#EEF0F6]" />

          {/* Candidate Evaluation */}
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#635BDB]" />
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[#6E738A]">
                Candidate Evaluation
              </h3>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#202338]">
                Reason for Change <span className="text-[#E05260]">*</span>
              </label>
              <input
                type="text"
                value={form.reasonForChange}
                onChange={(e) => setField('reasonForChange', e.target.value)}
                placeholder="e.g. Seeking senior product architecture ownership and scale"
                className={inputClass(errors.reasonForChange)}
              />
              {errors.reasonForChange && (
                <p className="mt-1 text-xs text-[#B83240]">{errors.reasonForChange}</p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#202338]">
                Key Skills <span className="text-[#6E738A] font-normal">(comma-separated)</span>
              </label>
              <input
                type="text"
                value={form.skillsText}
                onChange={(e) => setField('skillsText', e.target.value)}
                placeholder="e.g. React, TypeScript, Node.js, System Design"
                className={inputClass()}
              />
              {parsedSkillPreview.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {parsedSkillPreview.map((s) => (
                    <span
                      key={s}
                      className="rounded-md border border-[#E2E5F0] bg-[#F7F8FC] px-2 py-0.5 text-[11px] font-medium text-[#202338]"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#202338]">
                Recruiter Notes
              </label>
              <textarea
                rows={3}
                value={form.notes}
                onChange={(e) => setField('notes', e.target.value)}
                placeholder="Screening impressions, compensation flexibility, interview readiness..."
                className={inputClass()}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#202338]">
                Resume Upload
              </label>
              <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-dashed border-[#D3D7E8] bg-[#F7F8FC] px-4 py-3 hover:border-[#635BDB] hover:bg-[#635BDB]/[0.03] transition-colors">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#635BDB] shadow-sm border border-[#E6E8F2]">
                    {form.resumeName ? (
                      <FileText className="h-4 w-4" />
                    ) : (
                      <Upload className="h-4 w-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-[#202338]">
                      {form.resumeName || 'Click to upload resume (PDF, DOC, DOCX)'}
                    </p>
                    <p className="text-[11px] text-[#6E738A]">
                      {form.resumeSize
                        ? `Attached • ${form.resumeSize}`
                        : 'Max 10 MB • Stored locally in workspace'}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 rounded-lg border border-[#E2E5F0] bg-white px-3 py-1.5 text-xs font-semibold text-[#202338]">
                  {form.resumeName ? 'Replace' : 'Browse'}
                </span>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={handleResumeChange}
                  className="hidden"
                />
              </label>
            </div>
          </section>

          {/* Footer */}
          <div className="sticky bottom-0 -mx-6 -mb-5 flex items-center justify-end gap-2.5 border-t border-[#EEF0F6] bg-white px-6 py-4">
            <button
              type="button"
              onClick={closeCandidateForm}
              className="rounded-xl border border-[#E2E5F0] bg-white px-4 py-2 text-sm font-medium text-[#202338] hover:bg-[#F7F8FC] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#635BDB] px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-[#524AC8] transition-colors"
            >
              <Plus className="h-4 w-4" />
              {editingCandidate ? 'Save Changes' : 'Save Candidate'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
