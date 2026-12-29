import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  Edit3,
  FileSpreadsheet,
  PauseCircle,
  Plus,
  Trash2,
  TrendingDown,
  TrendingUp,
  UserCheck,
  UserPlus,
  Users,
  XCircle,
} from 'lucide-react';
import {
  Area,
  AreaChart,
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
import { ActivityEvent } from '../types/recruitment';
import { Avatar } from '../components/ui/Avatar';
import { CandidateStatusBadge } from '../components/ui/StatusBadge';
import {
  formatCTC,
  formatExperience,
  formatRelativeTime,
  formatShortDate,
} from '../utils/formatters';

interface KpiCardProps {
  label: string;
  sublabel: string;
  value: number;
  badgeText: string;
  badgeTone: 'positive' | 'negative' | 'neutral' | 'warning';
  icon: React.ReactNode;
  accentColor: string;
  bgTint: string;
  barPercent: number;
  sparkline?: number[];
  onClick?: () => void;
}

const BADGE_TONE_CLASSES: Record<KpiCardProps['badgeTone'], string> = {
  positive: 'bg-[#16A36A]/10 text-[#117A4F] border-[#16A36A]/20',
  negative: 'bg-[#E05260]/10 text-[#B83240] border-[#E05260]/20',
  warning: 'bg-[#E6A23C]/12 text-[#9E640E] border-[#E6A23C]/25',
  neutral: 'bg-[#F3F4FA] text-[#52566B] border-[#E2E5F0]',
};

const MiniSparkline: React.FC<{ values: number[]; color: string }> = ({ values, color }) => {
  if (values.length < 2) return null;
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const range = Math.max(1, max - min);
  const width = 76;
  const height = 26;
  const points = values
    .map((v, i) => {
      const x = (i / (values.length - 1)) * width;
      const y = height - 3 - ((v - min) / range) * (height - 6);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="overflow-visible">
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  );
};

const KpiCard: React.FC<KpiCardProps> = ({
  label,
  sublabel,
  value,
  badgeText,
  badgeTone,
  icon,
  accentColor,
  bgTint,
  barPercent,
  sparkline,
  onClick,
}) => (
  <button
    type="button"
    onClick={onClick}
    className="group relative flex flex-col justify-between rounded-2xl border border-[#E6E8F2] bg-white p-5 text-left shadow-card hover:border-[#635BDB]/35 hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#635BDB]/30"
  >
    <div className="flex items-start justify-between gap-2 w-full">
      <div
        className="flex h-10 w-10 items-center justify-center rounded-xl border border-black/[0.04] transition-transform duration-200 group-hover:scale-105"
        style={{ backgroundColor: bgTint, color: accentColor }}
      >
        {icon}
      </div>
      <span
        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold tabular-nums ${BADGE_TONE_CLASSES[badgeTone]}`}
      >
        {badgeTone === 'positive' && <TrendingUp className="h-3 w-3" />}
        {badgeTone === 'negative' && <TrendingDown className="h-3 w-3" />}
        {badgeText}
      </span>
    </div>

    <div className="mt-4 flex items-end justify-between gap-2">
      <div>
        <p className="text-[30px] leading-none font-bold tracking-tight text-[#202338] tabular-nums">
          {value}
        </p>
        <p className="mt-2 text-[13px] font-semibold text-[#202338] group-hover:text-[#635BDB] transition-colors">
          {label}
        </p>
        <p className="mt-0.5 text-[11.5px] text-[#6E738A]">{sublabel}</p>
      </div>
      {sparkline && (
        <div className="pb-1 opacity-85 group-hover:opacity-100 transition-opacity">
          <MiniSparkline values={sparkline} color={accentColor} />
        </div>
      )}
    </div>

    <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[#F1F3F9]">
      <div
        className="h-full rounded-full transition-all duration-500"
        style={{
          width: `${Math.max(6, Math.min(100, barPercent))}%`,
          backgroundColor: accentColor,
        }}
      />
    </div>
  </button>
);

interface ChartTooltipPayloadItem {
  name: string;
  value: number;
  color?: string;
}

const CustomChartTooltip: React.FC<{
  active?: boolean;
  label?: string;
  payload?: ChartTooltipPayloadItem[];
}> = ({ active, label, payload }) => {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-xl border border-[#E2E5F0] bg-white px-3.5 py-2.5 shadow-popover text-xs">
      {label && <p className="mb-1.5 font-semibold text-[#202338]">{label}</p>}
      <div className="space-y-1">
        {payload.map((entry) => (
          <div key={entry.name} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-[#52566B]">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: entry.color || '#635BDB' }}
              />
              {entry.name}
            </span>
            <span className="font-bold text-[#202338] tabular-nums">{entry.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

function getActivityIcon(type: ActivityEvent['type']) {
  switch (type) {
    case 'create':
      return {
        icon: <UserPlus className="h-3.5 w-3.5" />,
        bg: 'bg-[#635BDB]/10 text-[#635BDB]',
      };
    case 'interview':
      return {
        icon: <CalendarCheck2 className="h-3.5 w-3.5" />,
        bg: 'bg-[#2563EB]/10 text-[#2563EB]',
      };
    case 'edit':
      return {
        icon: <Edit3 className="h-3.5 w-3.5" />,
        bg: 'bg-[#85899E]/15 text-[#52566B]',
      };
    case 'import':
      return {
        icon: <FileSpreadsheet className="h-3.5 w-3.5" />,
        bg: 'bg-[#16A36A]/10 text-[#16A36A]',
      };
    case 'delete':
      return {
        icon: <Trash2 className="h-3.5 w-3.5" />,
        bg: 'bg-[#E05260]/10 text-[#E05260]',
      };
    default:
      return {
        icon: <CheckCircle2 className="h-3.5 w-3.5" />,
        bg: 'bg-[#16A36A]/10 text-[#16A36A]',
      };
  }
}

export const DashboardPage: React.FC = () => {
  const {
    candidates,
    interviews,
    activities,
    setActiveRoute,
    openCandidateProfile,
    openCandidateForm,
    openScheduleModal,
  } = useHireFlow();

  const [showAppsSeries, setShowAppsSeries] = useState(true);
  const [showProgressedSeries, setShowProgressedSeries] = useState(true);

  const stats = useMemo(() => {
    const total = candidates.length;
    const shortlisted = candidates.filter((c) => c.status === 'Shortlisted').length;
    const scheduledCandidates = candidates.filter((c) => c.status === 'Scheduled').length;
    const activeInterviews = interviews.filter(
      (iv) => iv.status === 'Scheduled' || iv.status === 'Rescheduled'
    ).length;
    const completedInterviews = interviews.filter(
      (iv) => iv.status === 'Completed'
    ).length;
    const scheduledCount = Math.max(scheduledCandidates, activeInterviews);
    const onHold = candidates.filter((c) => c.status === 'On Hold').length;
    const rejected = candidates.filter((c) => c.status === 'Rejected').length;
    const newCount = candidates.filter((c) => c.status === 'New').length;

    const avgExp =
      total > 0
        ? (
            candidates.reduce((sum, c) => sum + c.totalExperience, 0) / total
          ).toFixed(1)
        : '0';

    const now = Date.now();
    const dayMs = 86400000;
    const recentWindow = candidates.filter(
      (c) => now - new Date(`${c.appliedDate}T12:00:00`).getTime() <= 14 * dayMs
    ).length;
    const prevWindow = candidates.filter((c) => {
      const diff = now - new Date(`${c.appliedDate}T12:00:00`).getTime();
      return diff > 14 * dayMs && diff <= 28 * dayMs;
    }).length;
    const growthPct =
      prevWindow > 0
        ? Math.round(((recentWindow - prevWindow) / prevWindow) * 100)
        : recentWindow > 0
        ? 100
        : 0;

    const pctOfTotal = (count: number) =>
      total > 0 ? Math.round((count / total) * 100) : 0;

    return {
      total,
      shortlisted,
      scheduledCount,
      scheduledCandidates,
      activeInterviews,
      completedInterviews,
      onHold,
      rejected,
      newCount,
      avgExp,
      growthPct,
      shortlistShare: pctOfTotal(shortlisted),
      holdShare: pctOfTotal(onHold),
      rejectShare: pctOfTotal(rejected),
      decisionPoolCount: shortlisted + scheduledCandidates + onHold + rejected,
    };
  }, [candidates, interviews]);

  // Applications over time (6 5-day buckets derived from candidate appliedDates)
  const applicationsSeries = useMemo(() => {
    const buckets: {
      label: string;
      applications: number;
      shortlisted: number;
    }[] = [];
    const today = new Date();
    today.setHours(23, 59, 59, 999);

    for (let i = 5; i >= 0; i--) {
      const endDate = new Date(today);
      endDate.setDate(today.getDate() - i * 5);
      const startDate = new Date(endDate);
      startDate.setDate(endDate.getDate() - 4);
      startDate.setHours(0, 0, 0, 0);

      const label = endDate.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
      });

      const inBucket = candidates.filter((c) => {
        const t = new Date(`${c.appliedDate}T12:00:00`).getTime();
        return t >= startDate.getTime() && t <= endDate.getTime();
      });

      buckets.push({
        label,
        applications: inBucket.length,
        shortlisted: inBucket.filter(
          (c) => c.status === 'Shortlisted' || c.status === 'Scheduled'
        ).length,
      });
    }
    return buckets;
  }, [candidates]);

  const appSparkline = useMemo(
    () => applicationsSeries.map((b) => b.applications),
    [applicationsSeries]
  );

  // Donut chart data: Shortlisted, Hold, Rejected, Scheduled
  const distributionData = useMemo(
    () => [
      { name: 'Shortlisted', value: stats.shortlisted, color: '#16A36A' },
      { name: 'Scheduled', value: stats.scheduledCandidates, color: '#635BDB' },
      { name: 'On Hold', value: stats.onHold, color: '#E6A23C' },
      { name: 'Rejected', value: stats.rejected, color: '#E05260' },
    ],
    [stats]
  );

  const funnelStages = useMemo(() => {
    const total = Math.max(1, stats.total);
    const reviewed = candidates.filter((c) => c.status !== 'New').length;
    const shortlistedPlus = candidates.filter(
      (c) => c.status === 'Shortlisted' || c.status === 'Scheduled'
    ).length;
    const interviewed = candidates.filter((c) => c.status === 'Scheduled').length;
    const activeFinal = candidates.filter(
      (c) => c.status === 'Shortlisted' || c.status === 'Scheduled'
    ).length;

    return [
      {
        stage: 'Total Applied',
        count: stats.total,
        pct: 100,
        color: '#635BDB',
      },
      {
        stage: 'Screened & Reviewed',
        count: reviewed,
        pct: Math.round((reviewed / total) * 100),
        color: '#8B83F6',
      },
      {
        stage: 'Shortlisted Pool',
        count: shortlistedPlus,
        pct: Math.round((shortlistedPlus / total) * 100),
        color: '#16A36A',
      },
      {
        stage: 'Interviews Scheduled',
        count: interviewed,
        pct: Math.round((interviewed / total) * 100),
        color: '#2563EB',
      },
      {
        stage: 'Active Contenders',
        count: activeFinal,
        pct: Math.round((activeFinal / total) * 100),
        color: '#0F766E',
      },
    ];
  }, [candidates, stats.total]);

  const recentCandidates = useMemo(
    () =>
      [...candidates]
        .sort((a, b) => b.appliedDate.localeCompare(a.appliedDate))
        .slice(0, 6),
    [candidates]
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-[-0.02em] text-[#202338]">
              Good morning, Recruiter 👋
            </h1>
            <span className="rounded-full border border-[#635BDB]/20 bg-[#635BDB]/[0.07] px-2.5 py-0.5 text-[11px] font-semibold text-[#635BDB]">
              Demo Workspace
            </span>
          </div>
          <p className="mt-1 text-sm text-[#6E738A]">
            Here&apos;s what&apos;s happening with your hiring pipeline.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => openScheduleModal()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E5F0] bg-white px-3.5 py-2 text-xs sm:text-[13px] font-semibold text-[#202338] shadow-sm hover:bg-[#F7F8FC] hover:border-[#D3D7E8] transition-all"
          >
            <CalendarCheck2 className="h-4 w-4 text-[#635BDB]" />
            Schedule Interview
          </button>
          <button
            type="button"
            onClick={() => openCandidateForm(null)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#635BDB] px-4 py-2 text-xs sm:text-[13px] font-semibold text-white shadow-sm hover:bg-[#524AC8] active:scale-[0.99] transition-all"
          >
            <Plus className="h-4 w-4" />
            Add Candidate
          </button>
        </div>
      </div>

      {/* 5 KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        <KpiCard
          label="Total Applicants"
          sublabel={`Avg ${stats.avgExp} yrs experience`}
          value={stats.total}
          badgeText={`${stats.growthPct >= 0 ? '+' : ''}${stats.growthPct}% 14d`}
          badgeTone={stats.growthPct >= 0 ? 'positive' : 'negative'}
          icon={<Users className="h-5 w-5" />}
          accentColor="#635BDB"
          bgTint="rgba(99, 91, 219, 0.1)"
          barPercent={100}
          sparkline={appSparkline}
          onClick={() => setActiveRoute('applicants')}
        />
        <KpiCard
          label="Shortlisted Candidates"
          sublabel="Cleared initial evaluation"
          value={stats.shortlisted}
          badgeText={`${stats.shortlistShare}% of pool`}
          badgeTone="positive"
          icon={<UserCheck className="h-5 w-5" />}
          accentColor="#16A36A"
          bgTint="rgba(22, 163, 106, 0.1)"
          barPercent={stats.shortlistShare}
          onClick={() => setActiveRoute('pipeline')}
        />
        <KpiCard
          label="Interviews Scheduled"
          sublabel={`${stats.completedInterviews} completed rounds`}
          value={stats.scheduledCount}
          badgeText={`${stats.activeInterviews} upcoming`}
          badgeTone="neutral"
          icon={<CalendarCheck2 className="h-5 w-5" />}
          accentColor="#2563EB"
          bgTint="rgba(37, 99, 235, 0.1)"
          barPercent={stats.total ? (stats.scheduledCount / stats.total) * 100 : 0}
          onClick={() => setActiveRoute('interviews')}
        />
        <KpiCard
          label="On Hold"
          sublabel="Awaiting headcount / review"
          value={stats.onHold}
          badgeText={`${stats.holdShare}% of pool`}
          badgeTone="warning"
          icon={<PauseCircle className="h-5 w-5" />}
          accentColor="#E6A23C"
          bgTint="rgba(230, 162, 60, 0.14)"
          barPercent={stats.holdShare}
          onClick={() => setActiveRoute('pipeline')}
        />
        <KpiCard
          label="Rejected"
          sublabel="Closed in screening or panel"
          value={stats.rejected}
          badgeText={`${stats.rejectShare}% rate`}
          badgeTone="negative"
          icon={<XCircle className="h-5 w-5" />}
          accentColor="#E05260"
          bgTint="rgba(224, 82, 96, 0.1)"
          barPercent={stats.rejectShare}
          onClick={() => setActiveRoute('reports')}
        />
      </section>

      {/* Analytics Row 1: Applications Overview + Hiring Distribution */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 rounded-2xl border border-[#E6E8F2] bg-white p-5 sm:p-6 shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="text-base font-semibold tracking-tight text-[#202338]">
                Applications Overview
              </h2>
              <p className="text-xs text-[#6E738A]">
                Inbound candidate volume vs progressed applicants over the last 30 days
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowAppsSeries((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-all ${
                  showAppsSeries
                    ? 'border-[#635BDB]/30 bg-[#EEF0FF] text-[#202338]'
                    : 'border-[#E5E7F0] bg-white text-[#85899E] opacity-60'
                }`}
              >
                <span className="h-2 w-2 rounded-full bg-[#635BDB]" />
                Applications
              </button>
              <button
                type="button"
                onClick={() => setShowProgressedSeries((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-all ${
                  showProgressedSeries
                    ? 'border-[#16A36A]/30 bg-[#16A36A]/10 text-[#202338]'
                    : 'border-[#E5E7F0] bg-white text-[#85899E] opacity-60'
                }`}
              >
                <span className="h-2 w-2 rounded-full bg-[#16A36A]" />
                Progressed
              </button>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={applicationsSeries}
                margin={{ top: 8, right: 12, left: -18, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="hireflowAppsGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#635BDB" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#635BDB" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="hireflowProgGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#16A36A" stopOpacity={0.12} />
                    <stop offset="95%" stopColor="#16A36A" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EEF0F6" />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#6E738A', fontSize: 11.5 }}
                />
                <YAxis
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#6E738A', fontSize: 11.5 }}
                />
                <Tooltip content={<CustomChartTooltip />} />
                {showAppsSeries && (
                  <Area
                    type="monotone"
                    dataKey="applications"
                    name="Applications"
                    stroke="#635BDB"
                    strokeWidth={2.5}
                    fill="url(#hireflowAppsGrad)"
                    activeDot={{ r: 5, strokeWidth: 2, stroke: '#fff' }}
                  />
                )}
                {showProgressedSeries && (
                  <Area
                    type="monotone"
                    dataKey="shortlisted"
                    name="Shortlisted / Scheduled"
                    stroke="#16A36A"
                    strokeWidth={2}
                    fill="url(#hireflowProgGrad)"
                    activeDot={{ r: 4, strokeWidth: 2, stroke: '#fff' }}
                  />
                )}
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Hiring Distribution Donut */}
        <div className="lg:col-span-4 rounded-2xl border border-[#E6E8F2] bg-white p-5 sm:p-6 shadow-card flex flex-col justify-between">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold tracking-tight text-[#202338]">
                Hiring Distribution
              </h2>
              <p className="text-xs text-[#6E738A]">
                Shortlisted, Scheduled, Hold &amp; Rejected
              </p>
            </div>
            {stats.newCount > 0 && (
              <span className="rounded-full bg-[#F3F4FA] border border-[#E2E5F0] px-2 py-0.5 text-[11px] font-semibold text-[#52566B] tabular-nums">
                +{stats.newCount} New
              </span>
            )}
          </div>

          <div className="relative h-52 w-full my-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={distributionData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={82}
                  paddingAngle={3}
                  strokeWidth={0}
                >
                  {distributionData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomChartTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold text-[#202338] tabular-nums">
                {stats.decisionPoolCount}
              </span>
              <span className="text-[11px] font-medium text-[#6E738A]">In Pipeline</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 pt-3 border-t border-[#F0F1F6]">
            {distributionData.map((item) => {
              const share =
                stats.decisionPoolCount > 0
                  ? Math.round((item.value / stats.decisionPoolCount) * 100)
                  : 0;
              return (
                <div key={item.name} className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 text-[#52566B]">
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    {item.name}
                  </span>
                  <span className="font-semibold text-[#202338] tabular-nums">
                    {item.value}{' '}
                    <span className="text-[10.5px] font-normal text-[#85899E]">
                      ({share}%)
                    </span>
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Analytics Row 2: Horizontal Funnel + Recent Activity */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-2xl border border-[#E6E8F2] bg-white p-5 sm:p-6 shadow-card">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-base font-semibold tracking-tight text-[#202338]">
                Hiring Pipeline
              </h2>
              <p className="text-xs text-[#6E738A]">
                Horizontal funnel progression across evaluation stages
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveRoute('pipeline')}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-[#635BDB] hover:bg-[#EEF0FF] transition-colors"
            >
              Open Board
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="space-y-4">
            {funnelStages.map((stage) => (
              <div key={stage.stage} className="group space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#202338]">{stage.stage}</span>
                  <div className="flex items-center gap-2.5 tabular-nums">
                    <span className="font-bold text-[#202338]">{stage.count}</span>
                    <span className="rounded-md bg-[#F4F5FA] px-1.5 py-0.5 text-[11px] font-semibold text-[#52566B] min-w-[42px] text-center">
                      {stage.pct}%
                    </span>
                  </div>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-[#F1F3F9]">
                  <div
                    className="h-full rounded-full transition-all duration-500 group-hover:brightness-95"
                    style={{
                      width: `${Math.max(4, stage.pct)}%`,
                      backgroundColor: stage.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="lg:col-span-5 rounded-2xl border border-[#E6E8F2] bg-white p-5 sm:p-6 shadow-card flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold tracking-tight text-[#202338]">
                Recent Activity
              </h2>
              <p className="text-xs text-[#6E738A]">
                Live status updates &amp; interview events
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#F4F5FA] px-2.5 py-1 text-[11px] font-medium text-[#6E738A]">
              <Clock className="h-3 w-3" />
              Live
            </span>
          </div>

          <div className="flex-1 space-y-1.5 overflow-y-auto max-h-64 pr-1">
            {activities.slice(0, 6).map((act) => {
              const badge = getActivityIcon(act.type);
              return (
                <div
                  key={act.id}
                  onClick={() => {
                    if (act.candidateId) openCandidateProfile(act.candidateId);
                  }}
                  className={`flex items-start gap-3 rounded-xl p-2.5 transition-colors ${
                    act.candidateId ? 'cursor-pointer hover:bg-[#F7F8FC]' : ''
                  }`}
                >
                  <div
                    className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${badge.bg}`}
                  >
                    {badge.icon}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-[#202338] leading-snug">
                      <span className="font-semibold">{act.candidateName}</span>{' '}
                      <span className="text-[#52566B]">{act.action}</span>
                    </p>
                    {act.detail && (
                      <p className="mt-0.5 text-[11px] text-[#6E738A] truncate">
                        {act.detail}
                      </p>
                    )}
                  </div>
                  <span className="shrink-0 text-[11px] font-medium text-[#85899E] tabular-nums">
                    {formatRelativeTime(act.timestamp)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Recently Added Candidates Compact Table */}
      <section className="rounded-2xl border border-[#E6E8F2] bg-white shadow-card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EEF0F6] px-5 sm:px-6 py-4">
          <div>
            <h2 className="text-base font-semibold tracking-tight text-[#202338]">
              Recently Added Candidates
            </h2>
            <p className="text-xs text-[#6E738A]">
              Latest demonstration candidate records entering your pipeline
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveRoute('applicants')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E5F0] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#202338] hover:bg-[#F7F8FC] hover:border-[#D3D7E8] transition-all"
          >
            View all applicants
            <ArrowRight className="h-3.5 w-3.5 text-[#635BDB]" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left border-collapse">
            <thead>
              <tr className="border-b border-[#EEF0F6] bg-[#F7F8FC] text-[11px] font-semibold uppercase tracking-[0.05em] text-[#6E738A]">
                <th className="py-3 pl-6 pr-3">Candidate</th>
                <th className="px-3 py-3">Role &amp; Company</th>
                <th className="px-3 py-3">Experience</th>
                <th className="px-3 py-3">Current CTC</th>
                <th className="px-3 py-3">Location</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-3 py-3">Applied</th>
                <th className="py-3 pl-3 pr-6 text-right">Profile</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2F3F8] text-sm">
              {recentCandidates.map((cand) => (
                <tr
                  key={cand.id}
                  onClick={() => openCandidateProfile(cand.id)}
                  className="group cursor-pointer hover:bg-[#F7F8FC] transition-colors"
                >
                  <td className="py-3.5 pl-6 pr-3">
                    <div className="flex items-center gap-3">
                      <Avatar name={cand.fullName} color={cand.avatarColor} size="sm" />
                      <div className="min-w-0">
                        <p className="font-semibold text-[#202338] group-hover:text-[#635BDB] transition-colors truncate">
                          {cand.fullName}
                        </p>
                        <p className="text-xs text-[#6E738A] truncate">{cand.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3.5">
                    <p className="text-[13px] font-medium text-[#202338]">
                      {cand.currentDesignation}
                    </p>
                    <p className="text-xs text-[#6E738A]">{cand.currentCompany}</p>
                  </td>
                  <td className="px-3 py-3.5 text-xs font-semibold text-[#202338] whitespace-nowrap tabular-nums">
                    {formatExperience(cand.totalExperience)}
                  </td>
                  <td className="px-3 py-3.5 text-xs font-semibold text-[#202338] whitespace-nowrap tabular-nums">
                    {formatCTC(cand.currentCTC)}
                  </td>
                  <td className="px-3 py-3.5 text-xs text-[#52566B] whitespace-nowrap">
                    {cand.currentLocation}
                  </td>
                  <td className="px-3 py-3.5">
                    <CandidateStatusBadge status={cand.status} />
                  </td>
                  <td className="px-3 py-3.5 text-xs text-[#6E738A] whitespace-nowrap tabular-nums">
                    {formatShortDate(cand.appliedDate)}
                  </td>
                  <td className="py-3.5 pl-3 pr-6 text-right">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openCandidateProfile(cand.id);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-[#635BDB] hover:bg-[#EEF0FF] transition-colors"
                    >
                      Inspect
                      <ArrowRight className="h-3 w-3 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
