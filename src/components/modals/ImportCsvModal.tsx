import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Download, FileSpreadsheet, Upload, X } from 'lucide-react';
import { useHireFlow } from '../../context/HireFlowContext';
import { Candidate } from '../../types/recruitment';
import { downloadSampleCsvTemplate, parseCandidatesCSV } from '../../utils/csv';

interface ImportCsvModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ImportCsvModal: React.FC<ImportCsvModalProps> = ({ isOpen, onClose }) => {
  const { importCandidates } = useHireFlow();
  const [fileName, setFileName] = useState('');
  const [parsedCandidates, setParsedCandidates] = useState<Candidate[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [skipped, setSkipped] = useState(0);

  if (!isOpen) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);

    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = String(ev.target?.result || '');
      const result = parseCandidatesCSV(text);
      setParsedCandidates(result.candidates);
      setErrors(result.errors);
      setSkipped(result.skipped);
    };
    reader.readAsText(file);
  };

  const handleConfirmImport = () => {
    if (parsedCandidates.length === 0) return;
    importCandidates(parsedCandidates);
    setFileName('');
    setParsedCandidates([]);
    setErrors([]);
    setSkipped(0);
    onClose();
  };

  const handleClose = () => {
    setFileName('');
    setParsedCandidates([]);
    setErrors([]);
    setSkipped(0);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#171B2D]/45 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="import-csv-title"
    >
      <div className="animate-hf-modal w-full max-w-xl rounded-2xl border border-[#E2E5F0] bg-white shadow-popover overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#EEF0F6] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#635BDB]/10 text-[#635BDB]">
              <FileSpreadsheet className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 id="import-csv-title" className="text-base font-semibold text-[#202338]">
                Import Candidates from CSV
              </h2>
              <p className="text-xs text-[#85899E]">
                Upload a CSV file with candidate headers (Full Name &amp; Email required).
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-xl p-1.5 text-[#85899E] hover:bg-[#F7F8FC]"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between rounded-xl bg-[#F7F8FC] px-4 py-3 border border-[#E6E8F2]">
            <p className="text-xs text-[#52566B]">
              Need the exact column format? Download a ready-to-fill CSV template.
            </p>
            <button
              type="button"
              onClick={downloadSampleCsvTemplate}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#E2E5F0] bg-white px-3 py-1.5 text-xs font-semibold text-[#635BDB] hover:bg-[#EEF0FF] transition-colors"
            >
              <Download className="h-3.5 w-3.5" />
              Sample CSV
            </button>
          </div>

          <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#D3D7E8] bg-[#F7F8FC]/60 px-6 py-8 text-center hover:border-[#635BDB] hover:bg-[#635BDB]/[0.03] transition-colors">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-[#635BDB] shadow-sm border border-[#E5E7F0]">
              <Upload className="h-5 w-5" />
            </div>
            <p className="mt-3 text-sm font-semibold text-[#202338]">
              {fileName || 'Choose a .csv file to validate & preview'}
            </p>
            <p className="mt-1 text-xs text-[#85899E]">
              Supports Full Name, Email, Phone, Location, Experience, Company, Designation, CTC &amp; Status
            </p>
            <input
              type="file"
              accept=".csv,text/csv"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>

          {errors.length > 0 && (
            <div className="rounded-xl border border-[#E05260]/25 bg-[#E05260]/[0.05] p-3.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#E05260]">
                <AlertCircle className="h-4 w-4" />
                Validation Issues ({skipped > 0 ? `${skipped} rows skipped` : 'Check format'})
              </div>
              <ul className="mt-2 max-h-28 overflow-y-auto space-y-1 text-xs text-[#9C2F3A] list-disc pl-4">
                {errors.map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
              </ul>
            </div>
          )}

          {parsedCandidates.length > 0 && (
            <div className="rounded-xl border border-[#16A36A]/25 bg-[#16A36A]/[0.05] p-3.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#16A36A]">
                <CheckCircle2 className="h-4 w-4" />
                {parsedCandidates.length} valid candidate{parsedCandidates.length > 1 ? 's' : ''} ready to import
              </div>
              <div className="mt-2 max-h-36 overflow-y-auto divide-y divide-[#16A36A]/10">
                {parsedCandidates.slice(0, 5).map((c) => (
                  <div key={c.id} className="flex items-center justify-between py-1.5 text-xs">
                    <span className="font-medium text-[#202338]">{c.fullName}</span>
                    <span className="text-[#85899E]">
                      {c.currentDesignation} • {c.currentLocation}
                    </span>
                  </div>
                ))}
                {parsedCandidates.length > 5 && (
                  <p className="pt-1.5 text-[11px] text-[#85899E]">
                    + {parsedCandidates.length - 5} more candidates...
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2.5 border-t border-[#EEF0F6] px-6 py-4">
          <button
            type="button"
            onClick={handleClose}
            className="rounded-xl border border-[#E2E5F0] bg-white px-4 py-2 text-sm font-medium text-[#202338] hover:bg-[#F7F8FC]"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={parsedCandidates.length === 0}
            onClick={handleConfirmImport}
            className="rounded-xl bg-[#635BDB] px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-[#524AC8] disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
          >
            Import {parsedCandidates.length > 0 ? `${parsedCandidates.length} Candidates` : ''}
          </button>
        </div>
      </div>
    </div>
  );
};
