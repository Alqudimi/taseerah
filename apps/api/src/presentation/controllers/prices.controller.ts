import { Controller, Get, Query } from '@nestjs/common';
import {
  LatestPricesQuerySchema,
  LatestPricesResponse,
} from '@taseerah/shared';
import { GetLatestPricesUseCase } from '../../application/prices/get-latest-prices.use-case';

/** مسارات أسعار السلع (ذهب ووقود). */
@Controller('prices')
export class PricesController {
  constructor(private readonly getLatestPrices: GetLatestPricesUseCase) {}

  @Get('latest')
  async latest(@Query() query: unknown): Promise<LatestPricesResponse> {
    return this.getLatestPrices.execute(LatestPricesQuerySchema.parse(query));
  }
}
