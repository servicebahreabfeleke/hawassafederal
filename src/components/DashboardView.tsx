import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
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
import { ArrowRight, Plus } from 'lucide-react';
import {
  Citation,
  Language,
  RoadUserCategoryId,
  TimeframeFilter,
} from '../types/portal';
import { TRANSLATIONS } from '../data/i18n';
import { ROAD_USER_CATEGORIES, SUB_CITIES } from '../data/seedData';
import { formatEtb, formatShortDate, toEthiopianDate } from '../utils/calculations';
import { EthiopianPlate } from './EthiopianPlate';
import { StatusLabel } from './StatusLabel';

interface DashboardViewProps {
  citations: Citation[];
  language: Language;
  onIssueCitation: () => void;
  onViewCitation: (id: string) => void;
  onOpenCitationsFiltered: (categoryId?: RoadUserCategoryId) => void;
}

const REFERENCE_NOW = new Date('2026-12-24T23:59:59Z');

function isWithinTimeframe(iso: string, tf: TimeframeFilter): boolean {
  if (tf === 'all') return true;
  const d = new Date(iso);
  if (tf === 'today') {
    return iso.slice(0, 10) === '2026-12-24';
  }
  const diffDays = (REFERENCE_NOW.getTime() - d.getTime()) / 86400000;
  if (tf === 'week') return diffDays <= 7 && diffDays >= -1;
  if (tf === 'month') return d.getUTCFullYear() === 2026 && d.getUTCMonth() === 11;
  if (tf === 'year') return d.getUTCFullYear() === 2026;
  return true;
}

