import React, { useMemo, useState } from 'react';
import { Plus, Search, X } from 'lucide-react';
import { Citation, DisputeCase } from '../types/portal';
import { formatShortDate } from '../utils/calculations';

interface CasesHelpDeskViewProps {
  mode: 'cases' | 'helpdesk';
  cases: DisputeCase[];
  citations: Citation[];
  onAddCase: (c: DisputeCase) => void;
  onUpdateStatus: (id: string, status: DisputeCase['status'], resolutionNote?: string) => void;
  onViewCitationByRef: (refNo: string) => void;
}

const STATUS_STYLE: Record<DisputeCase['status'], string> = {
  Open: 'bg-[#FEF3C7] text-[#92400E]',
  'Under Review': 'bg-[#DBEAFE] text-[#1E40AF]',
  Upheld: 'bg-slate-100 text-slate-700',
  Dismissed: 'bg-[#E6F2EE] text-[#0B5D4A]',
  Resolved: 'bg-[#E6F2EE] text-[#0B5D4A]',
};

export function CasesHelpDeskView({
  mode,
  cases,
  citations,
  onAddCase,
  onUpdateStatus,
  onViewCitationByRef,
}: CasesHelpDeskViewProps) {
  const isDispute = mode === 'cases';
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [showNew, setShowNew] = useState(false);

  // New form
  const [submittedBy, setSubmittedBy] = useState('');
  const [phone, setPhone] = useState('09');
  const [citationRef, setCitationRef] = useState('');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<DisputeCase['priority']>('Standard');

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    return cases
      .filter((c) => c.type === (isDispute ? 'dispute' : 'helpdesk'))
      .filter((c) => (statusFilter === 'all' ? true : c.status === statusFilter))
      .filter((c) =>
        q
          ? `${c.caseNumber} ${c.subject} ${c.submittedBy} ${c.citationRef ?? ''}`.toLowerCase().includes(q)
          : true
      )
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [cases, isDispute, query, statusFilter]);

  const selected = cases.find((c) => c.id === selectedId) ?? null;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!submittedBy.trim() || !subject.trim()) return;
    const prefix = isDispute ? 'DSP' : 'HD';
    const num = String(Math.floor(100 + Math.random() * 899));
    onAddCase({
      id: `case-${Date.now()}`,
      caseNumber: `${prefix}-2026-${num}`,
      type: isDispute ? 'dispute' : 'helpdesk',
      citationRef: citationRef.trim() || undefined,
      submittedBy: submittedBy.trim(),
      phone: phone.trim(),
      subject: subject.trim(),
      description: description.trim() || subject.trim(),
      status: 'Open',
      priority,
      assignedTo: isDispute ? 'Legal Officer Rahel B.' : 'Treasury Desk',
      createdAt: '2026-12-24T10:00:00Z',
    });
    setSubmittedBy('');
    setSubject('');
    setDescription('');
    setCitationRef('');
    setShowNew(false);
  };

  return (
    <div className="view-enter space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            {isDispute ? 'Contested citation cases' : 'Help desk & support'}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {isDispute
              ? 'Review formal traffic penalty appeals, dashcam evidence requests, and Tribunal rulings.'
              : 'Manage driver inquiries, duplicate receipt requests, and association payment support.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowNew(true)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B5D4A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#08493A] whitespace-nowrap"
        >
          <Plus className="h-4 w-4" />
          <span>{isDispute ? 'File dispute case' : 'New support ticket'}</span>
        </button>
      </div>

      <section className="flex flex-col gap-3 rounded-xl border border-[#E2E8E5] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search case #, submitter, or citation ref..."
            className="block w-full rounded-lg border border-[#E2E8E5] bg-slate-50/50 py-2 pl-9 pr-3 text-sm focus:border-[#0B5D4A] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="inline-flex flex-wrap rounded-lg border border-[#E2E8E5] bg-slate-50 p-0.5">
          {['all', 'Open', 'Under Review', isDispute ? 'Upheld' : 'Resolved'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                statusFilter === st ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {st === 'all' ? 'All' : st}
            </button>
          ))}
        </div>
      </section>

      <section className="overflow-hidden rounded-xl border border-[#E2E8E5] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E2E8E5] bg-slate-50/70 text-[11px] font-semibold text-slate-500">
                <th className="px-5 py-3">Case / Date</th>
                <th className="px-3 py-3">Subject &amp; Citation</th>
                <th className="px-3 py-3">Submitted by</th>
                <th className="px-3 py-3">Assigned</th>
                <th className="px-3 py-3">Priority</th>
                <th className="px-5 py-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8E5]">
              {items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                    No matching {isDispute ? 'dispute cases' : 'support tickets'}.
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => {
                      setSelectedId(item.id);
                      setNoteDraft(item.resolutionNote ?? '');
                    }}
                    className="cursor-pointer transition-colors hover:bg-slate-50"
                  >
                    <td className="px-5 py-3.5 align-top whitespace-nowrap">
                      <p className="font-mono font-semibold text-slate-900">{item.caseNumber}</p>
                      <p className="mt-0.5 text-[11px] text-slate-500">{formatShortDate(item.createdAt)}</p>
                    </td>
                    <td className="max-w-sm px-3 py-3.5 align-top">
                      <p className="font-medium text-slate-900">{item.subject}</p>
                      {item.citationRef && (
                        <p className="mt-0.5 font-mono text-[11px] text-[#0B5D4A]">Ref: {item.citationRef}</p>
                      )}
                    </td>
                    <td className="px-3 py-3.5 align-top whitespace-nowrap">
                      <p className="text-slate-900">{item.submittedBy}</p>
                      <p className="mt-0.5 font-mono text-[11px] text-slate-500">{item.phone}</p>
                    </td>
                    <td className="px-3 py-3.5 align-top text-slate-600 whitespace-nowrap">{item.assignedTo}</td>
                    <td className="px-3 py-3.5 align-top text-slate-700">{item.priority}</td>
                    <td className="px-5 py-3.5 text-right align-top">
                      <span className={`inline-block rounded-md px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap ${STATUS_STYLE[item.status]}`}>
                        {item.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Case Detail Drawer */}
      {selected && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40" role="dialog" aria-modal="true">
          <div className="flex h-full w-full max-w-lg flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E2E8E5] px-6 py-4">
              <div>
                <p className="font-mono text-xs font-semibold text-slate-500">{selected.caseNumber}</p>
                <h2 className="mt-0.5 text-base font-semibold text-slate-900">{selected.subject}</h2>
              </div>
              <button type="button" onClick={() => setSelectedId(null)} className="text-slate-400 hover:text-slate-900">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 space-y-5 text-sm">
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <p className="text-slate-500">Submitted by</p>
                  <p className="mt-0.5 font-semibold text-slate-900">{selected.submittedBy}</p>
                </div>
                <div>
                  <p className="text-slate-500">Phone</p>
                  <p className="mt-0.5 font-mono text-slate-900">{selected.phone}</p>
                </div>
                <div>
                  <p className="text-slate-500">Assigned officer</p>
                  <p className="mt-0.5 text-slate-900">{selected.assignedTo}</p>
                </div>
                <div>
                  <p className="text-slate-500">Current status</p>
                  <span className={`mt-1 inline-block rounded-md px-2 py-0.5 text-[11px] font-semibold ${STATUS_STYLE[selected.status]}`}>
                    {selected.status}
                  </span>
                </div>
              </div>

              {selected.citationRef && (
                <button
                  type="button"
                  onClick={() => {
                    const ref = selected.citationRef!;
                    setSelectedId(null);
                    onViewCitationByRef(ref);
                  }}
                  className="text-xs font-semibold text-[#0B5D4A] hover:underline"
                >
                  Open linked citation {selected.citationRef} →
                </button>
              )}

              <div>
                <p className="text-xs font-medium text-slate-500">Submission statement</p>
                <p className="mt-1.5 rounded-lg border border-[#E2E8E5] bg-slate-50/70 p-3.5 text-xs leading-relaxed text-slate-700">
                  {selected.description}
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">Resolution / tribunal note</label>
                <textarea
                  rows={3}
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  placeholder="Record findings, evidence review, or support resolution..."
                  className="mt-1.5 w-full rounded-lg border border-[#E2E8E5] px-3 py-2 text-xs focus:border-[#0B5D4A] focus:outline-none"
                />
              </div>

              <div>
                <p className="text-xs font-medium text-slate-500 mb-2">Update case status</p>
                <div className="flex flex-wrap gap-2">
                  {(isDispute
                    ? (['Open', 'Under Review', 'Upheld', 'Dismissed'] as DisputeCase['status'][])
                    : (['Open', 'Under Review', 'Resolved'] as DisputeCase['status'][])
                  ).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => {
                        onUpdateStatus(selected.id, st, noteDraft.trim() || undefined);
                      }}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                        selected.status === st
                          ? 'border-[#0B5D4A] bg-[#0B5D4A] text-white'
                          : 'border-[#E2E8E5] bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create Modal */}
      {showNew && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4" role="dialog" aria-modal="true">
          <form onSubmit={handleCreate} className="w-full max-w-lg overflow-hidden rounded-xl border border-[#E2E8E5] bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E2E8E5] px-6 py-4">
              <h2 className="text-base font-semibold text-slate-900">
                {isDispute ? 'File new dispute case' : 'Open help desk ticket'}
              </h2>
              <button type="button" onClick={() => setShowNew(false)} className="text-slate-400 hover:text-slate-900">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4 p-6">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700">Submitted by *</label>
                  <input value={submittedBy} onChange={(e) => setSubmittedBy(e.target.value)} className="mt-1 w-full rounded-lg border border-[#E2E8E5] px-3 py-2 text-sm" required />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">Phone</label>
                  <input value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1 w-full rounded-lg border border-[#E2E8E5] px-3 py-2 font-mono text-sm" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700">Linked citation ref</label>
                  <select value={citationRef} onChange={(e) => setCitationRef(e.target.value)} className="mt-1 w-full rounded-lg border border-[#E2E8E5] bg-white px-3 py-2 font-mono text-xs">
                    <option value="">Optional...</option>
                    {citations.map((c) => (
                      <option key={c.id} value={c.refNo}>
                        {c.refNo}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">Priority</label>
                  <select value={priority} onChange={(e) => setPriority(e.target.value as DisputeCase['priority'])} className="mt-1 w-full rounded-lg border border-[#E2E8E5] bg-white px-3 py-2 text-sm">
                    <option>Standard</option>
                    <option>High</option>
                    <option>Urgent</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">Subject *</label>
                <input value={subject} onChange={(e) => setSubject(e.target.value)} className="mt-1 w-full rounded-lg border border-[#E2E8E5] px-3 py-2 text-sm" required />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">Details</label>
                <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className="mt-1 w-full rounded-lg border border-[#E2E8E5] px-3 py-2 text-sm" />
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-[#E2E8E5] bg-slate-50 px-6 py-3">
              <button type="button" onClick={() => setShowNew(false)} className="rounded-lg border border-[#E2E8E5] bg-white px-4 py-2 text-xs font-medium text-slate-700">
                Cancel
              </button>
              <button type="submit" className="rounded-lg bg-[#0B5D4A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#08493A]">
                Create {isDispute ? 'case' : 'ticket'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
