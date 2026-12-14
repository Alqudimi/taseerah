import { roundTo, type CurrencyCode, type Market, type RateRecordDto } from '@taseerah/shared';

/**
 * التحويل على الجهاز — نفس منطق الخادم (زوج مباشر ← معكوس ← جسر YER/USD/SAR)،
 * يعمل حتى دون اتصال لأنه يعتمد على آخر الأسعار المخزنة محليًا.
 */

export interface ConversionOutcome {
  readonly result: number;
  readonly rate: number;
  readonly quoteRecordedAt: string | null;
}

const BRIDGE_CURRENCIES: readonly CurrencyCode[] = ['YER', 'USD', 'SAR'];

interface RateFactor {
  readonly rate: number;
  readonly recordedAt: string;
}

function midOf(rate: RateRecordDto): number {
  return (rate.buy + rate.sell) / 2;
}

function buildLatestMap(rates: readonly RateRecordDto[], market: Market): Map<string, RateRecordDto> {
  const latest = new Map<string, RateRecordDto>();
  for (const rate of rates) {
    if (rate.market !== market) {
      continue;
    }
    const key = `${rate.base}/${rate.quote}`;
    const current = latest.get(key);
    if (!current || rate.recordedAt > current.recordedAt) {
      latest.set(key, rate);
    }
  }
  return latest;
}

export function computeConversion(input: {
  amount: number;
  from: CurrencyCode;
  to: CurrencyCode;
  market: Market;
  rates: readonly RateRecordDto[];
}): ConversionOutcome | null {
  const { amount, from, to, market, rates } = input;
  if (from === to) {
    return { result: amount, rate: 1, quoteRecordedAt: null };
  }

  const latest = buildLatestMap(rates, market);

  const factorFor = (a: CurrencyCode, b: CurrencyCode): RateFactor | null => {
    const direct = latest.get(`${a}/${b}`);
    if (direct) {
      return { rate: midOf(direct), recordedAt: direct.recordedAt };
    }
    const reverse = latest.get(`${b}/${a}`);
    if (reverse) {
      return { rate: 1 / midOf(reverse), recordedAt: reverse.recordedAt };
    }
    return null;
  };

  const direct = factorFor(from, to);
  if (direct) {
    return finalize(amount, direct);
  }

  for (const bridge of BRIDGE_CURRENCIES) {
    if (bridge === from || bridge === to) {
      continue;
    }
    const first = factorFor(from, bridge);
    const second = factorFor(bridge, to);
    if (first && second) {
      const olderRecordedAt =
        first.recordedAt <= second.recordedAt ? first.recordedAt : second.recordedAt;
      return finalize(amount, {
        rate: first.rate * second.rate,
        recordedAt: olderRecordedAt,
      });
    }
  }
  return null;
}

function finalize(amount: number, factor: RateFactor): ConversionOutcome {
  return {
    result: roundTo(amount * factor.rate),
    rate: roundTo(factor.rate, 6),
    quoteRecordedAt: factor.recordedAt,
  };
}
