import { AlertTriangle, CheckCircle2, Clock, Scale } from 'lucide-react';
import { PaymentStatus } from '../types/portal';

interface StatusLabelProps {
  status: PaymentStatus;
  label: string;
  size?: 'sm' | 'md';
}

const STATUS_STYLES: Record<PaymentStatus, { text: string; bg: string; icon: typeof CheckCircle2 }> = {
  paid: {
    text: 'text-[#0B5D4A]',
    bg: 'bg-[#E6F2EE]',
    icon: CheckCircle2,
  },
  grace: {
    text: 'text-[#92400E]',
    bg: 'bg-[#FEF3C7]',
    icon: Clock,
  },
  overdue: {
    text: 'text-[#991B1B]',
    bg: 'bg-[#FEE2E2]',
    icon: AlertTriangle,
  },
  contested: {
    text: 'text-[#1E40AF]',
    bg: 'bg-[#DBEAFE]',
    icon: Scale,
  },
};

export function StatusLabel({ status, label, size = 'sm' }: StatusLabelProps) {
  const cfg = STATUS_STYLES[status];
  const Icon = cfg.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md font-medium whitespace-nowrap ${cfg.bg} ${cfg.text} ${
        size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs'
      }`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
