import React from 'react';
import { RoadUserCategoryId, ViolationCatalogItem } from '../types/portal';
import { ROAD_USER_CATEGORIES } from '../data/seedData';
import { formatEtb } from '../utils/calculations';

interface ViolationMatrixViewProps {
  catalog: ViolationCatalogItem[];
  onQuickIssue: (categoryId: RoadUserCategoryId, violationCode: string) => void;
}

export function ViolationMatrixView({ catalog, onQuickIssue }: ViolationMatrixViewProps) {
  return (
    <div className="view-enter space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Violation &amp; fee matrix</h1>
        <p className="mt-1 text-sm text-slate-500">
          Cross-reference Schedule B base fines across all road user multipliers. Click any applicable cell to launch a pre-filled citation.
        </p>
      </div>

      <section className="overflow-hidden rounded-xl border border-[#E2E8E5] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#E2E8E5] bg-slate-50/80 text-[11px] font-semibold text-slate-600">
                <th className="sticky left-0 z-10 min-w-[230px] border-r border-[#E2E8E5] bg-slate-50 px-5 py-3">
                  Violation code &amp; offense
                </th>
                <th className="px-3 py-3 text-center">Pts</th>
                {ROAD_USER_CATEGORIES.map((cat) => (
                  <th key={cat.id} className="min-w-[105px] px-3 py-3 text-right">
                    <p className="text-slate-800">{cat.labelEn}</p>
                    <p className="font-mono text-[10px] font-normal text-slate-400">{cat.fineMultiplier}×</p>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8E5]">
              {catalog.map((item) => (
                <tr key={item.code} className="hover:bg-slate-50/40">
                  <td className="sticky left-0 z-10 border-r border-[#E2E8E5] bg-white px-5 py-3">
                    <p className="font-mono text-[11px] font-semibold text-slate-900">{item.code}</p>
                    <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-600" title={item.titleEn}>
                      {item.titleEn}
                    </p>
                  </td>
                  <td className="px-3 py-3 text-center font-mono tabular-nums text-slate-600">
                    +{item.demeritPoints}
                  </td>
                  {ROAD_USER_CATEGORIES.map((cat) => {
                    const applicable = item.applicableCategories.includes(cat.id);
                    const amount = Math.round((item.baseFineEtb * cat.fineMultiplier) / 10) * 10;
                    return (
                      <td key={cat.id} className="px-2 py-2 text-right">
                        {applicable ? (
                          <button
                            type="button"
                            onClick={() => onQuickIssue(cat.id, item.code)}
                            title={`Issue ${item.code} citation for ${cat.labelEn}`}
                            className="w-full rounded-md px-2 py-1.5 text-right font-mono text-xs font-medium tabular-nums text-slate-800 transition-colors hover:bg-[#E6F2EE] hover:text-[#0B5D4A]"
                          >
                            {formatEtb(amount)}
                          </button>
                        ) : (
                          <span className="inline-block px-2 py-1.5 text-slate-300">—</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
