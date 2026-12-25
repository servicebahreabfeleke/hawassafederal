import React, { useMemo, useState } from 'react';
import { Plus, Search, X } from 'lucide-react';
import { RoadUserCategoryId, ViolationCatalogItem } from '../types/portal';
import { ROAD_USER_CATEGORIES } from '../data/seedData';
import { formatEtb } from '../utils/calculations';

interface ViolationCatalogsViewProps {
  catalog: ViolationCatalogItem[];
  canManage?: boolean;
  onAddOrdinance: (item: ViolationCatalogItem) => void;
}

export function ViolationCatalogsView({ catalog, canManage = false, onAddOrdinance }: ViolationCatalogsViewProps) {
  const [query, setQuery] = useState('');
  const [severity, setSeverity] = useState<string>('all');
  const [showAdd, setShowAdd] = useState(false);

  // Add form state
  const [code, setCode] = useState('SEC-M-01');
  const [sectionRef, setSectionRef] = useState('Hawassa Mun. Ord. 24/2026');
  const [titleEn, setTitleEn] = useState('');
  const [titleAm, setTitleAm] = useState('');
  const [baseFineEtb, setBaseFineEtb] = useState(500);
  const [demeritPoints, setDemeritPoints] = useState(1);
  const [formSeverity, setFormSeverity] = useState<ViolationCatalogItem['severity']>('Moderate');
  const [group, setGroup] = useState<ViolationCatalogItem['categoryGroup']>('Road Conduct');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return catalog.filter((item) => {
      if (severity !== 'all' && item.severity !== severity) return false;
      if (q) {
        return `${item.code} ${item.titleEn} ${item.titleAm} ${item.sectionRef} ${item.categoryGroup}`
          .toLowerCase()
          .includes(q);
      }
      return true;
    });
  }, [catalog, query, severity]);

  const severityColor: Record<ViolationCatalogItem['severity'], string> = {
    Minor: 'bg-slate-100 text-slate-700',
    Moderate: 'bg-[#DBEAFE] text-[#1E40AF]',
    Major: 'bg-[#FEF3C7] text-[#92400E]',
    Critical: 'bg-[#FEE2E2] text-[#991B1B]',
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !titleEn.trim()) return;
    onAddOrdinance({
      code: code.trim().toUpperCase(),
      sectionRef: sectionRef.trim(),
      titleEn: titleEn.trim(),
      titleAm: titleAm.trim() || titleEn.trim(),
      categoryGroup: group,
      severity: formSeverity,
      baseFineEtb: Number(baseFineEtb),
      demeritPoints: Number(demeritPoints),
      applicableCategories: ['private', 'public_transport', 'commercial', 'bajaj_moto', 'special'] as RoadUserCategoryId[],
    });
    setTitleEn('');
    setTitleAm('');
    setShowAdd(false);
  };

  return (
    <div className="view-enter space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Violation catalogs</h1>
          <p className="mt-1 text-sm text-slate-500">
            FDRE Proclamation 1274/2022, Regulation 557/2024 Schedule B, and Hawassa municipal ordinances.
          </p>
        </div>

        {canManage && (
          <button
            type="button"
            onClick={() => setShowAdd(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B5D4A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#08493A] whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            <span>Add ordinance</span>
          </button>
        )}
      </div>

      <section className="flex flex-col gap-3 rounded-xl border border-[#E2E8E5] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search code, section, English or Amharic description..."
            className="block w-full rounded-lg border border-[#E2E8E5] bg-slate-50/50 py-2 pl-9 pr-3 text-sm focus:border-[#0B5D4A] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="inline-flex flex-wrap rounded-lg border border-[#E2E8E5] bg-slate-50 p-0.5">
          {['all', 'Minor', 'Moderate', 'Major', 'Critical'].map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setSeverity(lvl)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                severity === lvl ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {lvl === 'all' ? 'All tiers' : lvl}
            </button>
          ))}
        </div>
      </section>

      <section className="overflow-hidden rounded-xl border border-[#E2E8E5] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E2E8E5] bg-slate-50/70 text-[11px] font-semibold text-slate-500">
                <th className="px-5 py-3">Code / Section</th>
                <th className="px-3 py-3">Description (EN / AM)</th>
                <th className="px-3 py-3">Group</th>
                <th className="px-3 py-3">Severity</th>
                <th className="px-3 py-3 text-right">Base fine</th>
                <th className="px-3 py-3 text-center">Points</th>
                <th className="px-5 py-3">Applicable to</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8E5]">
              {filtered.map((item) => (
                <tr key={item.code} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5 align-top whitespace-nowrap">
                    <p className="font-mono font-semibold text-slate-900">{item.code}</p>
                    <p className="mt-0.5 text-[11px] text-slate-500">{item.sectionRef}</p>
                  </td>
                  <td className="max-w-sm px-3 py-3.5 align-top">
                    <p className="font-medium text-slate-900">{item.titleEn}</p>
                    <p className="mt-0.5 text-[11px] text-slate-500">{item.titleAm}</p>
                  </td>
                  <td className="px-3 py-3.5 align-top text-slate-600 whitespace-nowrap">{item.categoryGroup}</td>
                  <td className="px-3 py-3.5 align-top">
                    <span className={`inline-block rounded-md px-2 py-0.5 text-[11px] font-semibold ${severityColor[item.severity]}`}>
                      {item.severity}
                    </span>
                  </td>
                  <td className="px-3 py-3.5 text-right align-top font-mono font-semibold tabular-nums text-slate-900 whitespace-nowrap">
                    {formatEtb(item.baseFineEtb)}
                  </td>
                  <td className="px-3 py-3.5 text-center align-top font-mono tabular-nums text-slate-700">
                    +{item.demeritPoints}
                  </td>
                  <td className="px-5 py-3.5 align-top text-[11px] text-slate-500">
                    {item.applicableCategories
                      .map((id) => ROAD_USER_CATEGORIES.find((c) => c.id === id)?.labelEn)
                      .filter(Boolean)
                      .join(', ')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4" role="dialog" aria-modal="true">
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-lg rounded-xl border border-[#E2E8E5] bg-white shadow-xl overflow-hidden"
          >
            <div className="flex items-center justify-between border-b border-[#E2E8E5] px-6 py-4">
              <h2 className="text-base font-semibold text-slate-900">Add local municipal ordinance</h2>
              <button type="button" onClick={() => setShowAdd(false)} className="text-slate-400 hover:text-slate-900">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4 p-6">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700">Code</label>
                  <input value={code} onChange={(e) => setCode(e.target.value)} className="mt-1 w-full rounded-lg border border-[#E2E8E5] px-3 py-2 font-mono text-sm" required />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">Section reference</label>
                  <input value={sectionRef} onChange={(e) => setSectionRef(e.target.value)} className="mt-1 w-full rounded-lg border border-[#E2E8E5] px-3 py-2 text-sm" required />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">English title</label>
                <input value={titleEn} onChange={(e) => setTitleEn(e.target.value)} placeholder="e.g. Unauthorized horn use in hospital zone" className="mt-1 w-full rounded-lg border border-[#E2E8E5] px-3 py-2 text-sm" required />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">Amharic title (optional)</label>
                <input value={titleAm} onChange={(e) => setTitleAm(e.target.value)} className="mt-1 w-full rounded-lg border border-[#E2E8E5] px-3 py-2 text-sm" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700">Base fine (ETB)</label>
                  <input type="number" min={50} value={baseFineEtb} onChange={(e) => setBaseFineEtb(Number(e.target.value))} className="mt-1 w-full rounded-lg border border-[#E2E8E5] px-3 py-2 font-mono text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">Demerit points</label>
                  <input type="number" min={0} max={6} value={demeritPoints} onChange={(e) => setDemeritPoints(Number(e.target.value))} className="mt-1 w-full rounded-lg border border-[#E2E8E5] px-3 py-2 font-mono text-sm" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700">Group</label>
                  <select value={group} onChange={(e) => setGroup(e.target.value as ViolationCatalogItem['categoryGroup'])} className="mt-1 w-full rounded-lg border border-[#E2E8E5] bg-white px-3 py-2 text-sm">
                    <option>Road Conduct</option>
                    <option>Licensing &amp; Docs</option>
                    <option>Speed &amp; Signals</option>
                    <option>Safety &amp; Loading</option>
                    <option>Mechanical</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">Severity</label>
                  <select value={formSeverity} onChange={(e) => setFormSeverity(e.target.value as ViolationCatalogItem['severity'])} className="mt-1 w-full rounded-lg border border-[#E2E8E5] bg-white px-3 py-2 text-sm">
                    <option>Minor</option>
                    <option>Moderate</option>
                    <option>Major</option>
                    <option>Critical</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-[#E2E8E5] bg-slate-50 px-6 py-3">
              <button type="button" onClick={() => setShowAdd(false)} className="rounded-lg border border-[#E2E8E5] bg-white px-4 py-2 text-xs font-medium text-slate-700">
                Cancel
              </button>
              <button type="submit" className="rounded-lg bg-[#0B5D4A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#08493A]">
                Save ordinance
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