export function DashboardView({
  citations,
  language,
  onIssueCitation,
  onViewCitation,
  onOpenCitationsFiltered,
}: DashboardViewProps) {
  const t = TRANSLATIONS[language];
  const [timeframe, setTimeframe] = useState<TimeframeFilter>('all');
  const [chartType, setChartType] = useState<'area' | 'bar'>('area');

  const filtered = useMemo(
    () => citations.filter((c) => isWithinTimeframe(c.issuedAt, timeframe)),
    [citations, timeframe]
  );

  const metrics = useMemo(() => {
    const collected = filtered
      .filter((c) => c.status === 'paid')
      .reduce((acc, c) => acc + c.totalEtb, 0);
    const settledCount = filtered.filter((c) => c.status === 'paid').length;

    const grace = filtered
      .filter((c) => c.status === 'grace' || c.status === 'contested')
      .reduce((acc, c) => acc + c.totalEtb, 0);
    const graceCount = filtered.filter((c) => c.status === 'grace' || c.status === 'contested').length;

    const overdue = filtered
      .filter((c) => c.status === 'overdue')
      .reduce((acc, c) => acc + c.totalEtb, 0);
    const overdueCount = filtered.filter((c) => c.status === 'overdue').length;

    const lateFees = filtered.reduce((acc, c) => acc + c.lateFeeEtb, 0);
    const totalValue = collected + grace + overdue;
    const collectionRate = totalValue > 0 ? Math.round((collected / totalValue) * 100) : 0;
    const averageFine = filtered.length > 0 ? Math.round(totalValue / filtered.length) : 0;

    return {
      collected,
      settledCount,
      grace,
      graceCount,
      overdue,
      overdueCount,
      lateFees,
      totalValue,
      collectionRate,
      averageFine,
    };
  }, [filtered]);

  const timeSeries = useMemo(() => {
    if (timeframe === 'today') {
      const slots = ['06:00', '08:00', '10:00', '12:00', '14:00', '16:00', '18:00'];
      const buckets = slots.map((label) => ({ label, collected: 0, pending: 0 }));
      filtered.forEach((c) => {
        const hour = new Date(c.issuedAt).getUTCHours();
        const idx = Math.min(buckets.length - 1, Math.max(0, Math.floor((hour - 6) / 2)));
        if (c.status === 'paid') buckets[idx].collected += c.totalEtb;
        else buckets[idx].pending += c.totalEtb;
      });
      return buckets;
    }

    if (timeframe === 'week' || timeframe === 'month') {
      const map = new Map<string, { label: string; sortKey: string; collected: number; pending: number }>();
      filtered.forEach((c) => {
        const key = c.issuedAt.slice(0, 10);
        const dt = new Date(c.issuedAt);
        const label = dt.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
        const cur = map.get(key) ?? { label, sortKey: key, collected: 0, pending: 0 };
        if (c.status === 'paid') cur.collected += c.totalEtb;
        else cur.pending += c.totalEtb;
        map.set(key, cur);
      });
      return Array.from(map.values()).sort((a, b) => a.sortKey.localeCompare(b.sortKey));
    }

    // Year / All Time grouped by month
    const monthNames = ['Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthIdx = [7, 8, 9, 10, 11];
    return monthNames.map((label, i) => {
      const m = monthIdx[i];
      let collected = 0;
      let pending = 0;
      filtered.forEach((c) => {
        if (new Date(c.issuedAt).getUTCMonth() === m) {
          if (c.status === 'paid') collected += c.totalEtb;
          else pending += c.totalEtb;
        }
      });
      return { label: `${label} 26`, collected, pending };
    });
  }, [filtered, timeframe]);

  const categoryBreakdown = useMemo(() => {
    const totals = new Map<RoadUserCategoryId, { amount: number; count: number }>();
    filtered.forEach((c) => {
      const prev = totals.get(c.categoryId) ?? { amount: 0, count: 0 };
      totals.set(c.categoryId, { amount: prev.amount + c.totalEtb, count: prev.count + 1 });
    });

    return ROAD_USER_CATEGORIES.map((cat) => ({
      ...cat,
      amount: totals.get(cat.id)?.amount ?? 0,
      count: totals.get(cat.id)?.count ?? 0,
    }))
      .filter((cat) => cat.amount > 0)
      .sort((a, b) => b.amount - a.amount);
  }, [filtered]);

  const subCityBreakdown = useMemo(() => {
    const totals = new Map<string, { amount: number; count: number; paid: number }>();
    SUB_CITIES.forEach((sc) => totals.set(sc, { amount: 0, count: 0, paid: 0 }));
    filtered.forEach((c) => {
      const prev = totals.get(c.subCity) ?? { amount: 0, count: 0, paid: 0 };
      totals.set(c.subCity, {
        amount: prev.amount + c.totalEtb,
        count: prev.count + 1,
        paid: prev.paid + (c.status === 'paid' ? c.totalEtb : 0),
      });
    });
    const arr = Array.from(totals.entries())
      .map(([name, val]) => ({ name, ...val }))
      .sort((a, b) => b.amount - a.amount);
    const maxAmount = Math.max(1, ...arr.map((x) => x.amount));
    return { items: arr, maxAmount };
  }, [filtered]);

  const recentCitations = useMemo(
    () =>
      [...filtered]
        .sort((a, b) => new Date(b.issuedAt).getTime() - new Date(a.issuedAt).getTime())
        .slice(0, 6),
    [filtered]
  );

  const ethDate = toEthiopianDate('2026-12-24T10:00:00Z', language === 'am' ? 'am' : 'en');
  const timeframeKeys: TimeframeFilter[] = ['today', 'week', 'month', 'year', 'all'];

  return (
    <div className="view-enter space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Traffic enforcement &amp; fine revenue
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {ethDate} · 24 Dec 2026 · {t.municipality}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-lg border border-[#E2E8E5] bg-white p-1" role="tablist" aria-label="Timeframe filter">
            {timeframeKeys.map((tf) => (
              <button
                key={tf}
                type="button"
                role="tab"
                aria-selected={timeframe === tf}
                onClick={() => setTimeframe(tf)}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  timeframe === tf
                    ? 'bg-[#0B5D4A] text-white'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                {t.timeframes[tf]}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onIssueCitation}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B5D4A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#08493A] whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{t.actions.issueCitation}</span>
          </button>
        </div>
      </div>

      {/* Flat Single-Elevation KPI Strip */}
      <section className="grid grid-cols-1 divide-y divide-[#E2E8E5] overflow-hidden rounded-xl border border-[#E2E8E5] bg-white sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-5 lg:divide-x">
        <div className="p-5 sm:border-b sm:border-r lg:border-b-0 lg:border-r-0 border-[#E2E8E5]">
          <p className="text-xs font-medium text-slate-500">{t.kpi.collectedRevenue}</p>
          <p className="mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums text-[#0B5D4A]">
            {formatEtb(metrics.collected)}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
            {metrics.settledCount} settled via Telebirr &amp; CBE
          </p>
        </div>

        <div className="p-5 sm:border-b lg:border-b-0 border-[#E2E8E5]">
          <p className="text-xs font-medium text-slate-500">{t.kpi.gracePeriod}</p>
          <p className="mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums text-slate-900">
            {formatEtb(metrics.grace)}
          </p>
          <p className="mt-1.5 text-xs text-[#92400E] tabular-nums">
            {metrics.graceCount} awaiting Day 10 deadline
          </p>
        </div>

        <div className="p-5 sm:border-b sm:border-r lg:border-b-0 lg:border-r-0 border-[#E2E8E5]">
          <p className="text-xs font-medium text-slate-500">{t.kpi.overdueDelinquent}</p>
          <p className="mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums text-[#991B1B]">
            {formatEtb(metrics.overdue)}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
            {metrics.overdueCount} citations · {formatEtb(metrics.lateFees)} late fees
          </p>
        </div>

        <div className="p-5 sm:border-b lg:border-b-0 border-[#E2E8E5]">
          <p className="text-xs font-medium text-slate-500">{t.kpi.collectionRate}</p>
          <p className="mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums text-slate-900">
            {metrics.collectionRate}%
          </p>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-[#0B5D4A] transition-all duration-300"
              style={{ width: `${metrics.collectionRate}%` }}
            />
          </div>
        </div>

        <div className="p-5 sm:col-span-2 lg:col-span-1">
          <p className="text-xs font-medium text-slate-500">{t.kpi.averageFine}</p>
          <p className="mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums text-slate-900">
            {formatEtb(metrics.averageFine)}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
            {filtered.length} total citations assessed
          </p>
        </div>
      </section>

      {/* Primary Charts Row */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Revenue Over Time Chart */}
        <section className="rounded-xl border border-[#E2E8E5] bg-white p-6 xl:col-span-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Fine income generated over time
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Comparing settled municipal revenue against pending grace &amp; overdue balances (ETB).
              </p>
            </div>

            <div className="inline-flex rounded-lg border border-[#E2E8E5] bg-slate-50 p-0.5">
              <button
                type="button"
                onClick={() => setChartType('area')}
                className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  chartType === 'area' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                Area curve
              </button>
              <button
                type="button"
                onClick={() => setChartType('bar')}
                className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  chartType === 'bar' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                Bar comparison
              </button>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-5 text-xs text-slate-600">
            <span className="inline-flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#0B5D4A]" aria-hidden="true" />
              Collected fine (ETB)
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#D97706]" aria-hidden="true" />
              Pending / overdue (ETB)
            </span>
          </div>

          <div className="mt-4 h-[290px] w-full">
            {timeSeries.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">
                No citations recorded in this timeframe.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                {chartType === 'area' ? (
                  <AreaChart data={timeSeries} margin={{ top: 10, right: 12, left: 4, bottom: 0 }}>
                    <defs>
                      <linearGradient id="gradCollected" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0B5D4A" stopOpacity={0.22} />
                        <stop offset="95%" stopColor="#0B5D4A" stopOpacity={0.01} />
                      </linearGradient>
                      <linearGradient id="gradPending" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#D97706" stopOpacity={0.18} />
                        <stop offset="95%" stopColor="#D97706" stopOpacity={0.01} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8E5" vertical={false} />
                    <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                    <YAxis
                      tick={{ fontSize: 11, fill: '#64748B' }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v) => (v >= 1000 ? `${(v / 1000).toFixed(1)}k` : `${v}`)}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#E2E8E5',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                      formatter={(value) => formatEtb(Number(value ?? 0))}
                    />
                    <Area
                      type="monotone"
                      dataKey="collected"
                      name="Collected"
                      stroke="#0B5D4A"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#gradCollected)"
                    />
                    <Area
                      type="monotone"
                      dataKey="pending"
                      name="Pending / overdue"
                      stroke="#D97706"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#gradPending)"
                    />
                  </AreaChart>
                ) : (
                  <BarChart data={timeSeries} margin={{ top: 10, right: 12, left: 4, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8E5" vertical={false} />
                    <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                    <YAxis
                      tick={{ fontSize: 11, fill: '#64748B' }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v) => (v >= 1000 ? `${(v / 1000).toFixed(1)}k` : `${v}`)}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#E2E8E5',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                      formatter={(value) => formatEtb(Number(value ?? 0))}
                    />
                    <Bar dataKey="collected" name="Collected" fill="#0B5D4A" radius={[4, 4, 0, 0]} maxBarSize={36} />
                    <Bar dataKey="pending" name="Pending / overdue" fill="#D97706" radius={[4, 4, 0, 0]} maxBarSize={36} />
                  </BarChart>
                )}
              </ResponsiveContainer>
            )}
          </div>
        </section>

        {/* Income by Road User Category Donut */}
        <section className="flex flex-col rounded-xl border border-[#E2E8E5] bg-white p-6 xl:col-span-4">
          <h2 className="text-base font-semibold text-slate-900">Income by road user category</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Click a category below to filter the citations ledger.
          </p>

          {categoryBreakdown.length === 0 ? (
            <div className="flex flex-1 items-center justify-center py-12 text-sm text-slate-400">
              No category revenue data.
            </div>
          ) : (
            <>
              <div className="relative mt-2 h-[200px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryBreakdown}
                      dataKey="amount"
                      nameKey="labelEn"
                      innerRadius={58}
                      outerRadius={84}
                      paddingAngle={2}
                      stroke="none"
                    >
                      {categoryBreakdown.map((entry) => (
                        <Cell key={entry.id} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#E2E8E5',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                      formatter={(value) => formatEtb(Number(value ?? 0))}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-[11px] font-medium text-slate-400">Total assessed</span>
                  <span className="font-mono text-base font-semibold tabular-nums text-slate-900">
                    {formatEtb(metrics.totalValue)}
                  </span>
                </div>
              </div>

              <div className="mt-2 divide-y divide-[#E2E8E5]">
                {categoryBreakdown.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => onOpenCitationsFiltered(cat.id)}
                    className="flex w-full items-center justify-between py-2 text-left text-xs transition-colors hover:bg-slate-50"
                  >
                    <span className="flex items-center gap-2 text-slate-700">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-sm"
                        style={{ backgroundColor: cat.color }}
                        aria-hidden="true"
                      />
                      <span className="font-medium">{cat.labelEn}</span>
                      <span className="text-slate-400">({cat.count})</span>
                    </span>
                    <span className="font-mono font-semibold tabular-nums text-slate-900">
                      {formatEtb(cat.amount)}
                    </span>
                  </button>
                ))}
              </div>
            </>
          )}
        </section>
      </div>

      {/* Operational Bottom Row */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Sub-City Corridor Breakdown */}
        <section className="rounded-xl border border-[#E2E8E5] bg-white p-6 xl:col-span-5">
          <h2 className="text-base font-semibold text-slate-900">Sub-city &amp; corridor activity</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Total fines assessed across active Hawassa enforcement checkpoints.
          </p>

          <div className="mt-5 space-y-3.5">
            {subCityBreakdown.items.map((row) => (
              <div key={row.name}>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-800">{row.name}</span>
                  <span className="font-mono tabular-nums text-slate-600">
                    {formatEtb(row.amount)} · {row.count}
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-[#0B5D4A]/85 transition-all duration-300"
                    style={{ width: `${(row.amount / subCityBreakdown.maxAmount) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Recent Citations Compact Table */}
        <section className="flex flex-col rounded-xl border border-[#E2E8E5] bg-white xl:col-span-7">
          <div className="flex items-center justify-between border-b border-[#E2E8E5] px-6 py-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Recent citations</h2>
              <p className="mt-0.5 text-xs text-slate-500">Latest enforcement entries across the selected timeframe.</p>
            </div>
            <button
              type="button"
              onClick={() => onOpenCitationsFiltered()}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B5D4A] hover:underline whitespace-nowrap"
            >
              <span>View all</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E2E8E5] bg-slate-50/70 text-[11px] font-semibold text-slate-500">
                  <th className="px-6 py-3">Ref / Date</th>
                  <th className="px-3 py-3">Offender / Plate</th>
                  <th className="px-3 py-3 text-right">Amount</th>
                  <th className="px-6 py-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8E5]">
                {recentCitations.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-10 text-center text-slate-400">
                      No citations match this timeframe.
                    </td>
                  </tr>
                ) : (
                  recentCitations.map((c) => (
                    <tr
                      key={c.id}
                      onClick={() => onViewCitation(c.id)}
                      className="cursor-pointer transition-colors hover:bg-slate-50"
                    >
                      <td className="px-6 py-3.5">
                        <p className="font-mono font-semibold text-slate-900">{c.refNo}</p>
                        <p className="mt-0.5 text-[11px] text-slate-500">{formatShortDate(c.issuedAt)}</p>
                      </td>
                      <td className="px-3 py-3.5">
                        <p className="font-medium text-slate-900">{c.driverName}</p>
                        <div className="mt-0.5">
                          <EthiopianPlate
                            code={c.plateCode}
                            regionAm={c.regionAm}
                            regionEn={c.regionEn}
                            plateNumber={c.plateNumber}
                            compact
                          />
                        </div>
                      </td>
                      <td className="px-3 py-3.5 text-right font-mono font-semibold tabular-nums text-slate-900">
                        {formatEtb(c.totalEtb)}
                      </td>
                      <td className="px-6 py-3.5 text-right">
                        <StatusLabel status={c.status} label={t.statuses[c.status]} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
