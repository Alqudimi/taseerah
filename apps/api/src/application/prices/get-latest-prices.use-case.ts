import type {
  City,
  CommodityCategory,
  LatestPricesResponse,
} from '@taseerah/shared';
import type { PriceRepository } from '../../domain/repositories/price-repository';
import type { Clock } from '../ports';
import { toPriceRecordDto } from '../mappers';

export interface GetLatestPricesRequest {
  readonly city?: City;
  readonly category?: CommodityCategory;
}

/** جلب أحدث أسعار السلع (ذهب ووقود) مع إمكانية التصفية بالمدينة أو الفئة. */
export class GetLatestPricesUseCase {
  constructor(private readonly deps: { prices: PriceRepository; clock: Clock }) {}

  async execute(request: GetLatestPricesRequest): Promise<LatestPricesResponse> {
    const records = await this.deps.prices.latest(request.city, request.category);
    return {
      prices: records.map(toPriceRecordDto),
      generatedAt: this.deps.clock.now().toISOString(),
    };
  }
}
