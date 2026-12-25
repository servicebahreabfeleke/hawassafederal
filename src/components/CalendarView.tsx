import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, X } from 'lucide-react';
import { CalendarEventItem } from '../types/portal';
import { toEthiopianDate } from '../utils/calculations';

interface CalendarViewProps {
  events: CalendarEventItem[];
  canSchedule?: boolean;
  defaultFilterType?: string;
  onAddEvent: (ev: CalendarEventItem) => void;
}

const EVENT_COLORS: Record<CalendarEventItem['type'], string> = {
  Hearing: 'bg-[#DBEAFE] text-[#1E40AF]',
  Checkpoint: 'bg-[#E6F2EE] text-[#0B5D4A]',
  'Grace Deadline': 'bg-[#FEF3C7] text-[#92400E]',
  Briefing: 'bg-slate-100 text-slate-700',
};

export function CalendarView({ events, canSchedule = false, defaultFilterType = 'all', onAddEvent }: CalendarViewProps) {
  const [year, setYear] = useState(2026);
  const [month, setMonth] = useState(11); // December (0-indexed)
  const [filterType, setFilterType] = useState<string>(defaultFilterType);
  const [showAdd, setShowAdd] = useState(false);

  const [title, setTitle] = useState('');
  const [date, setDate] = useState('2026-12-29');
  const [type, setType] = useState<CalendarEventItem['type']>('Checkpoint');
  const [location, setLocation] = useState('Piassa Roundabout');
  const [notes, setNotes] = useState('');

  const monthLabel = new Date(Date.UTC(year, month, 1)).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
  const ethMonthHint = toEthiopianDate(new Date(Date.UTC(year, month, 15)), 'am');

  const days = useMemo(() => {
    const firstDay = new Date(Date.UTC(year, month, 1)).getUTCDay();
    const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
    const cells: { day: number | null; iso?: string }[] = [];
    for (let i = 0; i < firstDay; i += 1) cells.push({ day: null });
    for (let d = 1; d <= daysInMonth; d += 1) {
      const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      cells.push({ day: d, iso });
    }
    return cells;
  }, [year, month]);

  const visibleEvents = useMemo(
    () => events.filter((e) => (filterType === 'all' ? true : e.type === filterType)),
    [events, filterType]
  );

  const handlePrev = () => {
    if (month === 0) {
      setMonth(11);
      setYear((y) => y - 1);
    } else setMonth((m) => m - 1);
  };

  const handleNext = () => {
    if (month === 11) {
      setMonth(0);
      setYear((y) => y + 1);
    } else setMonth((m) => m + 1);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !date) return;
    onAddEvent({
      id: `ev-${Date.now()}`,
      date,
      title: title.trim(),
      type,
      location: location.trim() || 'Hawassa City',
      notes: notes.trim(),
    });
    setTitle('');
    setNotes('');
    setShowAdd(false);
  };

  return (
    <div className="view-enter space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Enforcement calendar</h1>
          <p className="mt-1 text-sm text-slate-500">
            Dual Gregorian &amp; Ethiopian schedule · Tribunal hearings, grace deadlines, and corridor sweeps.
          </p>
        </div>

        {canSchedule && (
          <button
            type="button"
            onClick={() => setShowAdd(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B5D4A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#08493A] whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            <span>Schedule event</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <section className="overflow-hidden rounded-xl border border-[#E2E8E5] bg-white xl:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8E5] px-5 py-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">{monthLabel}</h2>
              <p className="text-xs text-slate-500">{ethMonthHint}</p>
            </div>

            <div className="flex items-center gap-2">
              <div className="inline-flex rounded-lg border border-[#E2E8E5]">
                <button type="button" onClick={handlePrev} className="p-1.5 text-slate-600 hover:bg-slate-50" aria-label="Previous month">
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setYear(2026);
                    setMonth(11);
                  }}
                  className="border-x border-[#E2E8E5] px-3 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Today
                </button>
                <button type="button" onClick={handleNext} className="p-1.5 text-slate-600 hover:bg-slate-50" aria-label="Next month">
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-7 border-b border-[#E2E8E5] bg-slate-50/70 text-center text-[11px] font-semibold text-slate-500">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d} className="py-2.5">
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 divide-x divide-y divide-[#E2E8E5]">
            {days.map((cell, idx) => {
              const isToday = cell.iso === '2026-12-24';
              const dayEvents = cell.iso ? visibleEvents.filter((e) => e.date === cell.iso) : [];
              return (
                <div key={idx} className={`min-h-[86px] p-1.5 sm:p-2 ${cell.day ? 'bg-white' : 'bg-slate-50/50'}`}>
                  {cell.day && (
                    <>
                      <div className="flex items-center justify-between">
                        <span
                          className={`inline-flex h-6 w-6 items-center justify-center rounded-full font-mono text-xs tabular-nums ${
                            isToday ? 'bg-[#0B5D4A] font-semibold text-white' : 'text-slate-700'
                          }`}
                        >
                          {cell.day}
                        </span>
                      </div>
                      <div className="mt-1 space-y-1">
                        {dayEvents.map((ev) => (
                          <div
                            key={ev.id}
                            className={`truncate rounded px-1.5 py-0.5 text-[10px] font-medium ${EVENT_COLORS[ev.type]}`}
                            title={`${ev.title} (${ev.location})`}
                          >
                            {ev.title}
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-xl border border-[#E2E8E5] bg-white p-5 xl:col-span-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-slate-900">Upcoming agenda</h2>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="rounded-md border border-[#E2E8E5] bg-white px-2 py-1 text-xs text-slate-700"
            >
              <option value="all">All types</option>
              <option value="Hearing">Hearings</option>
              <option value="Checkpoint">Checkpoints</option>
              <option value="Grace Deadline">Grace deadlines</option>
              <option value="Briefing">Briefings</option>
            </select>
          </div>

          <ul className="mt-4 divide-y divide-[#E2E8E5]">
            {[...visibleEvents]
              .sort((a, b) => a.date.localeCompare(b.date))
              .map((ev) => (
                <li key={ev.id} className="py-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`rounded px-2 py-0.5 text-[10px] font-semibold ${EVENT_COLORS[ev.type]}`}>
                      {ev.type}
                    </span>
                    <span className="font-mono text-[11px] text-slate-500">{ev.date}</span>
                  </div>
                  <p className="mt-1.5 text-xs font-semibold text-slate-900">{ev.title}</p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {ev.location} · {toEthiopianDate(ev.date, 'am')}
                  </p>
                </li>
              ))}
          </ul>
        </section>
      </div>

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4" role="dialog" aria-modal="true">
          <form onSubmit={handleCreate} className="w-full max-w-md overflow-hidden rounded-xl border border-[#E2E8E5] bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E2E8E5] px-6 py-4">
              <h2 className="text-base font-semibold text-slate-900">Schedule municipal event</h2>
              <button type="button" onClick={() => setShowAdd(false)} className="text-slate-400 hover:text-slate-900">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4 p-6">
              <div>
                <label className="block text-xs font-medium text-slate-700">Title *</label>
                <input value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 w-full rounded-lg border border-[#E2E8E5] px-3 py-2 text-sm" required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700">Date</label>
                  <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="mt-1 w-full rounded-lg border border-[#E2E8E5] px-3 py-2 text-sm" required />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">Type</label>
                  <select value={type} onChange={(e) => setType(e.target.value as CalendarEventItem['type'])} className="mt-1 w-full rounded-lg border border-[#E2E8E5] bg-white px-3 py-2 text-sm">
                    <option>Checkpoint</option>
                    <option>Hearing</option>
                    <option>Grace Deadline</option>
                    <option>Briefing</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">Location</label>
                <input value={location} onChange={(e) => setLocation(e.target.value)} className="mt-1 w-full rounded-lg border border-[#E2E8E5] px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">Notes</label>
                <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} className="mt-1 w-full rounded-lg border border-[#E2E8E5] px-3 py-2 text-sm" />
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-[#E2E8E5] bg-slate-50 px-6 py-3">
              <button type="button" onClick={() => setShowAdd(false)} className="rounded-lg border border-[#E2E8E5] bg-white px-4 py-2 text-xs font-medium text-slate-700">
                Cancel
              </button>
              <button type="submit" className="rounded-lg bg-[#0B5D4A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#08493A]">
                Save event
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
