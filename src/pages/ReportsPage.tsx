import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  Download,
  Percent,
  TrendingUp,
  Users,
  XCircle,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useHireFlow } from '../context/HireFlowContext';
import { CandidateStatus } from '../types/recruitment';
import { CandidateStatusBadge } from '../components/ui/StatusBadge';
import { EmptyState } from '../components/ui/EmptyState';
import { exportCandidatesToCSV } from '../utils/csv';
import { formatCTC, formatExperience } from '../utils/formatters';

type DatePreset = '7d' | '30d' | '90d' | 'all' | 'custom';

const LOCATION_COLORS = ['#635BDB', '#16A36A', '#2563EB', '#E6A23C', '#8B83F6', '#0F766E'];
const STAGE_ORDER: CandidateStatus[] = [
  'New',
  'Shortlisted',
  'Scheduled',
  'On Hold',
  'Rejected',
];

const ReportsTooltip: React.FC<{
  active?: boolean;
  label?: string;
  payload?: { name: string; value: number }[];
}> = ({ active, label, payload }) => {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-xl border border-[#E2E5F0] bg-white px-3.5 py-2 shadow-popover text-xs">
      {label && <p className="font-semibold text-[#202338] mb-1">{label}</p>}
      {payload.map((p) => (
        <p key={p.name} className="text-[#52566B]">
          {p.name}: <strong className="text-[#202338] tabular-nums">{p.value}</strong>
        </p>
      ))}
    </div>
  );
};

