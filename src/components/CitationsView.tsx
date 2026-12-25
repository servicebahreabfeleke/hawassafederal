import React, { useMemo, useState } from 'react';
import {
  CreditCard,
  Download,
  Eye,
  FileSpreadsheet,
  Plus,
  Printer,
  RotateCcw,
  Search,
  Smartphone,
  Trash2,
} from 'lucide-react';
import {
  Citation,
  Language,
  PaymentStatus,
  RoadUserCategoryId,
  SubCity,
  UserRole,
} from '../types/portal';
import { TRANSLATIONS } from '../data/i18n';
import { ROAD_USER_CATEGORIES, SUB_CITIES } from '../data/seedData';
import {
  exportCitationsToCsv,
  exportCitationsToExcel,
  formatShortDate,
} from '../utils/calculations';
import { getRolePolicy } from '../utils/rbac';
import { EthiopianPlate } from './EthiopianPlate';
import { StatusLabel } from './StatusLabel';

interface CitationsViewProps {
  citations: Citation[];
  language: Language;
  userRole: UserRole;
  initialCategoryFilter?: RoadUserCategoryId | 'all';
  onViewCitation: (id: string) => void;
  onIssueCitation: () => void;
  onOpenTelebirr: (citationId?: string) => void;
  onDeleteCitation: (id: string) => void;
}

