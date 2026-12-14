import { useState, type FormEvent } from 'react';
import {
  CITY_CODES,
  CITY_NAMES_AR,
  COMMODITIES,
  COMMODITY_CODES,
  CURRENCY_CODES,
  CURRENCY_NAMES_AR,
  MARKET_CODES,
  MARKET_NAMES_AR,
  type City,
  type CommodityCode,
  type CurrencyCode,
  type Market,
} from '@taseerah/shared';
import { taseerahApi } from '../lib/api';

/** صفحة المشاركة — تقارير مجتمعية تُراجع قبل النشر لضمان جودة البيانات. */
export function ParticipatePage(): JSX.Element {
  const [type, setType] = useState<'RATE' | 'PRICE'>('RATE');
  const [market, setMarket] = useState<Market>('SANAA');
  const [base, setBase] = useState<CurrencyCode>('USD');
  const [buyText, setBuyText] = useState('');
  const [sellText, setSellText] = useState('');
  const [commodity, setCommodity] = useState<CommodityCode>('GOLD_21');
  const [city, setCity] = useState<City>('SANAA');
  const [amountText, setAmountText] = useState('');
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function parsePositive(text: string): number | null {
    const value = Number(text);
    return Number.isFinite(value) && value > 0 ? value : null;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setError(null);

    const submitter =
      name.trim().length >= 2 || contact.trim().length >= 3
        ? {
            ...(name.trim().length >= 2 ? { name: name.trim() } : {}),
            ...(contact.trim().length >= 3 ? { contact: contact.trim() } : {}),
          }
        : undefined;

    try {
      if (type === 'RATE') {
        const buy = parsePositive(buyText);
        const sell = parsePositive(sellText);
        if (buy === null || sell === null) {
          throw new Error('أدخل سعرَي الشراء والبيع كرقمين صحيحين أكبر من صفر.');
        }
        if (buy > sell) {
          throw new Error('سعر الشراء يجب أن يكون أقل من أو يساوي سعر البيع.');
        }
        setSubmitting(true);
        const result = await taseerahApi.submitReport({
          type: 'RATE',
          payload: { market, base, quote: 'YER', buy, sell },
          submitter,
        });
        setSubmittedId(result.id);
      } else {
        const amount = parsePositive(amountText);
        if (amount === null) {
          throw new Error('أدخل السعر كرقم صحيح أكبر من صفر.');
        }
        setSubmitting(true);
        const result = await taseerahApi.submitReport({
          type: 'PRICE',
          payload: { commodity, city, amount },
          submitter,
        });
        setSubmittedId(result.id);
      }
    } catch (submitError) {
      setError(
        submitError instanceof Error && submitError.message
          ? submitError.message
          : 'تعذر إرسال التقرير، حاول مرة أخرى.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (submittedId !== null) {
    return (
      <div className="card mt-10 text-center">
        <h1 className="text-lg font-bold text-emerald-300">شكرًا لمشاركتك</h1>
        <p className="mt-2 text-sm text-slate-300">
          استلمنا تقريرك رقم <span dir="ltr">{submittedId}</span> وهو قيد المراجعة الآن.
          بعد التحقق منه سيظهر السعر في المنصة للجميع.
        </p>
        <button
          type="button"
          onClick={() => {
            setSubmittedId(null);
            setBuyText('');
            setSellText('');
            setAmountText('');
          }}
          className="mt-4 rounded-lg bg-gold-500 px-4 py-2 text-sm font-semibold text-night-900 hover:bg-gold-400"
        >
          إرسال تقرير آخر
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <section>
        <h1 className="text-xl font-bold">شارك بسعر من السوق</h1>
        <p className="mt-1 text-sm text-slate-400">
          كل تقرير يمر بمراجعة فريقنا قبل النشر — هذه صمام الأمان ضد الأسعار المضللة،
          وكل تقارير الشركاء الموثوقين تُسجل لمساءلة كاملة.
        </p>
      </section>

      <form onSubmit={(event) => void handleSubmit(event)} className="card space-y-4">
        <div className="flex gap-2" role="tablist" aria-label="نوع التقرير">
          {(['RATE', 'PRICE'] as const).map((option) => (
            <button
              key={option}
              type="button"
              role="tab"
              aria-selected={type === option}
              onClick={() => setType(option)}
              className={`rounded-full px-4 py-1.5 text-sm font-semibold ${
                type === option
                  ? 'bg-gold-500 text-night-900'
                  : 'border border-white/10 bg-white/5 text-slate-300'
              }`}
            >
              {option === 'RATE' ? 'سعر صرف' : 'سعر سلعة'}
            </button>
          ))}
        </div>

        {type === 'RATE' ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <label>
              <span className="label-text">السوق</span>
              <select
                value={market}
                onChange={(event) => setMarket(event.target.value as Market)}
                className="select-input"
              >
                {MARKET_CODES.map((code) => (
                  <option key={code} value={code}>
                    {MARKET_NAMES_AR[code]}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span className="label-text">العملة</span>
              <select
                value={base}
                onChange={(event) => setBase(event.target.value as CurrencyCode)}
                className="select-input"
              >
                {CURRENCY_CODES.filter((code) => code !== 'YER').map((code) => (
                  <option key={code} value={code}>
                    {CURRENCY_NAMES_AR[code]}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span className="label-text">سعر الشراء (ريال)</span>
              <input
                value={buyText}
                onChange={(event) => setBuyText(event.target.value)}
                inputMode="decimal"
                placeholder="530"
                dir="ltr"
                className="select-input tabular-nums"
              />
            </label>
            <label>
              <span className="label-text">سعر البيع (ريال)</span>
              <input
                value={sellText}
                onChange={(event) => setSellText(event.target.value)}
                inputMode="decimal"
                placeholder="532"
                dir="ltr"
                className="select-input tabular-nums"
              />
            </label>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <label>
              <span className="label-text">السلعة</span>
              <select
                value={commodity}
                onChange={(event) => setCommodity(event.target.value as CommodityCode)}
                className="select-input"
              >
                {(['GOLD', 'FUEL'] as const).map((category) => (
                  <optgroup key={category} label={category === 'GOLD' ? 'ذهب' : 'وقود'}>
                    {COMMODITY_CODES.filter((code) => COMMODITIES[code].category === category).map(
                      (code) => (
                        <option key={code} value={code}>
                          {COMMODITIES[code].nameAr}
                        </option>
                      ),
                    )}
                  </optgroup>
                ))}
              </select>
            </label>
            <label>
              <span className="label-text">المدينة</span>
              <select
                value={city}
                onChange={(event) => setCity(event.target.value as City)}
                className="select-input"
              >
                {CITY_CODES.map((code) => (
                  <option key={code} value={code}>
                    {CITY_NAMES_AR[code]}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span className="label-text">السعر (ريال يمني)</span>
              <input
                value={amountText}
                onChange={(event) => setAmountText(event.target.value)}
                inputMode="decimal"
                placeholder="55000"
                dir="ltr"
                className="select-input tabular-nums"
              />
            </label>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <label>
            <span className="label-text">اسمك (اختياري)</span>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="مثال: أبو محمد"
              className="select-input"
            />
          </label>
          <label>
            <span className="label-text">وسيلة تواصل (اختياري)</span>
            <input
              value={contact}
              onChange={(event) => setContact(event.target.value)}
              placeholder="واتساب أو بريد"
              className="select-input"
            />
          </label>
        </div>

        {error && <p className="text-sm text-red-300">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-lg bg-gold-500 px-4 py-2.5 text-sm font-bold text-night-900 hover:bg-gold-400 disabled:opacity-50"
        >
          {submitting ? 'جارٍ الإرسال...' : 'إرسال التقرير'}
        </button>
      </form>
    </div>
  );
}
