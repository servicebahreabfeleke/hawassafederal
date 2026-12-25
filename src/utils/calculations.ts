import { Citation, PaymentStatus, RoadUserCategory, ViolationCatalogItem } from '../types/portal';

const ETHIOPIAN_MONTHS = [
  'መስከረም',
  'ጥቅምት',
  'ኅዳር',
  'ታኅሣሥ',
  'ጥር',
  'የካቲት',
  'መጋቢት',
  'ሚያዝያ',
  'ግንቦት',
  'ሰኔ',
  'ሐምሌ',
  'ነሐሴ',
  'ጳጉሜ',
];

const ETHIOPIAN_MONTHS_EN = [
  'Meskerem',
  'Tikimt',
  'Hidar',
  'Tahsas',
  'Tir',
  'Yekatit',
  'Megabit',
  'Miazia',
  'Ginbot',
  'Sene',
  'Hamle',
  'Nehase',
  'Pagume',
];

/**
 * Converts a Gregorian Date to an approximate Ethiopian calendar date string
 * (accurate for civil dates in 2024–2027).
 */
export function toEthiopianDate(input: Date | string, lang: 'en' | 'am' = 'am'): string {
  const date = typeof input === 'string' ? new Date(input) : input;
  if (Number.isNaN(date.getTime())) return '';

  const year = date.getUTCFullYear();
  const isNextGregLeap = (year + 1) % 4 === 0 && ((year + 1) % 100 !== 0 || (year + 1) % 400 === 0);
  const newYearDay = isNextGregLeap ? 12 : 11; // Sept 11 or 12

  const gregNewYear = new Date(Date.UTC(year, 8, newYearDay));
  let ethYear: number;
  let diffDays: number;

  if (date >= gregNewYear) {
    ethYear = year - 7;
    diffDays = Math.floor((date.getTime() - gregNewYear.getTime()) / 86400000);
  } else {
    const prevIsNextLeap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
    const prevNewYearDay = prevIsNextLeap ? 12 : 11;
    const prevEthNewYear = new Date(Date.UTC(year - 1, 8, prevNewYearDay));
    ethYear = year - 8;
    diffDays = Math.floor((date.getTime() - prevEthNewYear.getTime()) / 86400000);
  }

  const monthIndex = Math.min(12, Math.max(0, Math.floor(diffDays / 30)));
  const day = Math.max(1, (diffDays % 30) + 1);

  if (lang === 'en') {
    return `${ETHIOPIAN_MONTHS_EN[monthIndex]} ${day}, ${ethYear} E.C.`;
  }
  return `${ETHIOPIAN_MONTHS[monthIndex]} ${day} ቀን ${ethYear} ዓ.ም`;
}

export function formatEtb(amount: number, showDecimals = false): string {
  return `${amount.toLocaleString('en-US', {
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  })} ETB`;
}

export function formatShortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function getDaysRemaining(dueDateIso: string, referenceNow = new Date('2026-12-24T10:00:00Z')): number {
  const due = new Date(dueDateIso);
  return Math.ceil((due.getTime() - referenceNow.getTime()) / 86400000);
}

/**
 * Schedule B Statutory Fine Calculator (FDRE Proclamation 1274/2022 & Reg 557/2024)
 */
export function calculateScheduleBFine(params: {
  violation: ViolationCatalogItem;
  category: RoadUserCategory;
  actualLoad: number;
  capacity: number;
  repeatTier: 1 | 2 | 3; // 1st, 2nd (1.5x), 3rd+ (2x)
  daysOverdue?: number;
}): {
  baseFineEtb: number;
  overloadingSurchargeEtb: number;
  repeatOffenseMultiplier: number;
  subtotalEtb: number;
  lateFeeEtb: number;
  totalEtb: number;
  demeritPoints: number;
} {
  const { violation, category, actualLoad, capacity, repeatTier, daysOverdue = 0 } = params;
  const scaledBase = Math.round((violation.baseFineEtb * category.fineMultiplier) / 10) * 10;

  let overloadingSurchargeEtb = 0;
  if (violation.overloadingAllowed && actualLoad > capacity && capacity > 0) {
    const excess = actualLoad - capacity;
    overloadingSurchargeEtb = excess * (violation.perExcessUnitEtb ?? 250);
  }

  const repeatOffenseMultiplier = repeatTier === 1 ? 1 : repeatTier === 2 ? 1.5 : 2;
  const subtotalEtb = Math.round((scaledBase + overloadingSurchargeEtb) * repeatOffenseMultiplier);

  // Statutory late penalty: 10% after 10-day grace + 2% per week capped at 50%
  let lateFeeEtb = 0;
  if (daysOverdue > 0) {
    const weeks = Math.floor(daysOverdue / 7);
    const rate = Math.min(0.5, 0.1 + weeks * 0.02);
    lateFeeEtb = Math.round(subtotalEtb * rate);
  }

  return {
    baseFineEtb: scaledBase,
    overloadingSurchargeEtb,
    repeatOffenseMultiplier,
    subtotalEtb,
    lateFeeEtb,
    totalEtb: subtotalEtb + lateFeeEtb,
    demeritPoints: repeatTier === 3 ? violation.demeritPoints + 1 : violation.demeritPoints,
  };
}

export function generateCitationRef(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yy = String(now.getFullYear()).slice(-2);
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i += 1) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `ET-HW-${dd}${mm}${yy}-${suffix}`;
}

