import { roundTo, type ConvertQuery, type ConvertResponse, type CurrencyCode, type Market } from '@taseerah/shared';
import { UnprocessableError, ValidationError } from '../../domain/errors';
import type { RateRepository } from '../../domain/repositories/rate-repository';
import { RatePair } from '../../domain/value-objects/rate-pair';
import type { Clock } from '../ports';

/** السوق الافتراضية عندما لا يحددها المستخدم. */
const DEFAULT_MARKET: Market = 'SANAA';

/**
 * عملات الجسر المستخدمة في التحويل غير المباشر.
 * كل الأزواج المخزنة تُقتبس مقابل الريال اليمني، لذا يمر معظم التحويل عبره أولًا.
 */
const BRIDGE_CURRENCIES: readonly CurrencyCode[] = ['YER', 'USD', 'SAR'];

interface RateFactor {
  readonly rate: number;
  readonly recordedAt: Date;
}

/**
 * تحويل مبلغ بين عملتين باستخدام أحدث الأسعار الوسطية في السوق.
 * مسار البحث: زوج مباشر ← زوج معكوس ← جسر عبر YER أو USD أو SAR.
 */
export class ConvertCurrencyUseCase {
  constructor(private readonly deps: { rates: RateRepository; clock: Clock }) {}

  async execute(query: ConvertQuery): Promise<ConvertResponse> {
    const market = query.market ?? DEFAULT_MARKET;
    const factor = await this.resolveFactor(market, query.from, query.to);

    const result = roundTo(query.amount * factor.rate);
    if (!Number.isFinite(result) || result <= 0) {
      throw new ValidationError('نتيجة التحويل غير صالحة');
    }

    return {
      amount: query.amount,
      from: query.from,
      to: query.to,
      market,
      rate: roundTo(factor.rate, 6),
      result,
      quoteRecordedAt: factor.recordedAt.toISOString(),
    };
  }

  private async resolveFactor(
    market: Market,
    from: CurrencyCode,
    to: CurrencyCode,
  ): Promise<RateFactor> {
    const direct = await this.factorForPair(market, from, to);
    if (direct) {
      return direct;
    }

    for (const bridge of BRIDGE_CURRENCIES) {
      if (bridge === from || bridge === to) {
        continue;
      }
      const first = await this.factorForPair(market, from, bridge);
      const second = await this.factorForPair(market, bridge, to);
      if (first && second) {
        return {
          rate: first.rate * second.rate,
          recordedAt: olderOf(first.recordedAt, second.recordedAt),
        };
      }
    }

    throw new UnprocessableError(
      `لا يتوفر سعر صرف كافٍ للتحويل من ${from} إلى ${to} في سوق ${market}`,
      { market, from, to, hint: 'يمكن إضافة الزوج المطلوب عبر تقارير المجتمع أو الشركاء' },
    );
  }

  private async factorForPair(
    market: Market,
    from: CurrencyCode,
    to: CurrencyCode,
  ): Promise<RateFactor | null> {
    const direct = await this.deps.rates.latestForPair(market, RatePair.create(from, to));
    if (direct) {
      return { rate: direct.midRate, recordedAt: direct.recordedAt };
    }
    const reverse = await this.deps.rates.latestForPair(market, RatePair.create(to, from));
    if (reverse) {
      return { rate: 1 / reverse.midRate, recordedAt: reverse.recordedAt };
    }
    return null;
  }
}

function olderOf(a: Date, b: Date): Date {
  return a.getTime() <= b.getTime() ? a : b;
}
