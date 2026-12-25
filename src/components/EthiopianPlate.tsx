import { PlateCode } from '../types/portal';

interface EthiopianPlateProps {
  code: PlateCode;
  regionAm: string;
  regionEn: string;
  plateNumber: string;
  compact?: boolean;
}

const CODE_META: Record<PlateCode, { color: string; border: string; label: string; labelAm: string }> = {
  1: { color: '#B91C1C', border: '#991B1B', label: 'Code 1 · Taxi / Public', labelAm: 'ኮድ 1 · ታክሲ' },
  2: { color: '#1D4ED8', border: '#1E40AF', label: 'Code 2 · Private', labelAm: 'ኮድ 2 · የግል' },
  3: { color: '#0B5D4A', border: '#064E3B', label: 'Code 3 · Commercial', labelAm: 'ኮድ 3 · ንግድ' },
  4: { color: '#1E293B', border: '#0F172A', label: 'Code 4 · Government', labelAm: 'ኮድ 4 · መንግሥት' },
  5: { color: '#B45309', border: '#92400E', label: 'Code 5 · Diplomatic / NGO', labelAm: 'ኮድ 5 · ልዩ / NGO' },
  0: { color: '#475569', border: '#334155', label: 'Non-Motorized', labelAm: 'ያለ ሰሌዳ' },
};

export function getPlateCodeMeta(code: PlateCode) {
  return CODE_META[code] ?? CODE_META[0];
}

export function EthiopianPlate({ code, regionAm, regionEn, plateNumber, compact = false }: EthiopianPlateProps) {
  const meta = getPlateCodeMeta(code);

  if (code === 0 || !plateNumber) {
    return (
      <span className="text-xs font-mono text-slate-500">
        {compact ? 'No plate' : 'Non-motorized / No plate registered'}
      </span>
    );
  }

  if (compact) {
    return (
      <span className="inline-flex items-center gap-1.5 font-mono text-xs tabular-nums text-slate-900 whitespace-nowrap">
        <span
          className="inline-flex h-4 w-4 items-center justify-center rounded-full border text-[10px] font-semibold"
          style={{ borderColor: meta.color, color: meta.color }}
          title={meta.label}
        >
          {code}
        </span>
        <span className="font-medium tracking-tight">{plateNumber}</span>
        <span className="text-slate-400">·</span>
        <span className="text-slate-500">{regionEn}</span>
      </span>
    );
  }

  const regionTop = regionEn.charAt(0) || 'E';
  const regionBottom = regionEn.charAt(1) || 'T';

  return (
    <div className="flex flex-col items-center gap-2">
      <div
        className="relative flex w-full max-w-[300px] items-center justify-between rounded-md bg-white px-4 py-3 shadow-xs"
        style={{ border: `2px solid ${meta.border}` }}
        aria-label={`Ethiopian License Plate ${meta.label} ${regionEn} ${plateNumber}`}
      >
        {/* Corner mounting bolts */}
        <span className="absolute left-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-slate-300" aria-hidden="true" />
        <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-slate-300" aria-hidden="true" />
        <span className="absolute bottom-1.5 left-1.5 h-1.5 w-1.5 rounded-full bg-slate-300" aria-hidden="true" />
        <span className="absolute bottom-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-slate-300" aria-hidden="true" />

        <div className="flex items-center gap-2.5 pl-1">
          <div
            className="flex h-8 w-8 items-center justify-center rounded-full border-2 font-mono text-base font-bold tabular-nums"
            style={{ borderColor: meta.color, color: meta.color }}
          >
            {code}
          </div>
          <span className="text-sm font-semibold leading-none" style={{ color: meta.color }}>
            {regionAm}
          </span>
        </div>

        <span
          className="font-mono text-2xl font-bold tracking-[0.08em] tabular-nums"
          style={{ color: meta.color }}
        >
          {plateNumber}
        </span>

        <div
          className="flex flex-col items-center justify-center pr-1 font-mono text-[10px] font-bold leading-tight"
          style={{ color: meta.color }}
        >
          <span>{regionTop}</span>
          <span>{regionBottom}</span>
        </div>
      </div>

      <p className="text-xs text-slate-500">
        {meta.label} ({meta.labelAm}) · {regionEn}-{code}-{plateNumber}
      </p>
    </div>
  );
}
