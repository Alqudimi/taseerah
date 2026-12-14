import { formatAmount, type ChangeSummary } from '@taseerah/shared';

/** شارة تغير السعر — إشارة +/− بنص أخضر أو أحمر بدل أي رموز زخرفية. */
export function ChangeBadge({ change }: { change: ChangeSummary | null }): JSX.Element {
  if (!change || change.direction === 'flat') {
    return <span className="chip">ثابت</span>;
  }
  const isUp = change.direction === 'up';
  return (
    <span className={`chip ${isUp ? 'text-emerald-300' : 'text-red-300'}`}>
      {isUp ? '+' : '−'}
      {formatAmount(Math.abs(change.value))} ({change.percent}%)
    </span>
  );
}

/** شارة البيانات التجريبية — تظهر بوضوح كلما كان المصدر DEMO. */
export function DemoBadge({ source }: { source: string }): JSX.Element | null {
  if (source !== 'DEMO') {
    return null;
  }
  return (
    <span className="chip border-amber-400/30 bg-amber-400/10 text-amber-200">بيانات تجريبية</span>
  );
}
