import { useState } from 'react';
import {
  CITY_CODES,
  CITY_NAMES_AR,
  COMMODITY_CATEGORY_NAMES_AR,
} from '@taseerah/shared';
import { PriceCard } from '../components/PriceCard';
import { ErrorView, LoadingView, SectionTitle } from '../components/StateViews';
import { taseerahApi } from '../lib/api';
import { useApiResource } from '../lib/hooks';

/** صفحة أسعار السلع: ذهب ووقود مع تصفية بالمدينة. */
export function PricesPage(): JSX.Element {
  const [category, setCategory] = useState<'GOLD' | 'FUEL'>('GOLD');
  const [cityFilter, setCityFilter] = useState<'ALL' | (typeof CITY_CODES)[number]>('ALL');

  const {
    state,
    refresh,
  } = useApiResource(`prices:${category}:${cityFilter}`, () =>
    taseerahApi.latestPrices(cityFilter === 'ALL' ? undefined : cityFilter, category),
  );

  if (state.data === null && state.error) {
    return <ErrorView message={state.error} onRetry={refresh} />;
  }

  return (
    <div className="space-y-5">
      <section>
        <h1 className="text-xl font-bold">أسعار الذهب والوقود</h1>
        <p className="mt-1 text-sm text-slate-400">
          أحدث أسعار السلع بالريال اليمني حسب المدينة.
        </p>
      </section>

      <div className="flex flex-wrap items-center gap-2">
        <div className="flex gap-2" role="tablist" aria-label="اختيار الفئة">
          {(['GOLD', 'FUEL'] as const).map((code) => (
            <button
              key={code}
              type="button"
              role="tab"
              aria-selected={category === code}
              onClick={() => setCategory(code)}
              className={`rounded-full px-4 py-1.5 text-sm font-semibold ${
                category === code
                  ? 'bg-gold-500 text-night-900'
                  : 'border border-white/10 bg-white/5 text-slate-300'
              }`}
            >
              {COMMODITY_CATEGORY_NAMES_AR[code]}
            </button>
          ))}
        </div>
        <label className="ms-auto flex items-center gap-2 text-xs text-slate-400">
          المدينة
          <select
            value={cityFilter}
            onChange={(event) => setCityFilter(event.target.value as typeof cityFilter)}
            className="select-input w-36"
          >
            <option value="ALL">كل المدن</option>
            {CITY_CODES.map((code) => (
              <option key={code} value={code}>
                {CITY_NAMES_AR[code]}
              </option>
            ))}
          </select>
        </label>
      </div>

      {state.isLoading ? (
        <LoadingView />
      ) : (
        <section>
          <SectionTitle
            title={`${COMMODITY_CATEGORY_NAMES_AR[category]} — ${
              cityFilter === 'ALL' ? 'كل المدن' : CITY_NAMES_AR[cityFilter]
            }`}
          />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {(state.data?.prices ?? []).length === 0 ? (
              <p className="text-sm text-slate-500">لا توجد أسعار مسجلة لهذا الاختيار بعد.</p>
            ) : (
              (state.data?.prices ?? []).map((price) => (
                <PriceCard key={`${price.commodity}-${price.city}`} price={price} />
              ))
            )}
          </div>
        </section>
      )}
    </div>
  );
}
