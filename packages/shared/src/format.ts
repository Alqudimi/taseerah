/** أدوات تنسيق مشتركة بين الواجهة الخلفية والأمامية. */

const amountFormatter = new Intl.NumberFormat('en-US', { maximumFractionDigits: 4 });

/** تنسيق مبلغ مالي: 1,234.5 */
export function formatAmount(value: number): string {
  return amountFormatter.format(value);
}

/** تقريب إلى عدد منازل عشرية محدد (لأن أرقام الفاصلة العائمة غير دقيقة). */
export function roundTo(value: number, decimals = 4): number {
  const factor = 10 ** decimals;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

/** تنسيق تاريخ ISO بتوقيت اليمن بصيغة عربية مقروءة. */
export function formatArabicDate(iso: string): string {
  return new Intl.DateTimeFormat('ar', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Aden',
  }).format(new Date(iso));
}

/** تنسيق فرق الوقت بصيغة نسبية عربية: «قبل ساعتين». */
export function formatRelativeTime(iso: string, now: Date = new Date()): string {
  const diffSeconds = Math.round((now.getTime() - new Date(iso).getTime()) / 1000);
  const formatter = new Intl.RelativeTimeFormat('ar', { numeric: 'auto' });

  const thresholds: ReadonlyArray<readonly [Intl.RelativeTimeFormatUnit, number]> = [
    ['year', 31_536_000],
    ['month', 2_592_000],
    ['week', 604_800],
    ['day', 86_400],
    ['hour', 3_600],
    ['minute', 60],
  ];

  for (const [unit, seconds] of thresholds) {
    if (Math.abs(diffSeconds) >= seconds) {
      return formatter.format(-Math.trunc(diffSeconds / seconds), unit);
    }
  }
  return formatter.format(-diffSeconds, 'second');
}

export type ChangeDirection = 'up' | 'down' | 'flat';

export interface ChangeSummary {
  readonly value: number;
  readonly percent: number;
  readonly direction: ChangeDirection;
}

/** حساب التغير بين قيمتين (اليوم مقابل أمس مثلًا). */
export function summarizeChange(current: number, previous: number): ChangeSummary {
  const value = roundTo(current - previous);
  const percent = previous === 0 ? 0 : roundTo((value / previous) * 100, 2);
  const direction: ChangeDirection = value > 0 ? 'up' : value < 0 ? 'down' : 'flat';
  return { value, percent, direction };
}
