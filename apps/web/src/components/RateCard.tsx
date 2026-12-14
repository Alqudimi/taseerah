import {
  CURRENCY_NAMES_AR,
  formatAmount,
  formatRelativeTime,
  type RateRecordDto,
} from '@taseerah/shared';
import { DemoBadge } from './badges';

/** بطاقة سعر صرف: العملة، سعر البيع الكبير، الشراء، ووقت آخر تحديث. */
export function RateCard({ rate }: { rate: RateRecordDto }): JSX.Element {
  return (
    <article className="card">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-slate-200">
          {CURRENCY_NAMES_AR[rate.base]}
          <span className="ms-1.5 text-xs text-slate-500">{rate.base}</span>
        </h3>
        <DemoBadge source={rate.source} />
      </div>
      <p className="mt-2 text-3xl font-bold tabular-nums" dir="ltr">
        {formatAmount(rate.sell)}
      </p>
      <p className="mt-1 text-xs text-slate-400">
        شراء {formatAmount(rate.buy)} · بيع {formatAmount(rate.sell)} ريال
      </p>
      <p className="mt-1 text-[11px] text-slate-500">
        آخر تحديث {formatRelativeTime(rate.recordedAt)}
      </p>
    </article>
  );
}
