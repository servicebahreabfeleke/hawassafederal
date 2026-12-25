import React, { useMemo, useState } from 'react';
import { Plus, X } from 'lucide-react';
import { NewsBulletin } from '../types/portal';
import { formatShortDate, toEthiopianDate } from '../utils/calculations';

interface NewsViewProps {
  news: NewsBulletin[];
  canPublish?: boolean;
  onAddNews: (item: NewsBulletin) => void;
}

export function NewsView({ news, canPublish = false, onAddNews }: NewsViewProps) {
  const [category, setCategory] = useState<string>('all');
  const [activeArticle, setActiveArticle] = useState<NewsBulletin | null>(null);
  const [showAdd, setShowAdd] = useState(false);

  const [title, setTitle] = useState('');
  const [formCat, setFormCat] = useState<NewsBulletin['category']>('Corridor Notice');
  const [summary, setSummary] = useState('');
  const [body, setBody] = useState('');

  const filtered = useMemo(
    () =>
      news
        .filter((n) => (category === 'all' ? true : n.category === category))
        .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)) || b.date.localeCompare(a.date)),
    [news, category]
  );

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !summary.trim()) return;
    onAddNews({
      id: `news-${Date.now()}`,
      title: title.trim(),
      category: formCat,
      date: '2026-12-24',
      author: 'Hawassa Transport Dept.',
      summary: summary.trim(),
      body: body.trim() || summary.trim(),
    });
    setTitle('');
    setSummary('');
    setBody('');
    setShowAdd(false);
  };

  return (
    <div className="view-enter space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Bulletins &amp; news</h1>
          <p className="mt-1 text-sm text-slate-500">
            Official directives, payment notices, corridor safety advisories, and proclamation briefings.
          </p>
        </div>

        {canPublish && (
          <button
            type="button"
            onClick={() => setShowAdd(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B5D4A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#08493A] whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            <span>Publish bulletin</span>
          </button>
        )}
      </div>

      <div className="inline-flex flex-wrap rounded-lg border border-[#E2E8E5] bg-white p-1">
        {['all', 'Payment Update', 'Proclamation', 'Corridor Notice', 'Safety Campaign'].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              category === cat ? 'bg-[#0B5D4A] text-white' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            {cat === 'all' ? 'All updates' : cat}
          </button>
        ))}
      </div>

      <div className="divide-y divide-[#E2E8E5] overflow-hidden rounded-xl border border-[#E2E8E5] bg-white">
        {filtered.map((item) => (
          <article key={item.id} className="p-6 transition-colors hover:bg-slate-50/60">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-semibold text-[#0B5D4A]">{item.category}</span>
              <span aria-hidden="true">·</span>
              <span>{formatShortDate(item.date)} ({toEthiopianDate(item.date, 'am')})</span>
              <span aria-hidden="true">·</span>
              <span>{item.author}</span>
              {item.pinned && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-slate-800">Pinned notice</span>
                </>
              )}
            </div>
            <h2 className="mt-2 text-base font-semibold tracking-tight text-slate-900">{item.title}</h2>
            <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-slate-600">{item.summary}</p>
            <button
              type="button"
              onClick={() => setActiveArticle(item)}
              className="mt-3 text-xs font-semibold text-[#0B5D4A] hover:underline"
            >
              Read full directive →
            </button>
          </article>
        ))}
      </div>

      {activeArticle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-2xl overflow-hidden rounded-xl border border-[#E2E8E5] bg-white shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-[#E2E8E5] px-6 py-5">
              <div>
                <p className="text-xs font-medium text-[#0B5D4A]">
                  {activeArticle.category} · {formatShortDate(activeArticle.date)}
                </p>
                <h2 className="mt-1 text-lg font-semibold text-slate-900">{activeArticle.title}</h2>
                <p className="mt-0.5 text-xs text-slate-500">Issued by {activeArticle.author}</p>
              </div>
              <button type="button" onClick={() => setActiveArticle(null)} className="text-slate-400 hover:text-slate-900">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 text-sm leading-relaxed text-slate-700 space-y-4">
              <p className="font-medium text-slate-900">{activeArticle.summary}</p>
              <p>{activeArticle.body}</p>
            </div>
            <div className="flex justify-end border-t border-[#E2E8E5] bg-slate-50 px-6 py-3">
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                className="rounded-lg bg-[#0B5D4A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#08493A]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4" role="dialog" aria-modal="true">
          <form onSubmit={handlePublish} className="w-full max-w-lg overflow-hidden rounded-xl border border-[#E2E8E5] bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E2E8E5] px-6 py-4">
              <h2 className="text-base font-semibold text-slate-900">Publish municipal bulletin</h2>
              <button type="button" onClick={() => setShowAdd(false)} className="text-slate-400 hover:text-slate-900">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4 p-6">
              <div>
                <label className="block text-xs font-medium text-slate-700">Headline *</label>
                <input value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 w-full rounded-lg border border-[#E2E8E5] px-3 py-2 text-sm" required />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">Category</label>
                <select value={formCat} onChange={(e) => setFormCat(e.target.value as NewsBulletin['category'])} className="mt-1 w-full rounded-lg border border-[#E2E8E5] bg-white px-3 py-2 text-sm">
                  <option>Corridor Notice</option>
                  <option>Payment Update</option>
                  <option>Proclamation</option>
                  <option>Safety Campaign</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">Summary *</label>
                <textarea rows={2} value={summary} onChange={(e) => setSummary(e.target.value)} className="mt-1 w-full rounded-lg border border-[#E2E8E5] px-3 py-2 text-sm" required />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">Full text</label>
                <textarea rows={4} value={body} onChange={(e) => setBody(e.target.value)} className="mt-1 w-full rounded-lg border border-[#E2E8E5] px-3 py-2 text-sm" />
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-[#E2E8E5] bg-slate-50 px-6 py-3">
              <button type="button" onClick={() => setShowAdd(false)} className="rounded-lg border border-[#E2E8E5] bg-white px-4 py-2 text-xs font-medium text-slate-700">
                Cancel
              </button>
              <button type="submit" className="rounded-lg bg-[#0B5D4A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#08493A]">
                Publish notice
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
