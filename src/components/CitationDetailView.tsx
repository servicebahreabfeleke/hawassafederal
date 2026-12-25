import React from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  CreditCard,
  FileCheck2,
  Printer,
  Scale,
  Smartphone,
  User,
} from 'lucide-react';
import { Citation, Language, UserRole } from '../types/portal';
import { TRANSLATIONS } from '../data/i18n';
import { ROAD_USER_CATEGORIES } from '../data/seedData';
import {
  formatEtb,
  formatShortDate,
  getDaysRemaining,
  toEthiopianDate,
} from '../utils/calculations';
import { getRolePolicy } from '../utils/rbac';
import { EthiopianPlate } from './EthiopianPlate';
import { StatusLabel } from './StatusLabel';
import { HawassaEmblem } from './LoginView';

interface CitationDetailViewProps {
  citation: Citation;
  language: Language;
  userRole: UserRole;
  onBack: () => void;
  onPayNow: (citationId: string) => void;
  onToggleDocumentReleased: (citationId: string) => void;
  onFileDispute: (citation: Citation) => void;
}

export function CitationDetailView({
  citation,
  language,
  userRole,
  onBack,
  onPayNow,
  onToggleDocumentReleased,
  onFileDispute,
}: CitationDetailViewProps) {
  const t = TRANSLATIONS[language];
  const policy = getRolePolicy(userRole);
  const category = ROAD_USER_CATEGORIES.find((x) => x.id === citation.categoryId);
  const daysRemaining = getDaysRemaining(citation.dueDate);
  const overloaded = citation.actualLoad > citation.capacity;

  return (
    <div className="view-enter space-y-5">
      {/* Action Header */}
      <div className="no-print flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8E5] bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.actions.backToCitations}</span>
          </button>

          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-mono text-xl font-semibold tracking-tight text-slate-900">
                {citation.refNo}
              </h1>
              <StatusLabel status={citation.status} label={t.statuses[citation.status]} size="md" />
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              FDRE Proclamation 1274/2022 &amp; Regulation 557/2024 · {toEthiopianDate(citation.issuedAt, 'am')}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {policy.canSettlePayment && citation.status !== 'paid' && (
            <button
              type="button"
              onClick={() => onPayNow(citation.id)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B5D4A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#08493A] whitespace-nowrap"
            >
              <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.actions.payNow}</span>
            </button>
          )}
          {policy.canFileDispute && citation.status !== 'paid' && citation.status !== 'contested' && (
            <button
              type="button"
              onClick={() => onFileDispute(citation)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8E5] bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap"
            >
              <Scale className="h-3.5 w-3.5" aria-hidden="true" />
              <span>File dispute</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8E5] bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.actions.printChargeSheet}</span>
          </button>
        </div>
      </div>

      {/* Print-Ready Official Charge Sheet Document */}
      <article className="print-surface overflow-hidden rounded-xl border border-[#E2E8E5] bg-white">
        {/* Document Header Band */}
        <header className="flex flex-col gap-4 bg-[#0D211C] px-6 py-5 text-white sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3.5">
            <HawassaEmblem className="h-10 w-10 bg-[#0B5D4A] ring-1 ring-white/20" />
            <div>
              <p className="text-xs font-medium text-emerald-300">
                Hawassa City Administration · Transport &amp; Road Safety
              </p>
              <h2 className="text-lg font-semibold tracking-tight">
                Official Traffic Enforcement Charge Sheet (የአሽከርካሪና የተሽከርካሪ መረጃ)
              </h2>
            </div>
          </div>

          <div className="text-left sm:text-right">
            <p className="font-mono text-xs text-emerald-200">{category?.labelEn} ({category?.labelAm})</p>
            <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums">
              +{citation.demeritPoints} demerit point{citation.demeritPoints === 1 ? '' : 's'}
            </p>
          </div>
        </header>

        {/* Section 1 & 2: Driver Info & Vehicle Plate */}
        <div className="grid grid-cols-1 divide-y divide-[#E2E8E5] lg:grid-cols-2 lg:divide-x lg:divide-y-0">
          {/* 1. Driver & Offender */}
          <section className="p-6">
            <div className="flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <User className="h-4 w-4 text-[#0B5D4A]" aria-hidden="true" />
                <span>01. Driver &amp; offender information</span>
              </h3>
              <span className="text-xs text-slate-500">የአሽከርካሪ መረጃ</span>
            </div>

            <dl className="mt-5 grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
              <div>
                <dt className="text-xs text-slate-500">Offender / driver name</dt>
                <dd className="mt-0.5 text-sm font-semibold text-slate-900">{citation.driverName}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Phone number (SMS alerts)</dt>
                <dd className="mt-0.5 font-mono text-sm font-medium tabular-nums text-slate-900">
                  {citation.driverPhone}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Driving license number</dt>
                <dd className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[#0B5D4A]">
                  {citation.licenseNumber}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Registered vehicle owner</dt>
                <dd className="mt-0.5 text-sm font-medium text-slate-900">{citation.vehicleOwner}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Sub-city &amp; checkpoint</dt>
                <dd className="mt-0.5 text-sm text-slate-800">
                  {citation.subCity} · {citation.checkpoint}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Issuing officer</dt>
                <dd className="mt-0.5 text-sm text-slate-800">
                  {citation.officerName} <span className="font-mono text-xs text-slate-500">({citation.officerBadge})</span>
                </dd>
              </div>
            </dl>

            {/* Confiscated Document Row */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E2E8E5] bg-slate-50/70 px-4 py-3">
              <div>
                <p className="text-xs text-slate-500">Confiscated document</p>
                <p className="mt-0.5 text-sm font-semibold text-slate-900">{citation.confiscatedDocument}</p>
              </div>
              {citation.confiscatedDocument !== 'None' && policy.canReleaseDocument && (
                <button
                  type="button"
                  onClick={() => onToggleDocumentReleased(citation.id)}
                  className={`no-print inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    citation.documentReleased
                      ? 'bg-[#E6F2EE] text-[#0B5D4A]'
                      : 'border border-[#E2E8E5] bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <FileCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{citation.documentReleased ? 'Released to driver' : 'Mark released'}</span>
                </button>
              )}
              {citation.confiscatedDocument !== 'None' && !policy.canReleaseDocument && (
                <span className={`text-xs font-semibold ${citation.documentReleased ? 'text-[#0B5D4A]' : 'text-[#92400E]'}`}>
                  {citation.documentReleased ? 'Released' : 'Held pending treasury'}
                </span>
              )}
            </div>
          </section>

          {/* 2. Vehicle Profile & Authentic Plate */}
          <section className="p-6">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-slate-900">02. Vehicle profile &amp; license plate</h3>
              <span className="text-xs text-slate-500">የተሽከርካሪና ሰሌዳ መረጃ</span>
            </div>

            <div className="mt-5 rounded-lg border border-[#E2E8E5] bg-slate-50/60 px-4 py-5">
              <EthiopianPlate
                code={citation.plateCode}
                regionAm={citation.regionAm}
                regionEn={citation.regionEn}
                plateNumber={citation.plateNumber}
              />
            </div>

            <dl className="mt-5 grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
              <div>
                <dt className="text-xs text-slate-500">Make &amp; model</dt>
                <dd className="mt-0.5 text-sm font-medium text-slate-900">{citation.vehicleMakeModel}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Service type</dt>
                <dd className="mt-0.5 text-sm font-medium text-slate-900">{citation.serviceType}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Transit route</dt>
                <dd className="mt-0.5 text-sm text-slate-800">{citation.transitRoute}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Transit association</dt>
                <dd className="mt-0.5 text-sm text-slate-800">{citation.transitAssociation}</dd>
              </div>
            </dl>

            {/* Load vs Capacity Indicator */}
            <div className="mt-5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">Capacity vs actual load</span>
                <span className={`font-mono font-semibold tabular-nums ${overloaded ? 'text-[#991B1B]' : 'text-slate-800'}`}>
                  {citation.actualLoad} / {citation.capacity} {overloaded ? `(+${citation.actualLoad - citation.capacity} excess)` : 'within limit'}
                </span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full ${overloaded ? 'bg-[#B91C1C]' : 'bg-[#0B5D4A]'}`}
                  style={{
                    width: `${Math.min(100, (citation.actualLoad / Math.max(1, citation.capacity)) * 100)}%`,
                  }}
                />
              </div>
            </div>
          </section>
        </div>

        {/* Section 3: Violation & Schedule B Fine Breakdown */}
        <section className="border-t border-[#E2E8E5] p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-slate-900">03. Violation &amp; Schedule B fine calculation</h3>
            <span className="font-mono text-xs text-slate-500">
              {citation.violationCode} · Issued {formatShortDate(citation.issuedAt)}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-base font-semibold text-slate-900">{citation.violationTitleEn}</p>
              <p className="mt-1 text-sm text-slate-600">{citation.violationTitleAm}</p>

              <div className="mt-4 text-xs leading-relaxed text-slate-600">
                <span className="font-semibold text-slate-800">Officer field notes: </span>
                {citation.notes}
              </div>

              {/* Settlement / Grace Banner */}
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E2E8E5] bg-slate-50/70 px-4 py-3 text-xs">
                {citation.status === 'paid' ? (
                  <div className="flex items-center gap-2 text-[#0B5D4A]">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>
                      Settled via <strong>{citation.paymentChannel}</strong> · Ref{' '}
                      <span className="font-mono font-semibold">{citation.paymentRef}</span> ·{' '}
                      {citation.paidAt ? formatShortDate(citation.paidAt) : ''}
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-slate-700">
                    <Clock className="h-4 w-4 shrink-0 text-[#B45309]" />
                    <span>
                      Day 10 grace deadline: <strong>{formatShortDate(citation.dueDate)}</strong>
                      <span className="mx-1.5 text-slate-300">·</span>
                      {daysRemaining >= 0 ? `${daysRemaining} day(s) remaining` : `${Math.abs(daysRemaining)} day(s) overdue`}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="divide-y divide-[#E2E8E5] rounded-lg border border-[#E2E8E5] bg-white px-4">
                <div className="flex items-center justify-between py-2.5 text-xs">
                  <span className="text-slate-600">Base Schedule B fine</span>
                  <span className="font-mono tabular-nums text-slate-900">{formatEtb(citation.baseFineEtb, true)}</span>
                </div>
                <div className="flex items-center justify-between py-2.5 text-xs">
                  <span className="text-slate-600">Overloading surcharge</span>
                  <span className="font-mono tabular-nums text-slate-900">
                    {formatEtb(citation.overloadingSurchargeEtb, true)}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2.5 text-xs">
                  <span className="text-slate-600">Repeat offense multiplier</span>
                  <span className="font-mono tabular-nums text-slate-900">{citation.repeatOffenseMultiplier.toFixed(1)}×</span>
                </div>
                <div className="flex items-center justify-between py-2.5 text-xs font-medium">
                  <span className="text-slate-700">Subtotal</span>
                  <span className="font-mono tabular-nums text-slate-900">{formatEtb(citation.subtotalEtb, true)}</span>
                </div>
                <div className="flex items-center justify-between py-2.5 text-xs">
                  <span className="text-slate-600">Late fee accrual</span>
                  <span className={`font-mono tabular-nums ${citation.lateFeeEtb > 0 ? 'font-semibold text-[#991B1B]' : 'text-slate-900'}`}>
                    {formatEtb(citation.lateFeeEtb, true)}
                  </span>
                </div>
                <div className="flex items-center justify-between py-3 text-sm font-semibold">
                  <span className="text-slate-900">Total payable</span>
                  <span className="font-mono tabular-nums text-[#0B5D4A]">{formatEtb(citation.totalEtb, true)}</span>
                </div>
              </div>

              {policy.canSettlePayment && citation.status !== 'paid' && (
                <button
                  type="button"
                  onClick={() => onPayNow(citation.id)}
                  className="no-print mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-[#0B5D4A] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#08493A]"
                >
                  <CreditCard className="h-4 w-4" aria-hidden="true" />
                  <span>Settle {formatEtb(citation.totalEtb)} via Telebirr / CBE</span>
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Section 4: Enforcement Timeline */}
        <section className="border-t border-[#E2E8E5] p-6">
          <h3 className="text-sm font-semibold text-slate-900">04. Enforcement &amp; settlement timeline</h3>
          <ol className="mt-4 space-y-4">
            {citation.timeline.map((entry) => (
              <li key={entry.id} className="flex items-start gap-3">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#0B5D4A]" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-xs font-semibold text-slate-900">{entry.event}</p>
                    <span className="font-mono text-[11px] tabular-nums text-slate-400">
                      {formatShortDate(entry.timestamp)}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-600">{entry.detail}</p>
                  <p className="mt-0.5 text-[11px] text-slate-400">Recorded by {entry.actor}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* Print Footer */}
        <footer className="hidden border-t border-[#E2E8E5] px-6 py-4 text-[11px] text-slate-500 print-only">
          Official electronic record · Hawassa City Administration Transport &amp; Road Safety Department · Sidama Region, Ethiopia.
        </footer>
      </article>
    </div>
  );
}