export function CitationsView({
  citations,
  language,
  userRole,
  initialCategoryFilter = 'all',
  onViewCitation,
  onIssueCitation,
  onOpenTelebirr,
  onDeleteCitation,
}: CitationsViewProps) {
  const t = TRANSLATIONS[language];
  const policy = getRolePolicy(userRole);
  const [keywords, setKeywords] = useState('');
  const [plateQuery, setPlateQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<PaymentStatus | 'all'>('all');
  const [subCityFilter, setSubCityFilter] = useState<SubCity | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState<RoadUserCategoryId | 'all'>(initialCategoryFilter);
  const [deleteTarget, setDeleteTarget] = useState<Citation | null>(null);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: citations.length };
    ROAD_USER_CATEGORIES.forEach((cat) => {
      counts[cat.id] = citations.filter((c) => c.categoryId === cat.id).length;
    });
    return counts;
  }, [citations]);

  const filtered = useMemo(() => {
    const kw = keywords.trim().toLowerCase();
    const pl = plateQuery.trim().toLowerCase();
    return citations
      .filter((c) => {
        if (categoryFilter !== 'all' && c.categoryId !== categoryFilter) return false;
        if (statusFilter !== 'all' && c.status !== statusFilter) return false;
        if (subCityFilter !== 'all' && c.subCity !== subCityFilter) return false;
        if (pl) {
          const fullPlate = `${c.plateCode}-${c.plateNumber}-${c.regionEn}`.toLowerCase();
          if (!fullPlate.includes(pl) && !c.plateNumber.toLowerCase().includes(pl)) return false;
        }
        if (kw) {
          const hay = `${c.refNo} ${c.driverName} ${c.licenseNumber} ${c.plateNumber} ${c.violationCode} ${c.violationTitleEn} ${c.violationTitleAm} ${c.subCity}`.toLowerCase();
          if (!hay.includes(kw)) return false;
        }
        return true;
      })
      .sort((a, b) => new Date(b.issuedAt).getTime() - new Date(a.issuedAt).getTime());
  }, [citations, keywords, plateQuery, statusFilter, subCityFilter, categoryFilter]);

  const totals = useMemo(() => {
    const total = filtered.reduce((acc, c) => acc + c.totalEtb, 0);
    const unpaid = filtered.filter((c) => c.status !== 'paid').reduce((acc, c) => acc + c.totalEtb, 0);
    return { total, unpaid };
  }, [filtered]);

  const handleReset = () => {
    setKeywords('');
    setPlateQuery('');
    setStatusFilter('all');
    setSubCityFilter('all');
    setCategoryFilter('all');
  };

  const getCategoryLabel = (id: RoadUserCategoryId) => {
    const cat = ROAD_USER_CATEGORIES.find((x) => x.id === id);
    if (!cat) return id;
    return language === 'am' ? cat.labelAm : language === 'sid' ? cat.labelSid : cat.labelEn;
  };

  return (
    <div className="view-enter space-y-5">
      {/* Page Header & Action Bar */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{t.nav.citations}</h1>
          <p className="mt-1 text-sm text-slate-500">
            Search enforcement records, Schedule B calculations, payment references, and Telebirr settlement.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {policy.canSettlePayment && (
            <button
              type="button"
              onClick={() => onOpenTelebirr()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8E5] bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap"
            >
              <Smartphone className="h-3.5 w-3.5 text-[#0B5D4A]" aria-hidden="true" />
              <span>{t.actions.telebirrSim}</span>
            </button>
          )}
          {policy.canExportReports && (
            <>
              <button
                type="button"
                onClick={() => exportCitationsToCsv(filtered)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8E5] bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                <span>CSV</span>
              </button>
              <button
                type="button"
                onClick={() => exportCitationsToExcel(filtered)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8E5] bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap"
              >
                <FileSpreadsheet className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                <span>Excel</span>
              </button>
            </>
          )}
          {policy.canIssueCitation && (
            <button
              type="button"
              onClick={onIssueCitation}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B5D4A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#08493A] whitespace-nowrap"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>{t.actions.issueCitation}</span>
            </button>
          )}
        </div>
      </div>

      {/* Filters Panel */}
      <section className="rounded-xl border border-[#E2E8E5] bg-white p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <label htmlFor="cit-search" className="block text-xs font-medium text-slate-600">
              Search keywords
            </label>
            <div className="relative mt-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
              <input
                id="cit-search"
                type="text"
                value={keywords}
                onChange={(e) => setKeywords(e.target.value)}
                placeholder="Ref no, driver, license, violation..."
                className="block w-full rounded-lg border border-[#E2E8E5] bg-slate-50/50 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0B5D4A] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="lg:col-span-2">
            <label htmlFor="cit-plate" className="block text-xs font-medium text-slate-600">
              Plate number
            </label>
            <input
              id="cit-plate"
              type="text"
              value={plateQuery}
              onChange={(e) => setPlateQuery(e.target.value)}
              placeholder="e.g. A12345"
              className="mt-1 block w-full rounded-lg border border-[#E2E8E5] bg-slate-50/50 px-3 py-2 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0B5D4A] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="lg:col-span-2">
            <label htmlFor="cit-status" className="block text-xs font-medium text-slate-600">
              Payment status
            </label>
            <select
              id="cit-status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as PaymentStatus | 'all')}
              className="mt-1 block w-full rounded-lg border border-[#E2E8E5] bg-slate-50/50 px-3 py-2 text-sm text-slate-900 focus:border-[#0B5D4A] focus:bg-white focus:outline-none"
            >
              <option value="all">All statuses</option>
              <option value="paid">{t.statuses.paid}</option>
              <option value="grace">{t.statuses.grace}</option>
              <option value="overdue">{t.statuses.overdue}</option>
              <option value="contested">{t.statuses.contested}</option>
            </select>
          </div>

          <div className="lg:col-span-2">
            <label htmlFor="cit-subcity" className="block text-xs font-medium text-slate-600">
              Sub-city corridor
            </label>
            <select
              id="cit-subcity"
              value={subCityFilter}
              onChange={(e) => setSubCityFilter(e.target.value as SubCity | 'all')}
              className="mt-1 block w-full rounded-lg border border-[#E2E8E5] bg-slate-50/50 px-3 py-2 text-sm text-slate-900 focus:border-[#0B5D4A] focus:bg-white focus:outline-none"
            >
              <option value="all">All sub-cities</option>
              {SUB_CITIES.map((sc) => (
                <option key={sc} value={sc}>
                  {sc}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end lg:col-span-2">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#E2E8E5] bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.actions.reset}</span>
            </button>
          </div>
        </div>

        {/* Single-line Horizontal Scrollable Category Tabs */}
        <div className="mt-4 flex items-center gap-1 overflow-x-auto border-t border-[#E2E8E5] pt-3 pb-1">
          <button
            type="button"
            onClick={() => setCategoryFilter('all')}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              categoryFilter === 'all'
                ? 'bg-[#E6F2EE] text-[#0B5D4A]'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <span>All categories</span>
            <span className="tabular-nums text-[11px] opacity-75">{categoryCounts.all}</span>
          </button>
          {ROAD_USER_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategoryFilter(cat.id)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                categoryFilter === cat.id
                  ? 'bg-[#E6F2EE] text-[#0B5D4A]'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <span>{language === 'am' ? cat.labelAm : language === 'sid' ? cat.labelSid : cat.labelEn}</span>
              <span className="tabular-nums text-[11px] opacity-75">{categoryCounts[cat.id]}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Citations Table */}
      <section className="overflow-hidden rounded-xl border border-[#E2E8E5] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8E5] px-5 py-3 text-xs text-slate-500">
          <span className="tabular-nums">
            Showing <strong className="font-semibold text-slate-900">{filtered.length}</strong> of {citations.length} citations
          </span>
          <span className="font-mono tabular-nums">
            Total value: <strong className="text-slate-900">{totals.total.toLocaleString()} ETB</strong>
            <span className="mx-2 text-slate-300">·</span>
            Outstanding: <strong className="text-[#991B1B]">{totals.unpaid.toLocaleString()} ETB</strong>
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E2E8E5] bg-slate-50/70 text-[11px] font-semibold text-slate-500">
                <th className="px-5 py-3">Ref no / Date</th>
                <th className="px-3 py-3">Category / Plate</th>
                <th className="px-3 py-3">Offender / License</th>
                <th className="px-3 py-3">Violation</th>
                <th className="px-3 py-3 text-right">Subtotal</th>
                <th className="px-3 py-3 text-right">Late fee</th>
                <th className="px-3 py-3 text-right">Total (ETB)</th>
                <th className="px-3 py-3 text-center">Pts</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8E5]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-6 py-14 text-center">
                    <p className="text-sm font-medium text-slate-700">No citations match your filters</p>
                    <p className="mt-1 text-xs text-slate-500">
                      Try clearing your search terms or selecting a different road user category.
                    </p>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="mt-4 rounded-lg border border-[#E2E8E5] bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Clear all filters
                    </button>
                  </td>
                </tr>
              ) : (
                filtered.map((c) => (
                  <tr key={c.id} className="transition-colors hover:bg-slate-50/80">
                    <td className="px-5 py-3.5 align-top">
                      <button
                        type="button"
                        onClick={() => onViewCitation(c.id)}
                        className="font-mono font-semibold text-slate-900 hover:text-[#0B5D4A] hover:underline whitespace-nowrap"
                      >
                        {c.refNo}
                      </button>
                      <p className="mt-0.5 text-[11px] text-slate-500 whitespace-nowrap">
                        {formatShortDate(c.issuedAt)} · {c.subCity}
                      </p>
                    </td>
                    <td className="px-3 py-3.5 align-top">
                      <p className="font-medium text-slate-800 whitespace-nowrap">{getCategoryLabel(c.categoryId)}</p>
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
                    <td className="px-3 py-3.5 align-top">
                      <p className="font-medium text-slate-900 whitespace-nowrap">{c.driverName}</p>
                      <p className="mt-0.5 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                        #{c.licenseNumber}
                      </p>
                    </td>
                    <td className="max-w-[240px] px-3 py-3.5 align-top">
                      <p className="font-mono text-[11px] font-semibold text-slate-800">{c.violationCode}</p>
                      <p className="mt-0.5 truncate text-[11px] text-slate-600" title={c.violationTitleEn}>
                        {language === 'am' ? c.violationTitleAm : c.violationTitleEn}
                      </p>
                    </td>
                    <td className="px-3 py-3.5 text-right align-top font-mono tabular-nums text-slate-600 whitespace-nowrap">
                      {c.subtotalEtb.toFixed(2)}
                    </td>
                    <td className="px-3 py-3.5 text-right align-top font-mono tabular-nums text-slate-500 whitespace-nowrap">
                      {c.lateFeeEtb.toFixed(2)}
                    </td>
                    <td className="px-3 py-3.5 text-right align-top font-mono font-semibold tabular-nums text-slate-900 whitespace-nowrap">
                      {c.totalEtb.toFixed(2)}
                    </td>
                    <td className="px-3 py-3.5 text-center align-top font-mono tabular-nums text-slate-700">
                      {c.demeritPoints > 0 ? `+${c.demeritPoints}` : '0'}
                    </td>
                    <td className="px-3 py-3.5 align-top">
                      <StatusLabel status={c.status} label={t.statuses[c.status]} />
                    </td>
                    <td className="px-5 py-3.5 text-right align-top">
                      <div className="inline-flex items-center justify-end gap-1">
                        {policy.canSettlePayment && c.status !== 'paid' && (
                          <button
                            type="button"
                            onClick={() => onOpenTelebirr(c.id)}
                            title={t.actions.payNow}
                            className="rounded-md p-1.5 text-[#0B5D4A] transition-colors hover:bg-[#E6F2EE]"
                          >
                            <CreditCard className="h-4 w-4" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onViewCitation(c.id)}
                          title={t.actions.viewDetails}
                          className="rounded-md p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onViewCitation(c.id);
                            setTimeout(() => window.print(), 250);
                          }}
                          title={t.actions.printChargeSheet}
                          className="rounded-md p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
                        >
                          <Printer className="h-4 w-4" />
                        </button>
                        {policy.canDeleteCitation && (
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(c)}
                            title={t.actions.delete}
                            className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-[#FEE2E2] hover:text-[#991B1B]"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-md rounded-xl border border-[#E2E8E5] bg-white p-6 shadow-xl">
            <h3 className="text-base font-semibold text-slate-900">Delete citation record?</h3>
            <p className="mt-2 text-sm text-slate-600">
              This will permanently remove <span className="font-mono font-semibold text-slate-900">{deleteTarget.refNo}</span> for{' '}
              <strong>{deleteTarget.driverName}</strong> from the current demo ledger.
            </p>
            <div className="mt-6 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-lg border border-[#E2E8E5] bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                {t.actions.cancel}
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteCitation(deleteTarget.id);
                  setDeleteTarget(null);
                }}
                className="rounded-lg bg-[#B91C1C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#991B1B]"
              >
                Delete record
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