export const ReportsPage: React.FC = () => {
  const { candidates, interviews, pushToast } = useHireFlow();
  const [preset, setPreset] = useState<DatePreset>('all');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');

  const filteredCandidates = useMemo(() => {
    if (preset === 'all') return candidates;

    const now = new Date();
    now.setHours(23, 59, 59, 999);

    if (preset === 'custom') {
      return candidates.filter((c) => {
        if (customFrom && c.appliedDate < customFrom) return false;
        if (customTo && c.appliedDate > customTo) return false;
        return true;
      });
    }

    const days = preset === '7d' ? 7 : preset === '30d' ? 30 : 90;
    const cutoff = new Date(now);
    cutoff.setDate(now.getDate() - days);
    cutoff.setHours(0, 0, 0, 0);

    return candidates.filter((c) => {
      const t = new Date(`${c.appliedDate}T12:00:00`).getTime();
      return t >= cutoff.getTime();
    });
  }, [candidates, preset, customFrom, customTo]);

  const metrics = useMemo(() => {
    const total = filteredCandidates.length;
    const shortlistedOrBeyond = filteredCandidates.filter(
      (c) => c.status === 'Shortlisted' || c.status === 'Scheduled'
    ).length;

    const candidateIdSet = new Set(filteredCandidates.map((c) => c.id));
    const interviewedIds = new Set(
      interviews
        .filter((iv) => candidateIdSet.has(iv.candidateId) && iv.status !== 'Cancelled')
        .map((iv) => iv.candidateId)
    );
    const scheduledOrInterviewed = filteredCandidates.filter(
      (c) => c.status === 'Scheduled' || interviewedIds.has(c.id)
    ).length;

    const rejected = filteredCandidates.filter((c) => c.status === 'Rejected').length;

    const shortlistRate = total > 0 ? Math.round((shortlistedOrBeyond / total) * 100) : 0;
    const interviewRate =
      total > 0 ? Math.round((scheduledOrInterviewed / total) * 100) : 0;
    const rejectionPct = total > 0 ? Math.round((rejected / total) * 100) : 0;

    return {
      total,
      shortlistedOrBeyond,
      scheduledOrInterviewed,
      rejected,
      shortlistRate,
      interviewRate,
      rejectionPct,
    };
  }, [filteredCandidates, interviews]);

  const experienceDistribution = useMemo(() => {
    const buckets = [
      { range: '0–2 yrs', count: 0 },
      { range: '2–5 yrs', count: 0 },
      { range: '5–8 yrs', count: 0 },
      { range: '8+ yrs', count: 0 },
    ];
    for (const c of filteredCandidates) {
      if (c.totalExperience < 2) buckets[0].count++;
      else if (c.totalExperience < 5) buckets[1].count++;
      else if (c.totalExperience < 8) buckets[2].count++;
      else buckets[3].count++;
    }
    return buckets;
  }, [filteredCandidates]);

  const locationDistribution = useMemo(() => {
    const map: Record<string, number> = {};
    for (const c of filteredCandidates) {
      const loc = c.currentLocation || 'Unspecified';
      map[loc] = (map[loc] || 0) + 1;
    }
    return Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [filteredCandidates]);

  const companyDistribution = useMemo(() => {
    const map: Record<string, number> = {};
    for (const c of filteredCandidates) {
      const comp = c.currentCompany || 'Independent';
      map[comp] = (map[comp] || 0) + 1;
    }
    return Object.entries(map)
      .map(([company, count]) => ({ company, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  }, [filteredCandidates]);

  const stageSummaryRows = useMemo(() => {
    const total = Math.max(1, filteredCandidates.length);
    return STAGE_ORDER.map((status) => {
      const group = filteredCandidates.filter((c) => c.status === status);
      const count = group.length;
      const avgExp =
        count > 0
          ? group.reduce((sum, c) => sum + c.totalExperience, 0) / count
          : 0;
      const avgCtc =
        count > 0 ? group.reduce((sum, c) => sum + c.currentCTC, 0) / count : 0;
      return {
        status,
        count,
        sharePct: filteredCandidates.length > 0 ? Math.round((count / total) * 100) : 0,
        avgExp,
        avgCtc,
      };
    });
  }, [filteredCandidates]);

  const handleExportReport = () => {
    if (filteredCandidates.length === 0) {
      pushToast({
        title: 'No data in range',
        description: 'Adjust the date filter before exporting.',
        variant: 'warning',
      });
      return;
    }
    exportCandidatesToCSV(filteredCandidates, 'hireflow-analytics-report');
    pushToast({
      title: 'Report exported',
      description: `Exported ${filteredCandidates.length} filtered candidate records to CSV.`,
      variant: 'success',
    });
  };

  return (
    <div className="space-y-6">
      {/* Header & Date Controls */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-[#202338]">
            Reports &amp; Analytics
          </h1>
          <p className="mt-1 text-sm text-[#6E738A]">
            Live conversion metrics, talent geography, and company sourcing insights.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-[#E2E5F0] bg-white p-1 shadow-sm">
            {(
              [
                { id: '7d', label: '7D' },
                { id: '30d', label: '30D' },
                { id: '90d', label: '90D' },
                { id: 'all', label: 'All Time' },
                { id: 'custom', label: 'Custom' },
              ] as { id: DatePreset; label: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setPreset(opt.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  preset === opt.id
                    ? 'bg-[#635BDB] text-white shadow-sm'
                    : 'text-[#52566B] hover:bg-[#F7F8FC]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {preset === 'custom' && (
            <div className="flex items-center gap-2">
              <input
                type="date"
                value={customFrom}
                onChange={(e) => setCustomFrom(e.target.value)}
                aria-label="From date"
                className="rounded-xl border border-[#E2E5F0] bg-white px-2.5 py-1.5 text-xs text-[#202338]"
              />
              <span className="text-xs text-[#85899E]">to</span>
              <input
                type="date"
                value={customTo}
                onChange={(e) => setCustomTo(e.target.value)}
                aria-label="To date"
                className="rounded-xl border border-[#E2E5F0] bg-white px-2.5 py-1.5 text-xs text-[#202338]"
              />
            </div>
          )}

          <button
            type="button"
            onClick={handleExportReport}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#635BDB] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#524AC8] transition-colors"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {/* 4 Conversion KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-[#E6E8F2] bg-white p-5 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#6E738A]">Total Applications</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#635BDB]/10 text-[#635BDB]">
              <Users className="h-4.5 w-4.5" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-bold text-[#202338] tabular-nums">
            {metrics.total}
          </p>
          <p className="mt-1 text-xs text-[#6E738A]">In selected timeframe</p>
        </div>

        <div className="rounded-2xl border border-[#E6E8F2] bg-white p-5 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#6E738A]">
              Shortlist Conversion Rate
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#16A36A]/10 text-[#16A36A]">
              <TrendingUp className="h-4.5 w-4.5" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-bold text-[#202338] tabular-nums">
            {metrics.shortlistRate}%
          </p>
          <p className="mt-1 text-xs text-[#6E738A]">
            {metrics.shortlistedOrBeyond} shortlisted or advanced
          </p>
        </div>

        <div className="rounded-2xl border border-[#E6E8F2] bg-white p-5 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#6E738A]">
              Interview Conversion Rate
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#2563EB]/10 text-[#2563EB]">
              <Percent className="h-4.5 w-4.5" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-bold text-[#202338] tabular-nums">
            {metrics.interviewRate}%
          </p>
          <p className="mt-1 text-xs text-[#6E738A]">
            {metrics.scheduledOrInterviewed} reached interview stage
          </p>
        </div>

        <div className="rounded-2xl border border-[#E6E8F2] bg-white p-5 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#6E738A]">
              Rejection Percentage
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E05260]/10 text-[#E05260]">
              <XCircle className="h-4.5 w-4.5" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-bold text-[#202338] tabular-nums">
            {metrics.rejectionPct}%
          </p>
          <p className="mt-1 text-xs text-[#6E738A]">
            {metrics.rejected} closed applications
          </p>
        </div>
      </section>

      {filteredCandidates.length === 0 ? (
        <EmptyState
          icon={<BarChart3 className="h-6 w-6" />}
          title="No candidate data in selected date range"
          description="Try selecting a wider timeframe (such as 30D, 90D, or All Time) to generate distribution charts."
          action={
            <button
              type="button"
              onClick={() => setPreset('all')}
              className="rounded-xl bg-[#635BDB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#524AC8]"
            >
              Show All Time
            </button>
          }
        />
      ) : (
        <>
          {/* Charts Row 1 */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-6 rounded-2xl border border-[#E6E8F2] bg-white p-5 sm:p-6 shadow-card">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-base font-semibold tracking-tight text-[#202338]">
                    Experience Distribution
                  </h2>
                  <p className="text-xs text-[#6E738A]">
                    Candidate volume segmented by years of total experience
                  </p>
                </div>
                <BarChart3 className="h-4 w-4 text-[#635BDB]" />
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={experienceDistribution}
                    margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EEF0F6" />
                    <XAxis
                      dataKey="range"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#52566B', fontSize: 12 }}
                    />
                    <YAxis
                      allowDecimals={false}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#6E738A', fontSize: 12 }}
                    />
                    <Tooltip cursor={{ fill: '#F7F8FC' }} content={<ReportsTooltip />} />
                    <Bar
                      dataKey="count"
                      name="Candidates"
                      fill="#635BDB"
                      radius={[8, 8, 0, 0]}
                      barSize={44}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-6 rounded-2xl border border-[#E6E8F2] bg-white p-5 sm:p-6 shadow-card">
              <div className="mb-4">
                <h2 className="text-base font-semibold tracking-tight text-[#202338]">
                  Location Distribution
                </h2>
                <p className="text-xs text-[#6E738A]">
                  Geographic spread across Indian tech hubs
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 items-center gap-4">
                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={locationDistribution}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={48}
                        outerRadius={78}
                        paddingAngle={3}
                        strokeWidth={0}
                      >
                        {locationDistribution.map((entry, idx) => (
                          <Cell
                            key={entry.name}
                            fill={LOCATION_COLORS[idx % LOCATION_COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip content={<ReportsTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="space-y-2.5">
                  {locationDistribution.map((loc, idx) => {
                    const pct =
                      metrics.total > 0
                        ? Math.round((loc.value / metrics.total) * 100)
                        : 0;
                    return (
                      <div key={loc.name} className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-2 font-medium text-[#202338]">
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{
                              backgroundColor:
                                LOCATION_COLORS[idx % LOCATION_COLORS.length],
                            }}
                          />
                          {loc.name}
                        </span>
                        <span className="font-semibold text-[#52566B] tabular-nums">
                          {loc.value} ({pct}%)
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* Company-wise Applicant Distribution */}
          <section className="rounded-2xl border border-[#E6E8F2] bg-white p-5 sm:p-6 shadow-card">
            <div className="mb-4">
              <h2 className="text-base font-semibold tracking-tight text-[#202338]">
                Company-wise Applicant Distribution
              </h2>
              <p className="text-xs text-[#6E738A]">
                Top source organizations represented in the filtered talent pool
              </p>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={companyDistribution}
                  layout="vertical"
                  margin={{ top: 4, right: 24, left: 16, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#EEF0F6" />
                  <XAxis
                    type="number"
                    allowDecimals={false}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#6E738A', fontSize: 12 }}
                  />
                  <YAxis
                    type="category"
                    dataKey="company"
                    width={130}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#202338', fontSize: 12 }}
                  />
                  <Tooltip cursor={{ fill: '#F7F8FC' }} content={<ReportsTooltip />} />
                  <Bar
                    dataKey="count"
                    name="Applicants"
                    fill="#8B83F6"
                    radius={[0, 8, 8, 0]}
                    barSize={20}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Stage Breakdown Summary Table */}
          <section className="rounded-2xl border border-[#E6E8F2] bg-white shadow-card overflow-hidden">
            <div className="border-b border-[#EEF0F6] px-6 py-4">
              <h2 className="text-base font-semibold tracking-tight text-[#202338]">
                Stage Breakdown &amp; Compensation Benchmarks
              </h2>
              <p className="text-xs text-[#6E738A]">
                Average experience and current CTC by pipeline status
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#EEF0F6] bg-[#F7F8FC] text-[11px] font-semibold uppercase tracking-[0.05em] text-[#6E738A]">
                    <th className="py-3 pl-6 pr-3">Pipeline Stage</th>
                    <th className="px-3 py-3">Candidates</th>
                    <th className="px-3 py-3">Pool Share</th>
                    <th className="px-3 py-3">Avg Experience</th>
                    <th className="py-3 pl-3 pr-6 text-right">Avg Current CTC</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F2F3F8] text-sm">
                  {stageSummaryRows.map((row) => (
                    <tr key={row.status} className="hover:bg-[#F7F8FC] transition-colors">
                      <td className="py-3.5 pl-6 pr-3">
                        <CandidateStatusBadge status={row.status} />
                      </td>
                      <td className="px-3 py-3.5 text-xs font-bold text-[#202338] tabular-nums">
                        {row.count}
                      </td>
                      <td className="px-3 py-3.5 text-xs text-[#52566B] tabular-nums">
                        {row.sharePct}%
                      </td>
                      <td className="px-3 py-3.5 text-xs font-medium text-[#202338] tabular-nums">
                        {row.count > 0 ? formatExperience(row.avgExp) : '—'}
                      </td>
                      <td className="py-3.5 pl-3 pr-6 text-right text-xs font-semibold text-[#202338] tabular-nums">
                        {row.count > 0 ? formatCTC(row.avgCtc) : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
};
