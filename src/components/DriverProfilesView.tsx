import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, MessageSquare, Search, X } from 'lucide-react';
import { Citation } from '../types/portal';
import { formatEtb, formatShortDate } from '../utils/calculations';
import { StatusLabel } from './StatusLabel';

interface DriverProfilesViewProps {
  citations: Citation[];
  onViewCitation: (id: string) => void;
}

interface DriverSummary {
  licenseNumber: string;
  driverName: string;
  phone: string;
  citations: Citation[];
  totalPoints: number;
  totalFined: number;
  outstanding: number;
  latestIssued: string;
}

export function DriverProfilesView({ citations, onViewCitation }: DriverProfilesViewProps) {
  const [query, setQuery] = useState('');
  const [riskFilter, setRiskFilter] = useState<'all' | 'warning' | 'unpaid'>('all');
  const [selectedLicense, setSelectedLicense] = useState<string | null>(null);
  const [smsSentTo, setSmsSentTo] = useState<string | null>(null);

  const drivers = useMemo<DriverSummary[]>(() => {
    const map = new Map<string, DriverSummary>();
    citations.forEach((c) => {
      const existing = map.get(c.licenseNumber);
      if (existing) {
        existing.citations.push(c);
        existing.totalPoints += c.demeritPoints;
        existing.totalFined += c.totalEtb;
        if (c.status !== 'paid') existing.outstanding += c.totalEtb;
        if (c.issuedAt > existing.latestIssued) existing.latestIssued = c.issuedAt;
      } else {
        map.set(c.licenseNumber, {
          licenseNumber: c.licenseNumber,
          driverName: c.driverName,
          phone: c.driverPhone,
          citations: [c],
          totalPoints: c.demeritPoints,
          totalFined: c.totalEtb,
          outstanding: c.status !== 'paid' ? c.totalEtb : 0,
          latestIssued: c.issuedAt,
        });
      }
    });
    return Array.from(map.values()).sort((a, b) => b.totalPoints - a.totalPoints);
  }, [citations]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return drivers.filter((d) => {
      if (riskFilter === 'warning' && d.totalPoints < 5) return false;
      if (riskFilter === 'unpaid' && d.outstanding === 0) return false;
      if (q) {
        return `${d.driverName} ${d.licenseNumber} ${d.phone}`.toLowerCase().includes(q);
      }
      return true;
    });
  }, [drivers, query, riskFilter]);

  const selectedDriver = drivers.find((d) => d.licenseNumber === selectedLicense) ?? null;

  const getStanding = (pts: number) => {
    if (pts >= 12) return { label: 'Suspension review', cls: 'text-[#991B1B] bg-[#FEE2E2]' };
    if (pts >= 6) return { label: 'Warning watch', cls: 'text-[#92400E] bg-[#FEF3C7]' };
    return { label: 'Good standing', cls: 'text-[#0B5D4A] bg-[#E6F2EE]' };
  };

  return (
    <div className="view-enter space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Driver profiles &amp; demerit points</h1>
        <p className="mt-1 text-sm text-slate-500">
          Cumulative 12-month point tracking under FDRE Regulation 557/2024 (12 pts triggers suspension review).
        </p>
      </div>

      <section className="flex flex-col gap-3 rounded-xl border border-[#E2E8E5] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search driver name, license, or phone..."
            className="block w-full rounded-lg border border-[#E2E8E5] bg-slate-50/50 py-2 pl-9 pr-3 text-sm focus:border-[#0B5D4A] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="inline-flex rounded-lg border border-[#E2E8E5] bg-slate-50 p-0.5">
          {[
            { id: 'all', label: 'All drivers' },
            { id: 'warning', label: 'Elevated points (5+)' },
            { id: 'unpaid', label: 'Unpaid balance' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setRiskFilter(tab.id as 'all' | 'warning' | 'unpaid')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                riskFilter === tab.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </section>

      <section className="overflow-hidden rounded-xl border border-[#E2E8E5] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E2E8E5] bg-slate-50/70 text-[11px] font-semibold text-slate-500">
                <th className="px-5 py-3">Driver / License</th>
                <th className="px-3 py-3">Phone</th>
                <th className="px-3 py-3 text-center">Citations</th>
                <th className="px-3 py-3">Demerit points (of 12)</th>
                <th className="px-3 py-3 text-right">Total fined</th>
                <th className="px-3 py-3 text-right">Outstanding</th>
                <th className="px-5 py-3 text-right">Standing</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8E5]">
              {filtered.map((d) => {
                const standing = getStanding(d.totalPoints);
                return (
                  <tr
                    key={d.licenseNumber}
                    onClick={() => {
                      setSelectedLicense(d.licenseNumber);
                      setSmsSentTo(null);
                    }}
                    className="cursor-pointer transition-colors hover:bg-slate-50"
                  >
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900">{d.driverName}</p>
                      <p className="mt-0.5 font-mono text-[11px] text-slate-500">#{d.licenseNumber}</p>
                    </td>
                    <td className="px-3 py-3.5 font-mono tabular-nums text-slate-700">{d.phone}</td>
                    <td className="px-3 py-3.5 text-center font-mono tabular-nums text-slate-800">{d.citations.length}</td>
                    <td className="px-3 py-3.5 min-w-[180px]">
                      <div className="flex items-center gap-2.5">
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={`h-full rounded-full ${
                              d.totalPoints >= 12
                                ? 'bg-[#B91C1C]'
                                : d.totalPoints >= 6
                                ? 'bg-[#D97706]'
                                : 'bg-[#0B5D4A]'
                            }`}
                            style={{ width: `${Math.min(100, (d.totalPoints / 12) * 100)}%` }}
                          />
                        </div>
                        <span className="font-mono font-semibold tabular-nums text-slate-900">
                          {d.totalPoints}/12
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-3.5 text-right font-mono tabular-nums text-slate-800">
                      {formatEtb(d.totalFined)}
                    </td>
                    <td
                      className={`px-3 py-3.5 text-right font-mono font-semibold tabular-nums ${
                        d.outstanding > 0 ? 'text-[#991B1B]' : 'text-slate-400'
                      }`}
                    >
                      {d.outstanding > 0 ? formatEtb(d.outstanding) : '0 ETB'}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <span className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium whitespace-nowrap ${standing.cls}`}>
                        {d.totalPoints >= 6 ? <AlertTriangle className="h-3 w-3" /> : <CheckCircle2 className="h-3 w-3" />}
                        {standing.label}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Driver History Side Drawer */}
      {selectedDriver && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40" role="dialog" aria-modal="true">
          <div className="flex h-full w-full max-w-lg flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E2E8E5] px-6 py-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">{selectedDriver.driverName}</h2>
                <p className="font-mono text-xs text-slate-500">
                  License #{selectedDriver.licenseNumber} · {selectedDriver.phone}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLicense(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              <div className="grid grid-cols-3 divide-x divide-[#E2E8E5] rounded-xl border border-[#E2E8E5] bg-slate-50/70">
                <div className="p-3.5 text-center">
                  <p className="text-[11px] text-slate-500">Points</p>
                  <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-slate-900">
                    {selectedDriver.totalPoints}/12
                  </p>
                </div>
                <div className="p-3.5 text-center">
                  <p className="text-[11px] text-slate-500">Citations</p>
                  <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-slate-900">
                    {selectedDriver.citations.length}
                  </p>
                </div>
                <div className="p-3.5 text-center">
                  <p className="text-[11px] text-slate-500">Unpaid</p>
                  <p className="mt-1 font-mono text-base font-semibold tabular-nums text-[#991B1B]">
                    {formatEtb(selectedDriver.outstanding)}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSmsSentTo(selectedDriver.phone)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#E2E8E5] bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
              >
                <MessageSquare className="h-4 w-4 text-[#0B5D4A]" />
                <span>Send SMS advisory to {selectedDriver.phone}</span>
              </button>

              {smsSentTo && (
                <p className="rounded-lg bg-[#E6F2EE] px-3.5 py-2.5 text-xs font-medium text-[#0B5D4A]">
                  Advisory SMS simulated for {smsSentTo} with current balance and demerit point summary.
                </p>
              )}

              <div>
                <h3 className="text-xs font-semibold text-slate-900">Linked citations</h3>
                <div className="mt-3 divide-y divide-[#E2E8E5] rounded-xl border border-[#E2E8E5]">
                  {selectedDriver.citations.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        setSelectedLicense(null);
                        onViewCitation(c.id);
                      }}
                      className="flex w-full items-center justify-between px-4 py-3 text-left text-xs hover:bg-slate-50"
                    >
                      <div>
                        <p className="font-mono font-semibold text-slate-900">{c.refNo}</p>
                        <p className="mt-0.5 text-slate-500">
                          {c.violationCode} · {formatShortDate(c.issuedAt)} · +{c.demeritPoints} pts
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-mono font-semibold tabular-nums text-slate-900">
                          {formatEtb(c.totalEtb)}
                        </p>
                        <div className="mt-1">
                          <StatusLabel status={c.status} label={c.status} />
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
