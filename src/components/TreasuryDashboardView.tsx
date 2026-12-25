import React, { useMemo } from 'react';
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
import { ArrowRight, CheckCircle2, CreditCard, FileSpreadsheet, Smartphone } from 'lucide-react';
import { AuthUser, Citation, Language } from '../types/portal';
import { TRANSLATIONS } from '../data/i18n';
import {
  exportCitationsToExcel,
  formatEtb,
  formatShortDate,
  getDaysRemaining,
  toEthiopianDate,
} from '../utils/calculations';
import { StatusLabel } from './StatusLabel';

interface TreasuryDashboardViewProps {
  user: AuthUser;
  citations: Citation[];
  language: Language;
  onOpenTelebirr: (citationId?: string) => void;
  onViewCitation: (id: string) => void;
  onOpenCitations: () => void;
}

const CHANNEL_COLORS: Record<string, string> = {
  'Telebirr SuperApp': '#0B5D4A',
  'Telebirr USSD': '#0F766E',
  'CBE Birr': '#1D4ED8',
};

export function TreasuryDashboardView({
  user,
  citations,
  language,
  onOpenTelebirr,
  onViewCitation,
  onOpenCitations,
}: TreasuryDashboardViewProps) {
  const t = TRANSLATIONS[language];

  const metrics = useMemo(() => {
    const settled = citations.filter((c) => c.status === 'paid');
    const collected = settled.reduce((a, c) => a + c.totalEtb, 0);

    const graceItems = citations.filter((c) => c.status === 'grace');
    const graceTotal = graceItems.reduce((a, c) => a + c.totalEtb, 0);

    const overdueItems = citations.filter((c) => c.status === 'overdue');
    const overdueTotal = overdueItems.reduce((a, c) => a + c.totalEtb, 0);
    const lateFeeTotal = overdueItems.reduce((a, c) => a + c.lateFeeEtb, 0);

    const contestedTotal = citations
      .filter((c) => c.status === 'contested')
      .reduce((a, c) => a + c.totalEtb, 0);

    const grandTotal = collected + graceTotal + overdueTotal + contestedTotal;
    const rate = grandTotal > 0 ? Math.round((collected / grandTotal) * 100) : 0;

    return {
      collected,
      settledCount: settled.length,
      graceTotal,
      graceCount: graceItems.length,
      overdueTotal,
      overdueCount: overdueItems.length,
      lateFeeTotal,
      contestedTotal,
      rate,
    };
  }, [citations]);

  const channelStats = useMemo(() => {
    const map = new Map<string, { channel: string; amount: number; count: number; color: string }>();
    ['Telebirr SuperApp', 'Telebirr USSD', 'CBE Birr'].forEach((ch) => {
      map.set(ch, { channel: ch, amount: 0, count: 0, color: CHANNEL_COLORS[ch] });
    });
    citations
      .filter((c) => c.status === 'paid' && c.paymentChannel)
      .forEach((c) => {
        const entry = map.get(c.paymentChannel!);
        if (entry) {
          entry.amount += c.totalEtb;
          entry.count += 1;
        }
      });
    return Array.from(map.values());
  }, [citations]);

  const urgentQueue = useMemo(
    () =>
      citations
        .filter((c) => c.status === 'overdue' || c.status === 'grace')
        .sort((a, b) => {
          if (a.status === 'overdue' && b.status !== 'overdue') return -1;
          if (b.status === 'overdue' && a.status !== 'overdue') return 1;
          return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
        }),
    [citations]
  );

  const recentSettled = useMemo(
    () =>
      citations
        .filter((c) => c.status === 'paid')
        .sort((a, b) => new Date(b.paidAt ?? b.issuedAt).getTime() - new Date(a.paidAt ?? a.issuedAt).getTime())
        .slice(0, 6),
    [citations]
  );

  const ethDate = toEthiopianDate('2026-12-24T10:00:00Z', language === 'am' ? 'am' : 'en');

  return (
    <div className="view-enter space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold text-[#92400E]">
            Municipal Treasury · Officer {user.badgeNumber} · {user.subCity} Desk
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
            Revenue &amp; reconciliation workspace
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {ethDate} · 24 Dec 2026 · Telebirr &amp; CBE Birr settlement console
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => exportCitationsToExcel(citations)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8E5] bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            <FileSpreadsheet className="h-4 w-4 text-slate-500" />
            <span>Export Excel</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenTelebirr()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B5D4A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#08493A] whitespace-nowrap"
          >
            <Smartphone className="h-4 w-4" />
            <span>Open payment terminal</span>
          </button>
        </div>
      </div>

      {/* Treasury Financial KPI Strip */}
      <section className="grid grid-cols-1 divide-y divide-[#E2E8E5] overflow-hidden rounded-xl border border-[#E2E8E5] bg-white sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
        <div className="p-5 sm:border-b sm:border-r lg:border-b-0 lg:border-r-0 border-[#E2E8E5]">
          <p className="text-xs font-medium text-slate-500">Reconciled revenue</p>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#0B5D4A]">
            {formatEtb(metrics.collected)}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 tabular-nums">{metrics.settledCount} settled receipts</p>
        </div>

        <div className="p-5 sm:border-b lg:border-b-0 border-[#E2E8E5]">
          <p className="text-xs font-medium text-slate-500">Awaiting Day 10 grace</p>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-900">
            {formatEtb(metrics.graceTotal)}
          </p>
          <p className="mt-1.5 text-xs text-[#92400E] tabular-nums">{metrics.graceCount} open receivables</p>
        </div>

        <div className="p-5 sm:border-r lg:border-r-0 border-[#E2E8E5]">
          <p className="text-xs font-medium text-slate-500">Overdue + late accruals</p>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#991B1B]">
            {formatEtb(metrics.overdueTotal)}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
            {metrics.overdueCount} accounts · {formatEtb(metrics.lateFeeTotal)} fees
          </p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">Collection efficiency</p>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-900">
            {metrics.rate}%
          </p>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-[#0B5D4A]" style={{ width: `${metrics.rate}%` }} />
          </div>
        </div>
      </section>

      {/* Channel Mix Charts */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <section className="rounded-xl border border-[#E2E8E5] bg-white p-6 xl:col-span-7">
          <h2 className="text-base font-semibold text-slate-900">Settlement volume by digital channel</h2>
          <p className="mt-0.5 text-xs text-slate-500">Direct treasury deposits across Telebirr SuperApp, *127# USSD, and CBE Birr.</p>

          <div className="mt-4 h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={channelStats} margin={{ top: 10, right: 16, left: 4, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8E5" vertical={false} />
                <XAxis dataKey="channel" tick={{ fontSize: 12, fill: '#475569' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#E2E8E5', borderRadius: '8px', fontSize: '12px' }}
                  formatter={(v) => formatEtb(Number(v ?? 0))}
                />
                <Bar dataKey="amount" name="Settled ETB" radius={[4, 4, 0, 0]} maxBarSize={56}>
                  {channelStats.map((entry) => (
                    <Cell key={entry.channel} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="flex flex-col rounded-xl border border-[#E2E8E5] bg-white p-6 xl:col-span-5">
          <h2 className="text-base font-semibold text-slate-900">Channel share breakdown</h2>
          <p className="mt-0.5 text-xs text-slate-500">Proportion of reconciled municipal receipts.</p>

          <div className="mt-2 h-[170px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={channelStats} dataKey="amount" nameKey="channel" innerRadius={48} outerRadius={72} paddingAngle={2} stroke="none">
                  {channelStats.map((e) => (
                    <Cell key={e.channel} fill={e.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => formatEtb(Number(v ?? 0))} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-2 divide-y divide-[#E2E8E5]">
            {channelStats.map((ch) => (
              <div key={ch.channel} className="flex items-center justify-between py-2 text-xs">
                <span className="flex items-center gap-2 text-slate-700">
                  <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: ch.color }} />
                  <span className="font-medium">{ch.channel}</span>
                  <span className="text-slate-400">({ch.count})</span>
                </span>
                <span className="font-mono font-semibold tabular-nums text-slate-900">{formatEtb(ch.amount)}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Bottom Row: Urgent Collections Queue & Recent Settled Receipts */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <section className="overflow-hidden rounded-xl border border-[#E2E8E5] bg-white xl:col-span-6">
          <div className="flex items-center justify-between border-b border-[#E2E8E5] px-6 py-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Collections queue</h2>
              <p className="mt-0.5 text-xs text-slate-500">Overdue &amp; pending grace citations ready to settle.</p>
            </div>
            <button
              type="button"
              onClick={onOpenCitations}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B5D4A] hover:underline"
            >
              <span>All records</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="divide-y divide-[#E2E8E5]">
            {urgentQueue.length === 0 ? (
              <div className="px-6 py-10 text-center text-xs text-slate-500">
                <CheckCircle2 className="mx-auto mb-2 h-6 w-6 text-[#0B5D4A]" />
                No outstanding receivables in the queue.
              </div>
            ) : (
              urgentQueue.map((c) => {
                const days = getDaysRemaining(c.dueDate);
                return (
                  <div key={c.id} className="flex items-center justify-between gap-3 px-6 py-3.5 text-xs">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onViewCitation(c.id)}
                          className="font-mono font-semibold text-slate-900 hover:text-[#0B5D4A] hover:underline"
                        >
                          {c.refNo}
                        </button>
                        <StatusLabel status={c.status} label={t.statuses[c.status]} />
                      </div>
                      <p className="mt-0.5 truncate text-slate-500">
                        {c.driverName} · {days >= 0 ? `${days}d left` : `${Math.abs(days)}d overdue`}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      <span className="font-mono font-semibold tabular-nums text-slate-900">
                        {formatEtb(c.totalEtb)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onOpenTelebirr(c.id)}
                        className="inline-flex items-center gap-1 rounded-md bg-[#0B5D4A] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#08493A]"
                      >
                        <CreditCard className="h-3 w-3" />
                        Settle
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        <section className="overflow-hidden rounded-xl border border-[#E2E8E5] bg-white xl:col-span-6">
          <div className="border-b border-[#E2E8E5] px-6 py-4">
            <h2 className="text-base font-semibold text-slate-900">Recent settled receipts</h2>
            <p className="mt-0.5 text-xs text-slate-500">Verified deposits cleared into municipal treasury accounts.</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E2E8E5] bg-slate-50/70 text-[11px] font-semibold text-slate-500">
                  <th className="px-6 py-3">Payment ref</th>
                  <th className="px-3 py-3">Channel</th>
                  <th className="px-3 py-3">Payer</th>
                  <th className="px-6 py-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8E5]">
                {recentSettled.map((c) => (
                  <tr key={c.id} onClick={() => onViewCitation(c.id)} className="cursor-pointer hover:bg-slate-50">
                    <td className="px-6 py-3.5">
                      <p className="font-mono font-semibold text-slate-900">{c.paymentRef}</p>
                      <p className="mt-0.5 text-[11px] text-slate-500">{formatShortDate(c.paidAt ?? c.issuedAt)}</p>
                    </td>
                    <td className="px-3 py-3.5 text-slate-700 whitespace-nowrap">{c.paymentChannel}</td>
                    <td className="px-3 py-3.5 text-slate-900">{c.driverName}</td>
                    <td className="px-6 py-3.5 text-right font-mono font-semibold tabular-nums text-[#0B5D4A] whitespace-nowrap">
                      {formatEtb(c.totalEtb)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
