import React, { useMemo, useState } from 'react';
import { CheckCircle2, CreditCard, Lock, Phone, Search, ShieldCheck, Smartphone } from 'lucide-react';
import { Citation } from '../types/portal';
import { formatEtb, formatShortDate, generatePaymentRef } from '../utils/calculations';
import { StatusLabel } from './StatusLabel';

interface TelebirrSimulatorViewProps {
  citations: Citation[];
  initialCitationId?: string;
  onSettleCitation: (
    citationId: string,
    channel: 'Telebirr SuperApp' | 'Telebirr USSD' | 'CBE Birr',
    paymentRef: string,
    payerPhone: string
  ) => void;
  onViewCitation: (id: string) => void;
}

type PaymentChannel = 'Telebirr SuperApp' | 'Telebirr USSD' | 'CBE Birr';

export function TelebirrSimulatorView({
  citations,
  initialCitationId,
  onSettleCitation,
  onViewCitation,
}: TelebirrSimulatorViewProps) {
  const unpaid = useMemo(
    () => citations.filter((c) => c.status !== 'paid'),
    [citations]
  );

  const [lookup, setLookup] = useState('');
  const [selectedId, setSelectedId] = useState<string>(
    initialCitationId && citations.some((c) => c.id === initialCitationId)
      ? initialCitationId
      : unpaid[0]?.id ?? ''
  );
  const [channel, setChannel] = useState<PaymentChannel>('Telebirr SuperApp');
  const [phone, setPhone] = useState(() => {
    const c = citations.find((x) => x.id === selectedId);
    return c?.driverPhone ?? '0911223344';
  });
  const [pin, setPin] = useState('1234');
  const [step, setStep] = useState<'select' | 'processing' | 'receipt'>('select');
  const [receiptRef, setReceiptRef] = useState('');
  const [settledCitation, setSettledCitation] = useState<Citation | null>(null);
  const [error, setError] = useState('');

  const filteredUnpaid = useMemo(() => {
    const q = lookup.trim().toLowerCase();
    if (!q) return unpaid;
    return unpaid.filter((c) =>
      `${c.refNo} ${c.driverName} ${c.plateNumber} ${c.licenseNumber}`.toLowerCase().includes(q)
    );
  }, [unpaid, lookup]);

  const activeCitation = citations.find((c) => c.id === selectedId) ?? null;

  const handleSelectCitation = (c: Citation) => {
    setSelectedId(c.id);
    setPhone(c.driverPhone);
    setStep('select');
    setError('');
  };

  const handlePay = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCitation) {
      setError('Select an unpaid citation first.');
      return;
    }
    if (activeCitation.status === 'paid') {
      setError('This citation is already settled.');
      return;
    }
    if (!/^09\d{8}$|^07\d{8}$/.test(phone.trim())) {
      setError('Enter a valid Ethiopian mobile number (09xxxxxxxx or 07xxxxxxxx).');
      return;
    }
    if (pin.trim().length < 4) {
      setError('Enter your 4-digit demo PIN (e.g. 1234).');
      return;
    }
    setError('');
    setStep('processing');
    const ref = generatePaymentRef(channel);
    const snapshot = activeCitation;

    setTimeout(() => {
      onSettleCitation(snapshot.id, channel, ref, phone.trim());
      setReceiptRef(ref);
      setSettledCitation({
        ...snapshot,
        status: 'paid',
        paymentChannel: channel,
        paymentRef: ref,
      });
      setStep('receipt');
    }, 850);
  };

  return (
    <div className="view-enter space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Telebirr &amp; CBE Birr payment simulator
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Test end-to-end digital fine settlement. Confirmed payments immediately reconcile into the Dashboard and release confiscated documents.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left: Select Unpaid Citation */}
        <section className="flex flex-col rounded-xl border border-[#E2E8E5] bg-white xl:col-span-6">
          <div className="border-b border-[#E2E8E5] p-5">
            <h2 className="text-sm font-semibold text-slate-900">1. Choose an outstanding citation</h2>
            <div className="relative mt-3">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
              <input
                type="text"
                value={lookup}
                onChange={(e) => setLookup(e.target.value)}
                placeholder="Search by ref no, driver, plate, or license..."
                className="block w-full rounded-lg border border-[#E2E8E5] bg-slate-50/50 py-2 pl-9 pr-3 text-sm focus:border-[#0B5D4A] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="divide-y divide-[#E2E8E5] overflow-y-auto max-h-[460px]">
            {filteredUnpaid.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <CheckCircle2 className="mx-auto h-8 w-8 text-[#0B5D4A]" />
                <p className="mt-2 text-sm font-semibold text-slate-900">All matching citations are settled</p>
                <p className="mt-1 text-xs text-slate-500">Issue a new citation to test another Telebirr payment flow.</p>
              </div>
            ) : (
              filteredUnpaid.map((c) => {
                const selected = c.id === selectedId;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => handleSelectCitation(c)}
                    className={`flex w-full items-start justify-between gap-4 px-5 py-4 text-left transition-colors ${
                      selected ? 'bg-[#E6F2EE]/60' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-slate-900">{c.refNo}</span>
                        <StatusLabel status={c.status} label={c.status === 'grace' ? 'Grace period' : c.status === 'overdue' ? 'Overdue' : 'Contested'} />
                      </div>
                      <p className="mt-1 text-sm font-medium text-slate-800">{c.driverName}</p>
                      <p className="mt-0.5 truncate text-xs text-slate-500">
                        {c.violationCode} · Due {formatShortDate(c.dueDate)} · {c.subCity}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="font-mono text-sm font-semibold tabular-nums text-slate-900">
                        {formatEtb(c.totalEtb)}
                      </p>
                      {c.lateFeeEtb > 0 && (
                        <p className="mt-0.5 font-mono text-[11px] tabular-nums text-[#991B1B]">
                          incl. {formatEtb(c.lateFeeEtb)} late
                        </p>
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </section>

        {/* Right: Simulated Mobile Handset Checkout */}
        <section className="flex flex-col items-center justify-start rounded-xl border border-[#E2E8E5] bg-slate-50/70 p-6 xl:col-span-6">
          <div className="w-full max-w-[380px] overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-md">
            {/* Simulated Carrier Bar */}
            <div className="flex items-center justify-between bg-[#0D211C] px-5 py-3 text-[11px] font-medium text-white">
              <span className="inline-flex items-center gap-1.5">
                <Smartphone className="h-3.5 w-3.5 text-emerald-300" />
                {channel}
              </span>
              <span className="text-emerald-200">Sandbox</span>
            </div>

            <div className="p-5">
              {step === 'processing' && (
                <div className="py-14 text-center">
                  <div className="mx-auto h-10 w-10 animate-spin rounded-full border-3 border-[#E6F2EE] border-t-[#0B5D4A]" />
                  <p className="mt-4 text-sm font-semibold text-slate-900">Confirming with {channel}...</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Reconciling municipal treasury reference for {activeCitation?.refNo}
                  </p>
                </div>
              )}

              {step === 'receipt' && settledCitation && (
                <div className="space-y-4">
                  <div className="text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#E6F2EE] text-[#0B5D4A]">
                      <CheckCircle2 className="h-7 w-7" />
                    </div>
                    <h3 className="mt-3 text-base font-semibold text-slate-900">Payment settled</h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Credited to Hawassa City Municipal Revenue
                    </p>
                  </div>

                  <dl className="divide-y divide-[#E2E8E5] rounded-lg border border-[#E2E8E5] bg-slate-50/70 px-4 text-xs">
                    <div className="flex justify-between py-2.5">
                      <dt className="text-slate-500">Transaction ref</dt>
                      <dd className="font-mono font-semibold text-slate-900">{receiptRef}</dd>
                    </div>
                    <div className="flex justify-between py-2.5">
                      <dt className="text-slate-500">Citation ref</dt>
                      <dd className="font-mono font-medium text-slate-800">{settledCitation.refNo}</dd>
                    </div>
                    <div className="flex justify-between py-2.5">
                      <dt className="text-slate-500">Channel</dt>
                      <dd className="font-medium text-slate-800">{channel}</dd>
                    </div>
                    <div className="flex justify-between py-2.5">
                      <dt className="text-slate-500">Payer mobile</dt>
                      <dd className="font-mono tabular-nums text-slate-800">{phone}</dd>
                    </div>
                    <div className="flex justify-between py-3 text-sm font-semibold">
                      <dt className="text-slate-900">Amount paid</dt>
                      <dd className="font-mono tabular-nums text-[#0B5D4A]">
                        {formatEtb(settledCitation.totalEtb, true)}
                      </dd>
                    </div>
                  </dl>

                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={() => onViewCitation(settledCitation.id)}
                      className="w-full rounded-lg bg-[#0B5D4A] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#08493A]"
                    >
                      Open updated charge sheet
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setStep('select');
                        setSelectedId(unpaid[0]?.id ?? '');
                      }}
                      className="w-full rounded-lg border border-[#E2E8E5] bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Simulate another payment
                    </button>
                  </div>
                </div>
              )}

              {step === 'select' && (
                <form onSubmit={handlePay} className="space-y-4">
                  {/* Channel Switcher */}
                  <div>
                    <p className="text-xs font-medium text-slate-600">Payment channel</p>
                    <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                      {(['Telebirr SuperApp', 'Telebirr USSD', 'CBE Birr'] as PaymentChannel[]).map((ch) => (
                        <button
                          key={ch}
                          type="button"
                          onClick={() => setChannel(ch)}
                          className={`rounded-lg border px-2 py-2 text-[11px] font-medium transition-colors leading-tight ${
                            channel === ch
                              ? 'border-[#0B5D4A] bg-[#E6F2EE] text-[#0B5D4A]'
                              : 'border-[#E2E8E5] bg-white text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          {ch === 'Telebirr USSD' ? '*127# USSD' : ch.replace(' SuperApp', '')}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Merchant Summary */}
                  <div className="rounded-lg border border-[#E2E8E5] bg-slate-50/70 p-3.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Biller</span>
                      <span className="font-semibold text-slate-900">Hawassa Revenue Bureau</span>
                    </div>
                    <div className="mt-1.5 flex items-center justify-between">
                      <span className="text-slate-500">Citation</span>
                      <span className="font-mono font-medium text-slate-800">
                        {activeCitation ? activeCitation.refNo : 'None selected'}
                      </span>
                    </div>
                    <div className="mt-2.5 flex items-baseline justify-between border-t border-[#E2E8E5] pt-2.5">
                      <span className="font-medium text-slate-700">Payable amount</span>
                      <span className="font-mono text-lg font-semibold tabular-nums text-[#0B5D4A]">
                        {activeCitation ? formatEtb(activeCitation.totalEtb, true) : '0.00 ETB'}
                      </span>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="tb-phone" className="flex items-center gap-1.5 text-xs font-medium text-slate-700">
                      <Phone className="h-3.5 w-3.5 text-slate-400" />
                      Mobile account number
                    </label>
                    <input
                      id="tb-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="0911223344"
                      className="mt-1 block w-full rounded-lg border border-[#E2E8E5] px-3 py-2 font-mono text-sm focus:border-[#0B5D4A] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="tb-pin" className="flex items-center gap-1.5 text-xs font-medium text-slate-700">
                      <Lock className="h-3.5 w-3.5 text-slate-400" />
                      Demo wallet PIN
                    </label>
                    <input
                      id="tb-pin"
                      type="password"
                      maxLength={6}
                      value={pin}
                      onChange={(e) => setPin(e.target.value)}
                      placeholder="1234"
                      className="mt-1 block w-full rounded-lg border border-[#E2E8E5] px-3 py-2 font-mono text-sm tracking-widest focus:border-[#0B5D4A] focus:outline-none"
                    />
                  </div>

                  {error && (
                    <p className="rounded-md bg-[#FEE2E2] px-3 py-2 text-xs font-medium text-[#991B1B]" role="alert">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={!activeCitation || activeCitation.status === 'paid'}
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0B5D4A] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#08493A] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <CreditCard className="h-4 w-4" aria-hidden="true" />
                    <span>
                      Confirm payment {activeCitation ? `· ${formatEtb(activeCitation.totalEtb)}` : ''}
                    </span>
                  </button>

                  <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Simulated transaction · updates live demo ledger
                  </p>
                </form>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
