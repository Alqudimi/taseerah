import {
  CITY_NAMES_AR,
  COMMODITIES,
  formatAmount,
  formatRelativeTime,
  UNIT_NAMES_AR,
  type PriceRecordDto,
} from '@taseerah/shared';
import { DemoBadge } from './badges';

/** بطاقة سعر سلعة: الذهب أو الوقود حسب المدينة والوحدة. */
export function PriceCard({ price }: { price: PriceRecordDto }): JSX.Element {
  const info = COMMODITIES[price.commodity];
  return (
    <article className="card">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-slate-200">{info.nameAr}</h3>
        <DemoBadge source={price.source} />
      </div>
      <p className="mt-2 text-2xl font-bold tabular-nums" dir="ltr">
        {formatAmount(price.amount)}
      </p>
      <p className="mt-1 text-xs text-slate-400">
        {CITY_NAMES_AR[price.city]} · لكل {UNIT_NAMES_AR[info.unit]}
      </p>
      <p className="mt-1 text-[11px] text-slate-500">{formatRelativeTime(price.recordedAt)}</p>
    </article>
  );
}
