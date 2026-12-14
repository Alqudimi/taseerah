import { useState } from 'react';
import {
  CURRENCY_CODES,
  CURRENCY_NAMES_AR,
  formatAmount,
  formatRelativeTime,
  MARKET_CODES,
  MARKET_NAMES_AR,
  type CurrencyCode,
  type Market,
  type RateRecordDto,
} from '@taseerah/shared';
import { computeConversion } from '../lib/convert';

/**
 * حاسبة التحويل — تعمل محليًا من آخر الأسعار المخزنة (تعمل حتى دون اتصال)
 * وتعتمد السعر الوسطي كما في الخادم تمامًا.
 */
export function ConverterWidget({ rates }: { rates: readonly RateRecordDto[] }): JSX.Element {
  const [amountText, setAmountText] = useState('100');
  const [from, setFrom] = useState<CurrencyCode>('USD');
  const [to, setTo] = useState<CurrencyCode>('YER');
  const [market, setMarket] = useState<Market>('SANAA');

  const amount = Number(amountText);
  const isAmountValid = Number.isFinite(amount) && amount > 0;
  const outcome = isAmountValid
    ? computeConversion({ amount, from, to, market, rates })
    : null;

  return (
    <section className="card">
      <h2 className="text-sm font-semibold text-slate-200">حاسبة التحويل الفوري</h2>

      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <label className="col-span-2 sm:col-span-1">
          <span className="label-text">المبلغ</span>
          <input
            value={amountText}
            onChange={(event) => setAmountText(event.target.value)}
            inputMode="decimal"
            placeholder="100"
            dir="ltr"
            className="select-input tabular-nums"
          />
        </label>
        <label>
          <span className="label-text">من</span>
          <select
            value={from}
            onChange={(event) => setFrom(event.target.value as CurrencyCode)}
            className="select-input"
          >
            {CURRENCY_CODES.map((code) => (
              <option key={code} value={code}>
                {CURRENCY_NAMES_AR[code]}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="label-text">إلى</span>
          <select
            value={to}
            onChange={(event) => setTo(event.target.value as CurrencyCode)}
            className="select-input"
          >
            {CURRENCY_CODES.map((code) => (
              <option key={code} value={code}>
                {CURRENCY_NAMES_AR[code]}
              </option>
            ))}
          </select>
        </label>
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
      </div>

      <div className="mt-4 rounded-xl bg-night-900/60 p-4">
        {!isAmountValid ? (
          <p className="text-sm text-slate-400">أدخل مبلغًا صحيحًا أكبر من صفر.</p>
        ) : outcome ? (
          <div>
            <p className="text-xs text-slate-400">النتيجة التقديرية</p>
            <p className="mt-1 text-2xl font-bold tabular-nums" dir="ltr">
              {formatAmount(outcome.result)}{' '}
              <span className="text-sm font-normal text-slate-400">{CURRENCY_NAMES_AR[to]}</span>
            </p>
            <p className="mt-1 text-[11px] text-slate-500">
              بسعر وسطي {formatAmount(outcome.rate)} في سوق {MARKET_NAMES_AR[market]}
              {outcome.quoteRecordedAt
                ? ` · آخر تحديث للسعر ${formatRelativeTime(outcome.quoteRecordedAt)}`
                : ''}
            </p>
          </div>
        ) : (
          <p className="text-sm text-slate-400">
            لا يتوفر زوج صرف كافٍ لهذا التحويل في سوق {MARKET_NAMES_AR[market]} بعد — يمكنك المساعدة
            بإضافة السعر من صفحة «شارك».
          </p>
        )}
      </div>
    </section>
  );
}
