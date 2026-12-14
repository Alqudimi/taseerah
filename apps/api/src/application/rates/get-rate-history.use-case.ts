import type { CurrencyCode, Market, RateHistoryResponse } from '@taseerah/shared';
import type { RateRepository } from '../../domain/repositories/rate-repository';
import { RatePair } from '../../domain/value-objects/rate-pair';
import type { Clock } from '../ports';
import { toRateRecordDto } from '../mappers';

export interface GetRateHistoryRequest {
  readonly market: Market;
  readonly base: CurrencyCode;
  readonly quote: CurrencyCode;
  readonly days: number;
}

export const MILLISECONDS_PER_DAY = 86_400_000;

/** جلب السجل التاريخي لزوج عملات منذ عدد أيام محدد. */
export class GetRateHistoryUseCase {
  constructor(private readonly deps: { rates: RateRepository; clock: Clock }) {}

  async execute(request: GetRateHistoryRequest): Promise<RateHistoryResponse> {
    const pair = RatePair.create(request.base, request.quote);
    const since = new Date(
      this.deps.clock.now().getTime() - request.days * MILLISECONDS_PER_DAY,
    );
    const records = await this.deps.rates.history(pair, request.market, since);
    return {
      market: request.market,
      base: request.base,
      quote: request.quote,
      rates: records.map(toRateRecordDto),
    };
  }
}
