import { Link } from 'react-router-dom';
import {
  formatRelativeTime,
  MARKET_CODES,
  MARKET_NAMES_AR,
  type City,
  type CommodityCode,
} from '@taseerah/shared';
import { ConverterWidget } from '../components/ConverterWidget';
import { PriceCard } from '../components/PriceCard';
import { RateCard } from '../components/RateCard';
import { ErrorView, LoadingView, SectionTitle } from '../components/StateViews';
import { taseerahApi } from '../lib/api';
import { useApiResource } from '../lib/hooks';

/** أبرز السلع في الصفحة الرئيسية — البقية في صفحة الأسعار. */
const HIGHLIGHT_COMMODITIES: readonly CommodityCode[] = [
  'GOLD_21',
  'GAS_CYLINDER',
  'PETROL',
  'DIESEL',
];
const HIGHLIGHT_CITIES: readonly City[] = ['SANAA', 'ADEN'];

function latestTimestamp(isoTimestamps: readonly string[]): string | null {
  let latest: string | null = null;
  for (const iso of isoTimestamps) {
    if (latest === null || iso > latest) {
      latest = iso;
    }
  }
  return latest;
}

export function Dashboard(): JSX.Element {
  const {
    state: ratesState,
    refresh: refreshRates,
  } = useApiResource('rates:all', () => taseerahApi.latestRates());
  const { state: pricesState } = useApiResource('prices:all', () => taseerahApi.latestPrices());

  const rates = ratesState.data?.rates ?? [];
  const prices = pricesState.data?.prices ?? [];
  const latestAt =
    rates.length > 0 ? latestTimestamp(rates.map((rate) => rate.recordedAt)) : null;

  if (ratesState.data === null && ratesState.error) {
    return <ErrorView message={ratesState.error} onRetry={refreshRates} />;
  }

  return (
    <div className="space-y-6">
      <section>
        <h1 className="text-xl font-bold">أسعار اليوم في اليمن</h1>
        <p className="mt-1 text-sm text-slate-400">
          أسعار صرف صنعاء وعدن، الذهب والوقود — بتحديث مجتمعي موثق قبل النشر.
        </p>
        {latestAt && (
          <p className="mt-1 text-xs text-slate-500">
            آخر تحديث {formatRelativeTime(latestAt)}
            {ratesState.isStale ? ' · تُعرض نسخة محفوظة تعمل دون اتصال' : ''}
          </p>
        )}
      </section>

      {ratesState.isLoading ? (
        <LoadingView />
      ) : (
        <>
          {MARKET_CODES.map((market) => {
            const marketRates = rates.filter(
              (rate) => rate.market === market && rate.base !== 'YER',
            );
            return (
              <section key={market}>
                <SectionTitle title={`سوق ${MARKET_NAMES_AR[market]}`}>
                  <Link to="/rates" className="text-[11px] text-gold-400 hover:underline">
                    التفاصيل والاتجاه ←
                  </Link>
                </SectionTitle>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {marketRates.length === 0 ? (
                    <p className="text-sm text-slate-500">لا توجد أسعار مسجلة بعد.</p>
                  ) : (
                    marketRates.map((rate) => (
                      <RateCard key={`${market}-${rate.base}-${rate.quote}`} rate={rate} />
                    ))
                  )}
                </div>
              </section>
            );
          })}

          <section>
            <SectionTitle title="أبرز أسعار الذهب والوقود">
              <Link to="/prices" className="text-[11px] text-gold-400 hover:underline">
                كل الأسعار ←
              </Link>
            </SectionTitle>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {prices
                .filter(
                  (price) =>
                    HIGHLIGHT_COMMODITIES.includes(price.commodity) &&
                    HIGHLIGHT_CITIES.includes(price.city),
                )
                .map((price) => (
                  <PriceCard key={`${price.commodity}-${price.city}`} price={price} />
                ))}
            </div>
          </section>

          <ConverterWidget rates={rates} />

          <Link
            to="/participate"
            className="card block text-center text-sm text-gold-400 hover:text-gold-300"
          >
            لاحظت سعرًا مختلفًا في السوق؟ شارك تقريرك وسيراجعه فريقنا قبل النشر ←
          </Link>
        </>
      )}
    </div>
  );
}