export function generatePaymentRef(channel: 'Telebirr SuperApp' | 'Telebirr USSD' | 'CBE Birr'): string {
  const prefix = channel.startsWith('CBE') ? 'CBE' : 'TLB';
  const rand = Math.random().toString(36).slice(2, 10).toUpperCase();
  return `${prefix}${rand}`;
}

export function getEffectiveStatus(citation: Citation): PaymentStatus {
  return citation.status;
}

export function exportCitationsToCsv(citations: Citation[]): void {
  const headers = [
    'Ref No',
    'Issued Date',
    'Due Date',
    'Status',
    'Sub-City',
    'Category',
    'Plate',
    'Driver Name',
    'Phone',
    'License No',
    'Violation Code',
    'Violation',
    'Base Fine (ETB)',
    'Overloading Surcharge (ETB)',
    'Subtotal (ETB)',
    'Late Fee (ETB)',
    'Total (ETB)',
    'Demerit Points',
    'Payment Channel',
    'Payment Ref',
  ];

  const escape = (val: string | number | undefined) => {
    const str = String(val ?? '');
    return `"${str.replace(/"/g, '""')}"`;
  };

  const rows = citations.map((c) =>
    [
      c.refNo,
      formatShortDate(c.issuedAt),
      formatShortDate(c.dueDate),
      c.status.toUpperCase(),
      c.subCity,
      c.categoryId,
      c.plateNumber ? `${c.plateCode}-${c.plateNumber}-${c.regionEn}` : 'N/A',
      c.driverName,
      c.driverPhone,
      c.licenseNumber,
      c.violationCode,
      c.violationTitleEn,
      c.baseFineEtb,
      c.overloadingSurchargeEtb,
      c.subtotalEtb,
      c.lateFeeEtb,
      c.totalEtb,
      c.demeritPoints,
      c.paymentChannel ?? '',
      c.paymentRef ?? '',
    ]
      .map(escape)
      .join(',')
  );

  // Add UTF-8 BOM for proper Amharic & Excel rendering
  const csvContent = `\uFEFF${headers.map(escape).join(',')}\n${rows.join('\n')}`;
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `hawassa-traffic-citations-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportCitationsToExcel(citations: Citation[]): void {
  const escHtml = (val: string | number | undefined) =>
    String(val ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  const headerCells = [
    'Ref No',
    'Issued Date',
    'Due Date',
    'Status',
    'Sub-City',
    'Plate',
    'Driver Name',
    'Phone',
    'License No',
    'Violation Code',
    'Violation',
    'Subtotal (ETB)',
    'Late Fee (ETB)',
    'Total (ETB)',
    'Points',
    'Payment Ref',
  ]
    .map((h) => `<th style="background:#0B5D4A;color:#FFFFFF;font-weight:bold;padding:6px;border:1px solid #cbd5e1;">${escHtml(h)}</th>`)
    .join('');

  const bodyRows = citations
    .map(
      (c) => `<tr>
        <td style="border:1px solid #cbd5e1;padding:5px;">${escHtml(c.refNo)}</td>
        <td style="border:1px solid #cbd5e1;padding:5px;">${escHtml(formatShortDate(c.issuedAt))}</td>
        <td style="border:1px solid #cbd5e1;padding:5px;">${escHtml(formatShortDate(c.dueDate))}</td>
        <td style="border:1px solid #cbd5e1;padding:5px;">${escHtml(c.status.toUpperCase())}</td>
        <td style="border:1px solid #cbd5e1;padding:5px;">${escHtml(c.subCity)}</td>
        <td style="border:1px solid #cbd5e1;padding:5px;">${escHtml(c.plateNumber ? `${c.plateCode}-${c.plateNumber}-${c.regionEn}` : 'N/A')}</td>
        <td style="border:1px solid #cbd5e1;padding:5px;">${escHtml(c.driverName)}</td>
        <td style="border:1px solid #cbd5e1;padding:5px;">${escHtml(c.driverPhone)}</td>
        <td style="border:1px solid #cbd5e1;padding:5px;">${escHtml(c.licenseNumber)}</td>
        <td style="border:1px solid #cbd5e1;padding:5px;">${escHtml(c.violationCode)}</td>
        <td style="border:1px solid #cbd5e1;padding:5px;">${escHtml(c.violationTitleEn)}</td>
        <td style="border:1px solid #cbd5e1;padding:5px;text-align:right;">${escHtml(c.subtotalEtb)}</td>
        <td style="border:1px solid #cbd5e1;padding:5px;text-align:right;">${escHtml(c.lateFeeEtb)}</td>
        <td style="border:1px solid #cbd5e1;padding:5px;text-align:right;font-weight:bold;">${escHtml(c.totalEtb)}</td>
        <td style="border:1px solid #cbd5e1;padding:5px;text-align:center;">${escHtml(c.demeritPoints)}</td>
        <td style="border:1px solid #cbd5e1;padding:5px;">${escHtml(c.paymentRef ?? '')}</td>
      </tr>`
    )
    .join('');

  const html = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
      <head><meta charset="utf-8" /></head>
      <body>
        <h2>Hawassa City Administration - Traffic Penalty Citations Report</h2>
        <p>Generated: ${escHtml(new Date().toLocaleDateString('en-GB'))} · Total records: ${citations.length}</p>
        <table><thead><tr>${headerCells}</tr></thead><tbody>${bodyRows}</tbody></table>
      </body>
    </html>
  `;

  const blob = new Blob([html], { type: 'application/vnd.ms-excel;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `hawassa-traffic-citations-${new Date().toISOString().slice(0, 10)}.xls`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
