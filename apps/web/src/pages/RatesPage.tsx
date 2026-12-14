import { useEffect, useState } from 'react';
import {
  CURRENCY_NAMES_AR,
  MARKET_CODES,
  MARKET_NAMES_AR,
  summarizeChange,
  type CurrencyCode,
  type Market,
} from '@taseerah/shared';
import { ChangeBadge } from '../components/badges';
import { HistoryChart } from '../components/HistoryChart';
import { RateCard } from '../components/RateCard';
import { ErrorView, LoadingView, SectionTitle } from '../components/StateViews';
import { taseerahApi } from '../lib/api';
import { useApiResource } from '../lib/hooks';

const HISTORY_WINDOW_DAYS = 7;

/** صفحة أسعار الصرف: تبويب السوق، بطاقات العملات، ومخطط اتجاه العملة المختارة. */
export function RatesPage(): JSX.Element {
  const [market, setMarket] = useState<Market>('SANAA');
  const {
    state: ratesState,
    refresh: refreshRates,
  } = useApiResource(`rates:${market}`, () => taseerahApi.latestRates(market));

  const rates = (ratesState.data?.rates ?? []).filter((rate) => rate.base !== 'YER');
  const [selected, setSelected] = useState<CurrencyCode>('USD');

  useEffect(() => {
    if (rates.length > 0 && !rates.some((rate) => rate.base === selected)) {
      setSelected(rates[0].base);
    }
  }, [rates, selected]);

  const { state: historyState } = useApiResource(
    `history:${market}:${selected}:YER:${HISTORY_WINDOW_DAYS}`,
    () => taseerahApi.rateHistory({ market, base: selected, quote: 'YER', days: HISTORY_WINDOW_DAYS }),
  );

  if (ratesState.data === null && ratesState.error) {
    return <ErrorView message={ratesState.error} onRetry={refreshRates} />;
  }

  const historyPoints = (historyState.data?.rates ?? []).map((rate) => ({
    recordedAt: rate.recordedAt,
    sell: rate.sell,
  }));
  const latestPoint = historyPoints[historyPoints.length - 1];
  const previousPoint = historyPoints[historyPoints.length - 2];
  const change =
    latestPoint && previousPoint ? summarizeChange(latestPoint.sell, previousPoint.sell) : null;

  return (
    <div className="space-y-5">
      <section>
        <h1 className="text-xl font-bold">أسعار الصرف</h1>
        <p className="mt-1 text-sm text-slate-400">
          أحدث أسعار العملات مقابل الريال اليمني، مع اتجاه آخر 7 أيام.
        </p>
      </section>

      <div className="flex gap-2" role="tablist" aria-label="اختيار السوق">
        {MARKET_CODES.map((code) => (
          <button
            key={code}
            type="button"
            role="tab"
            aria-selected={market === code}
            onClick={() => setMarket(code)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold ${
              market === code
                ? 'bg-gold-500 text-night-900'
                : 'border border-white/10 bg-white/5 text-slate-300'
            }`}
          >
            سوق {MARKET_NAMES_AR[code]}
          </button>
        ))}
      </div>

      {ratesState.isLoading ? (
        <LoadingView />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {rates.length === 0 ? (
              <p className="text-sm text-slate-500">لا توجد أسعار مسجلة في هذه السوق بعد.</p>
            ) : (
              rates.map((rate) => (
                <button
                  key={rate.base}
                  type="button"
                  onClick={() => setSelected(rate.base)}
                  className={`rounded-2xl text-start transition ${
                    selected === rate.base ? 'ring-2 ring-gold-400' : 'ring-0'
                  }`}
                >
                  <RateCard rate={rate} />
                </button>
              ))
            )}
          </div>

          {rates.length > 0 && (
            <section className="card">
              <SectionTitle title={`اتجاه ${CURRENCY_NAMES_AR[selected]} — آخر ${HISTORY_WINDOW_DAYS} أيام`}>
                <ChangeBadge change={change} />
              </SectionTitle>
              <HistoryChart points={historyPoints} />
            </section>
          )}
        </>
      )}
    </div>
  );
}
