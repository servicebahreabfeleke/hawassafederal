import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  FileWarning,
  MapPin,
  Plus,
  Search,
  ShieldCheck,
} from 'lucide-react';
import {
  AuthUser,
  CalendarEventItem,
  Citation,
  Language,
  RoadUserCategoryId,
  ViolationCatalogItem,
} from '../types/portal';
import { TRANSLATIONS } from '../data/i18n';
import { formatShortDate, toEthiopianDate } from '../utils/calculations';
import { EthiopianPlate } from './EthiopianPlate';
import { StatusLabel } from './StatusLabel';

interface InspectorDashboardViewProps {
  user: AuthUser;
  citations: Citation[];
  catalog: ViolationCatalogItem[];
  events: CalendarEventItem[];
  language: Language;
  onIssueCitation: (categoryId?: RoadUserCategoryId, violationCode?: string) => void;
  onViewCitation: (id: string) => void;
  onOpenCitations: () => void;
  onOpenDrivers: () => void;
  onOpenCalendar: () => void;
}

export function InspectorDashboardView({
  user,
  citations,
  catalog,
  events,
  language,
  onIssueCitation,
  onViewCitation,
  onOpenCitations,
  onOpenDrivers,
  onOpenCalendar,
}: InspectorDashboardViewProps) {
  const t = TRANSLATIONS[language];
  const [lookup, setLookup] = useState('');

  const metrics = useMemo(() => {
    const issuedToday = citations.filter((c) => c.issuedAt.slice(0, 10) === '2026-12-24').length;
    const myCitations = citations.filter(
      (c) => c.officerBadge === user.badgeNumber || c.subCity === user.subCity
    );
    const heldDocs = citations.filter((c) => c.confiscatedDocument !== 'None' && !c.documentReleased).length;

    const pointsByDriver = new Map<string, number>();
    citations.forEach((c) => {
      pointsByDriver.set(c.licenseNumber, (pointsByDriver.get(c.licenseNumber) ?? 0) + c.demeritPoints);
    });
    const flaggedDrivers = Array.from(pointsByDriver.values()).filter((p) => p >= 5).length;

    return {
      issuedToday,
      myCitationsCount: myCitations.length,
      heldDocs,
      flaggedDrivers,
    };
  }, [citations, user]);

  const lookupResults = useMemo(() => {
    const q = lookup.trim().toLowerCase();
    if (!q) return [];
    const seen = new Map<
      string,
      {
        name: string;
        licenseNumber: string;
        plateCode: Citation['plateCode'];
        regionAm: string;
        regionEn: string;
        plateNumber: string;
        points: number;
        count: number;
        unpaid: number;
      }
    >();
    citations.forEach((c) => {
      const hay = `${c.driverName} ${c.licenseNumber} ${c.plateNumber} ${c.driverPhone}`.toLowerCase();
      if (!hay.includes(q)) return;
      const cur = seen.get(c.licenseNumber);
      if (cur) {
        cur.points += c.demeritPoints;
        cur.count += 1;
        if (c.status !== 'paid') cur.unpaid += 1;
      } else {
        seen.set(c.licenseNumber, {
          name: c.driverName,
          licenseNumber: c.licenseNumber,
          plateCode: c.plateCode,
          regionAm: c.regionAm,
          regionEn: c.regionEn,
          plateNumber: c.plateNumber,
          points: c.demeritPoints,
          count: 1,
          unpaid: c.status !== 'paid' ? 1 : 0,
        });
      }
    });
    return Array.from(seen.values()).slice(0, 4);
  }, [citations, lookup]);

  const fieldRecent = useMemo(
    () =>
      [...citations]
        .sort((a, b) => {
          const aMine = a.officerBadge === user.badgeNumber || a.subCity === user.subCity ? 1 : 0;
          const bMine = b.officerBadge === user.badgeNumber || b.subCity === user.subCity ? 1 : 0;
          if (bMine !== aMine) return bMine - aMine;
          return new Date(b.issuedAt).getTime() - new Date(a.issuedAt).getTime();
        })
        .slice(0, 6),
    [citations, user]
  );

  const upcomingCheckpoints = useMemo(
    () =>
      events
        .filter((e) => e.type === 'Checkpoint' || e.type === 'Briefing')
        .sort((a, b) => a.date.localeCompare(b.date))
        .slice(0, 4),
    [events]
  );

  const quickViolations = useMemo(() => catalog.slice(0, 6), [catalog]);
  const ethDate = toEthiopianDate('2026-12-24T10:00:00Z', language === 'am' ? 'am' : 'en');

  return (
    <div className="view-enter space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold text-[#1E40AF]">
            Field Operations · Badge {user.badgeNumber} · {user.subCity}
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
            Active duty overview, {user.name}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {ethDate} · 24 Dec 2026 · Roadside enforcement &amp; driver verification
          </p>
        </div>

        <button
          type="button"
          onClick={() => onIssueCitation()}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#1E40AF] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#1E3A8A] whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>{t.actions.issueCitation}</span>
        </button>
      </div>

      {/* Inspector Operational KPIs (No financial / treasury metrics) */}
      <section className="grid grid-cols-1 divide-y divide-[#E2E8E5] overflow-hidden rounded-xl border border-[#E2E8E5] bg-white sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
        <div className="p-5 sm:border-b sm:border-r lg:border-b-0 lg:border-r-0 border-[#E2E8E5]">
          <p className="text-xs font-medium text-slate-500">Citations issued today</p>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#1E40AF]">
            {metrics.issuedToday}
          </p>
          <p className="mt-1.5 text-xs text-slate-500">Across active Hawassa posts</p>
        </div>

        <div className="p-5 sm:border-b lg:border-b-0 border-[#E2E8E5]">
          <p className="text-xs font-medium text-slate-500">My zone &amp; badge records</p>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-900">
            {metrics.myCitationsCount}
          </p>
          <p className="mt-1.5 text-xs text-slate-500">{user.subCity} &amp; personal log</p>
        </div>

        <div className="p-5 sm:border-r lg:border-r-0 border-[#E2E8E5]">
          <p className="text-xs font-medium text-slate-500">Held confiscated docs</p>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#92400E]">
            {metrics.heldDocs}
          </p>
          <p className="mt-1.5 text-xs text-slate-500">Pending treasury clearance</p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">Drivers on watch (5+ pts)</p>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#991B1B]">
            {metrics.flaggedDrivers}
          </p>
          <p className="mt-1.5 text-xs text-slate-500">12 pts triggers suspension review</p>
        </div>
      </section>

      {/* Instant Roadside Plate & License Check + Quick Violations */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <section className="rounded-xl border border-[#E2E8E5] bg-white p-6 xl:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Instant plate &amp; license check</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Verify prior offenses, active demerit points, and unpaid notices before writing a citation.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenDrivers}
              className="text-xs font-semibold text-[#1E40AF] hover:underline whitespace-nowrap"
            >
              All drivers →
            </button>
          </div>

          <div className="relative mt-4">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={lookup}
              onChange={(e) => setLookup(e.target.value)}
              placeholder="Enter plate (e.g. B44812, C88210), license #, or driver name..."
              className="block w-full rounded-lg border border-[#E2E8E5] bg-slate-50/60 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1E40AF] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="mt-4">
            {!lookup.trim() ? (
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span>Try checking:</span>
                {['C88210', 'B44812', 'A99043', '190161'].map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => setLookup(sample)}
                    className="rounded-md border border-[#E2E8E5] bg-slate-50 px-2.5 py-1 font-mono text-xs text-slate-700 hover:border-[#1E40AF]/40 hover:text-[#1E40AF]"
                  >
                    {sample}
                  </button>
                ))}
              </div>
            ) : lookupResults.length === 0 ? (
              <div className="flex items-center gap-2 rounded-lg border border-[#E2E8E5] bg-slate-50/70 px-4 py-4 text-xs text-slate-600">
                <ShieldCheck className="h-4 w-4 text-[#0B5D4A]" />
                <span>No prior infractions found matching &ldquo;{lookup}&rdquo;.</span>
              </div>
            ) : (
              <div className="divide-y divide-[#E2E8E5] rounded-lg border border-[#E2E8E5]">
                {lookupResults.map((r) => (
                  <div key={r.licenseNumber} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs">
                    <div>
                      <p className="font-semibold text-slate-900">
                        {r.name} <span className="font-mono font-normal text-slate-500">#{r.licenseNumber}</span>
                      </p>
                      <div className="mt-1">
                        <EthiopianPlate
                          code={r.plateCode}
                          regionAm={r.regionAm}
                          regionEn={r.regionEn}
                          plateNumber={r.plateNumber}
                          compact
                        />
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <p className="font-mono font-semibold tabular-nums text-slate-900">{r.points}/12 pts</p>
                        <p className="text-[11px] text-slate-500">
                          {r.count} prior · {r.unpaid} open
                        </p>
                      </div>
                      {r.points >= 6 && <AlertTriangle className="h-4 w-4 text-[#B45309]" aria-label="Elevated risk" />}
                      <button
                        type="button"
                        onClick={() => onIssueCitation()}
                        className="rounded-md bg-[#1E40AF] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#1E3A8A]"
                      >
                        Cite
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Quick Schedule B Shortcuts */}
        <section className="rounded-xl border border-[#E2E8E5] bg-white p-6 xl:col-span-5">
          <h2 className="text-base font-semibold text-slate-900">Quick violation shortcuts</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Tap a common offense to open the Schedule B calculator pre-filled.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {quickViolations.map((v) => (
              <button
                key={v.code}
                type="button"
                onClick={() => onIssueCitation(v.applicableCategories[0], v.code)}
                className="flex flex-col items-start rounded-lg border border-[#E2E8E5] bg-slate-50/50 p-3 text-left transition-colors hover:border-[#1E40AF]/40 hover:bg-[#DBEAFE]/30"
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-semibold text-[#1E40AF]">{v.code}</span>
                  <span className="font-mono text-[11px] tabular-nums text-slate-500">+{v.demeritPoints} pt</span>
                </div>
                <p className="mt-1 line-clamp-2 text-xs font-medium text-slate-800">{v.titleEn}</p>
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* Bottom Row: Field Citations & Checkpoint Schedule */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <section className="overflow-hidden rounded-xl border border-[#E2E8E5] bg-white xl:col-span-8">
          <div className="flex items-center justify-between border-b border-[#E2E8E5] px-6 py-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Recent field citations</h2>
              <p className="mt-0.5 text-xs text-slate-500">Prioritizing entries from {user.subCity} and your badge.</p>
            </div>
            <button
              type="button"
              onClick={onOpenCitations}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E40AF] hover:underline"
            >
              <span>Full log</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E2E8E5] bg-slate-50/70 text-[11px] font-semibold text-slate-500">
                  <th className="px-6 py-3">Ref / Date</th>
                  <th className="px-3 py-3">Offender / Plate</th>
                  <th className="px-3 py-3">Violation</th>
                  <th className="px-3 py-3">Custody</th>
                  <th className="px-6 py-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8E5]">
                {fieldRecent.map((c) => (
                  <tr key={c.id} onClick={() => onViewCitation(c.id)} className="cursor-pointer hover:bg-slate-50">
                    <td className="px-6 py-3.5">
                      <p className="font-mono font-semibold text-slate-900">{c.refNo}</p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {formatShortDate(c.issuedAt)} · {c.subCity}
                      </p>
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
                    <td className="px-3 py-3.5">
                      <p className="font-mono text-[11px] font-semibold text-slate-800">{c.violationCode}</p>
                      <p className="text-[11px] text-slate-500">+{c.demeritPoints} pts</p>
                    </td>
                    <td className="px-3 py-3.5 text-[11px] text-slate-600">
                      {c.confiscatedDocument === 'None' ? (
                        <span className="text-slate-400">No hold</span>
                      ) : c.documentReleased ? (
                        <span className="text-[#0B5D4A]">Released</span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-medium text-[#92400E]">
                          <FileWarning className="h-3.5 w-3.5" />
                          Held
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <StatusLabel status={c.status} label={t.statuses[c.status]} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-xl border border-[#E2E8E5] bg-white p-6 xl:col-span-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Checkpoint schedule</h2>
            <button
              type="button"
              onClick={onOpenCalendar}
              className="text-xs font-semibold text-[#1E40AF] hover:underline"
            >
              Calendar
            </button>
          </div>
          <p className="mt-0.5 text-xs text-slate-500">Assigned patrol sweeps &amp; briefings.</p>

          <ul className="mt-4 divide-y divide-[#E2E8E5]">
            {upcomingCheckpoints.map((ev) => (
              <li key={ev.id} className="py-3.5">
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span className="inline-flex items-center gap-1 font-medium text-[#1E40AF]">
                    <CalendarDays className="h-3.5 w-3.5" />
                    {ev.type}
                  </span>
                  <span className="font-mono">{ev.date}</span>
                </div>
                <p className="mt-1 text-xs font-semibold text-slate-900">{ev.title}</p>
                <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-slate-500">
                  <MapPin className="h-3 w-3 shrink-0" />
                  {ev.location}
                </p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
