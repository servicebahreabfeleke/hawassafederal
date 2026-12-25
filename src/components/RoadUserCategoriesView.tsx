import React, { useMemo } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ArrowRight } from 'lucide-react';
import { Citation, RoadUserCategoryId } from '../types/portal';
import { ROAD_USER_CATEGORIES } from '../data/seedData';
import { formatEtb } from '../utils/calculations';
import { getPlateCodeMeta } from './EthiopianPlate';

interface RoadUserCategoriesViewProps {
  citations: Citation[];
  onFilterByCategory: (categoryId: RoadUserCategoryId) => void;
}

export function RoadUserCategoriesView({ citations, onFilterByCategory }: RoadUserCategoriesViewProps) {
  const stats = useMemo(() => {
    return ROAD_USER_CATEGORIES.map((cat) => {
      const items = citations.filter((c) => c.categoryId === cat.id);
      const total = items.reduce((a, c) => a + c.totalEtb, 0);
      const paid = items.filter((c) => c.status === 'paid').reduce((a, c) => a + c.totalEtb, 0);
      return {
        ...cat,
        count: items.length,
        total,
        paid,
        avg: items.length > 0 ? Math.round(total / items.length) : 0,
      };
    });
  }, [citations]);

  return (
    <div className="view-enter space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Road user categories</h1>
        <p className="mt-1 text-sm text-slate-500">
          Statutory fine multipliers, plate code classifications, and active enforcement totals across all seven classes.
        </p>
      </div>

      <section className="rounded-xl border border-[#E2E8E5] bg-white p-6">
        <h2 className="text-sm font-semibold text-slate-900">Assessed revenue by category (ETB)</h2>
        <div className="mt-4 h-[260px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stats} margin={{ top: 10, right: 12, left: 4, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8E5" vertical={false} />
              <XAxis dataKey="labelEn" tick={{ fontSize: 12, fill: '#475569' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#E2E8E5', borderRadius: '8px', fontSize: '12px' }}
                formatter={(value) => formatEtb(Number(value ?? 0))}
              />
              <Bar dataKey="total" name="Total assessed" radius={[4, 4, 0, 0]} maxBarSize={48}>
                {stats.map((s) => (
                  <Cell key={s.id} fill={s.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {stats.map((cat) => {
          const plateMeta = getPlateCodeMeta(cat.defaultPlateCode);
          return (
            <article key={cat.id} className="flex flex-col justify-between rounded-xl border border-[#E2E8E5] bg-white p-5">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-semibold text-slate-900">{cat.labelEn}</h3>
                    <p className="text-xs text-slate-500">
                      {cat.labelAm} · {plateMeta.label}
                    </p>
                  </div>
                  <span className="font-mono text-xs font-semibold tabular-nums text-[#0B5D4A]">
                    {cat.fineMultiplier.toFixed(2)}×
                  </span>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-slate-600">{cat.descriptionEn}</p>
              </div>

              <div className="mt-5 border-t border-[#E2E8E5] pt-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500 tabular-nums">
                    {cat.count} citations · Avg {formatEtb(cat.avg)}
                  </span>
                  <span className="font-mono font-semibold tabular-nums text-slate-900">{formatEtb(cat.total)}</span>
                </div>
                <button
                  type="button"
                  onClick={() => onFilterByCategory(cat.id)}
                  className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#0B5D4A] hover:underline"
                >
                  <span>View category citations</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
