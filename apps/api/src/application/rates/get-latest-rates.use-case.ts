import type { LatestRatesResponse, Market } from '@taseerah/shared';
import type { RateRepository } from '../../domain/repositories/rate-repository';
import type { Clock } from '../ports';
import { toRateRecordDto } from '../mappers';

export interface GetLatestRatesRequest {
  readonly market?: Market;
}

/** جلب أحدث أسعار الصرف لكل الأزواج في السوق المطلوبة. */
export class GetLatestRatesUseCase {
  constructor(private readonly deps: { rates: RateRepository; clock: Clock }) {}

  async execute(request: GetLatestRatesRequest): Promise<LatestRatesResponse> {
    const records = await this.deps.rates.latest(request.market);
    return {
      rates: records.map(toRateRecordDto),
      generatedAt: this.deps.clock.now().toISOString(),
    };
  }
}
