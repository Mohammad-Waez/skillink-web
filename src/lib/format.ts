const numberFormat = new Intl.NumberFormat('en-US');

/** Western digits, as the product requires. */
export function formatNumber(value: number): string {
  return numberFormat.format(value);
}

/** Arabic plural form for a whole number of hours: ساعة، ساعتان، ساعات. */
function hoursLabel(n: number): string {
  if (n === 1) return 'ساعة';
  if (n === 2) return 'ساعتان';
  if (n >= 3 && n <= 10) return 'ساعات';
  return 'ساعة';
}

/** "ساعة واحدة"، "ساعتان"، "3 ساعات"، "12 ساعة". */
export function formatHours(n: number): string {
  if (n === 1) return 'ساعة واحدة';
  if (n === 2) return 'ساعتان';
  return `${formatNumber(n)} ${hoursLabel(n)}`;
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('ar-u-nu-latn', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

/** Converts Arabic-Indic and Persian digits to Western digits. */
export function toWesternDigits(input: string): string {
  return input
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('ar-u-nu-latn', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/** Prices come from the API as strings. All payments are simulated, so no real currency is implied. */
export function formatMoney(amount: string | number): string {
  return `${formatNumber(Number(amount))} وحدة`;
}

/** Fractions (0..1) shown as percentages. null (empty database) shows "-". */
export function formatPercent(value: number | null): string {
  return value === null ? '-' : `${(value * 100).toFixed(1)}%`;
}

/** Decimal numbers such as averages. null shows "-". */
export function formatDecimal(value: number | null, digits = 1): string {
  return value === null ? '-' : value.toFixed(digits);
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${formatNumber(bytes)} بايت`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} ك.ب`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} م.ب`;
}

function unit(n: number, one: string, two: string, few: string, many: string): string {
  if (n === 1) return one;
  if (n === 2) return two;
  return `${formatNumber(n)} ${n >= 3 && n <= 10 ? few : many}`;
}

/** Time left, as the two largest units: "يومان و3 ساعات"، "45 دقيقة". */
export function formatRemaining(ms: number): string {
  const minutes = Math.floor(ms / 60_000);
  if (minutes < 1) return 'أقل من دقيقة';
  const d = Math.floor(minutes / 1440);
  const h = Math.floor((minutes % 1440) / 60);
  const m = minutes % 60;
  const parts: string[] = [];
  if (d > 0) parts.push(unit(d, 'يوم واحد', 'يومان', 'أيام', 'يوماً'));
  if (h > 0 && parts.length < 2) parts.push(unit(h, 'ساعة واحدة', 'ساعتان', 'ساعات', 'ساعة'));
  if (m > 0 && parts.length < 2 && d === 0) parts.push(unit(m, 'دقيقة واحدة', 'دقيقتان', 'دقائق', 'دقيقة'));
  return parts.join(' و');
}
