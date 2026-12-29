import { Candidate, CandidateStatus } from '../types/recruitment';
import { AVATAR_PALETTE } from '../data/seedData';

const CSV_HEADERS = [
  'Full Name',
  'Email',
  'Phone',
  'Current Location',
  'Total Experience (yrs)',
  'Current Company',
  'Current Designation',
  'Previous Company',
  'Current CTC (LPA)',
  'Expected CTC (LPA)',
  'Notice Period',
  'Current Tenure',
  'Reason for Change',
  'Skills',
  'Status',
  'Applied Date',
  'Notes',
];

function escapeCsvCell(value: string | number | undefined): string {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportCandidatesToCSV(candidates: Candidate[], filenamePrefix = 'hireflow-candidates'): void {
  const rows = candidates.map((c) => [
    c.fullName,
    c.email,
    c.phone,
    c.currentLocation,
    c.totalExperience,
    c.currentCompany,
    c.currentDesignation,
    c.previousCompany,
    c.currentCTC,
    c.expectedCTC,
    c.noticePeriod,
    c.currentTenure,
    c.reasonForChange,
    c.skills.join('; '),
    c.status,
    c.appliedDate,
    c.notes,
  ]);

  const csvContent = [
    CSV_HEADERS.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ].join('\r\n');

  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const today = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.setAttribute('download', `${filenamePrefix}-${today}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function parseCsvRows(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let current = '';
  let inQuotes = false;

  const cleanText = text.replace(/^\uFEFF/, '');

  for (let i = 0; i < cleanText.length; i++) {
    const char = cleanText[i];
    const next = cleanText[i + 1];

    if (inQuotes) {
      if (char === '"' && next === '"') {
        current += '"';
        i++;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        current += char;
      }
    } else {
      if (char === '"') {
        inQuotes = true;
      } else if (char === ',') {
        row.push(current.trim());
        current = '';
      } else if (char === '\r' && next === '\n') {
        row.push(current.trim());
        rows.push(row);
        row = [];
        current = '';
        i++;
      } else if (char === '\n' || char === '\r') {
        row.push(current.trim());
        rows.push(row);
        row = [];
        current = '';
      } else {
        current += char;
      }
    }
  }

  if (current.length > 0 || row.length > 0) {
    row.push(current.trim());
    rows.push(row);
  }

  return rows.filter((r) => r.some((cell) => cell.length > 0));
}

const VALID_STATUSES: CandidateStatus[] = [
  'New',
  'Shortlisted',
  'Scheduled',
  'On Hold',
  'Rejected',
];

export interface CsvImportResult {
  candidates: Candidate[];
  errors: string[];
  skipped: number;
}

export function parseCandidatesCSV(csvText: string): CsvImportResult {
  const rows = parseCsvRows(csvText);
  if (rows.length < 2) {
    return {
      candidates: [],
      errors: ['CSV must contain a header row and at least one candidate row.'],
      skipped: 0,
    };
  }

  const headers = rows[0].map((h) => h.toLowerCase().trim());
  const findCol = (aliases: string[]): number =>
    headers.findIndex((h) => aliases.some((a) => h.includes(a)));

  const idxName = findCol(['full name', 'name', 'candidate']);
  const idxEmail = findCol(['email', 'e-mail']);
  const idxPhone = findCol(['phone', 'mobile', 'contact']);
  const idxLocation = findCol(['location', 'city']);
  const idxExp = findCol(['experience', 'exp']);
  const idxCompany = findCol(['current company', 'company']);
  const idxDesignation = findCol(['designation', 'role', 'title']);
  const idxPrevCompany = findCol(['previous company', 'prev']);
  const idxCurrentCTC = findCol(['current ctc', 'ctc']);
  const idxExpectedCTC = findCol(['expected ctc', 'expected']);
  const idxNotice = findCol(['notice']);
  const idxTenure = findCol(['tenure']);
  const idxReason = findCol(['reason']);
  const idxSkills = findCol(['skills', 'skill']);
  const idxStatus = findCol(['status']);
  const idxApplied = findCol(['applied']);
  const idxNotes = findCol(['notes', 'note']);

  if (idxName === -1 || idxEmail === -1) {
    return {
      candidates: [],
      errors: ['Missing required columns: CSV must include "Full Name" (or "Name") and "Email" headers.'],
      skipped: 0,
    };
  }

  const candidates: Candidate[] = [];
  const errors: string[] = [];
  let skipped = 0;

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    const rowNum = i + 1;
    const fullName = r[idxName] || '';
    const email = r[idxEmail] || '';

    if (!fullName || !email) {
      errors.push(`Row ${rowNum}: Missing Full Name or Email.`);
      skipped++;
      continue;
    }

    if (!emailRegex.test(email)) {
      errors.push(`Row ${rowNum} (${fullName}): Invalid email "${email}".`);
      skipped++;
      continue;
    }

    const expRaw = idxExp !== -1 ? parseFloat(r[idxExp]) : 0;
    const ctcRaw = idxCurrentCTC !== -1 ? parseFloat(r[idxCurrentCTC]) : 0;
    const expCtcRaw = idxExpectedCTC !== -1 ? parseFloat(r[idxExpectedCTC]) : 0;

    if (idxExp !== -1 && r[idxExp] && (Number.isNaN(expRaw) || expRaw < 0 || expRaw > 50)) {
      errors.push(`Row ${rowNum} (${fullName}): Invalid experience "${r[idxExp]}".`);
      skipped++;
      continue;
    }

    const rawStatus = idxStatus !== -1 ? r[idxStatus] : 'New';
    const matchedStatus =
      VALID_STATUSES.find((s) => s.toLowerCase() === rawStatus.toLowerCase()) || 'New';

    const nowIso = new Date().toISOString();
    const today = nowIso.slice(0, 10);

    candidates.push({
      id: `cand-imp-${Date.now()}-${i}`,
      fullName,
      email,
      phone: idxPhone !== -1 && r[idxPhone] ? r[idxPhone] : '+91 98000 00000',
      currentLocation: idxLocation !== -1 && r[idxLocation] ? r[idxLocation] : 'Bangalore',
      totalExperience: Number.isNaN(expRaw) ? 0 : expRaw,
      currentCompany: idxCompany !== -1 && r[idxCompany] ? r[idxCompany] : 'Independent',
      currentDesignation:
        idxDesignation !== -1 && r[idxDesignation] ? r[idxDesignation] : 'Software Engineer',
      previousCompany: idxPrevCompany !== -1 ? r[idxPrevCompany] || '' : '',
      currentCTC: Number.isNaN(ctcRaw) ? 0 : ctcRaw,
      expectedCTC: Number.isNaN(expCtcRaw) ? (Number.isNaN(ctcRaw) ? 0 : Math.round(ctcRaw * 1.25)) : expCtcRaw,
      noticePeriod: idxNotice !== -1 && r[idxNotice] ? r[idxNotice] : '30 Days',
      currentTenure: idxTenure !== -1 && r[idxTenure] ? r[idxTenure] : '1 yr',
      reasonForChange:
        idxReason !== -1 && r[idxReason] ? r[idxReason] : 'Career growth & new technical challenges',
      skills:
        idxSkills !== -1 && r[idxSkills]
          ? r[idxSkills]
              .split(/[;|]/)
              .map((s) => s.trim())
              .filter(Boolean)
          : ['Communication', 'Problem Solving'],
      notes: idxNotes !== -1 ? r[idxNotes] || '' : '',
      resumeName: `${fullName.replace(/\s+/g, '_')}_Resume.pdf`,
      resumeSize: 'Imported',
      status: matchedStatus,
      appliedDate:
        idxApplied !== -1 && /^\d{4}-\d{2}-\d{2}$/.test(r[idxApplied] || '')
          ? r[idxApplied]
          : today,
      updatedAt: nowIso,
      reviewedAt: matchedStatus !== 'New' ? nowIso : undefined,
      shortlistedAt: matchedStatus === 'Shortlisted' || matchedStatus === 'Scheduled' ? nowIso : undefined,
      interviewedAt: matchedStatus === 'Scheduled' ? nowIso : undefined,
      decisionAt: matchedStatus === 'Rejected' ? nowIso : undefined,
      avatarColor: AVATAR_PALETTE[i % AVATAR_PALETTE.length],
      isDemoRecord: false,
    });
  }

  return { candidates, errors, skipped };
}

export function downloadSampleCsvTemplate(): void {
  const sample: Candidate[] = [
    {
      id: 'sample-1',
      fullName: 'Tanvi Deshpande',
      email: 'tanvi.deshpande@example.in',
      phone: '+91 98234 11223',
      currentLocation: 'Pune',
      totalExperience: 4.5,
      currentCompany: 'Atlassian',
      currentDesignation: 'Senior Software Engineer',
      previousCompany: 'Infosys',
      currentCTC: 26,
      expectedCTC: 32,
      noticePeriod: '30 Days',
      currentTenure: '2 yrs 3 mos',
      reasonForChange: 'Seeking product engineering leadership opportunities',
      skills: ['React', 'TypeScript', 'Node.js'],
      notes: 'Imported sample candidate',
      resumeName: 'Tanvi_Resume.pdf',
      status: 'New',
      appliedDate: new Date().toISOString().slice(0, 10),
      updatedAt: new Date().toISOString(),
      avatarColor: '#635BDB',
    },
  ];
  exportCandidatesToCSV(sample, 'hireflow-import-template');
}
