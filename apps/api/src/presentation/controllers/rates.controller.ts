import { Controller, Get, Query } from '@nestjs/common';
import {
  LatestRatesQuerySchema,
  LatestRatesResponse,
  RateHistoryQuerySchema,
  RateHistoryResponse,
} from '@taseerah/shared';
import { GetLatestRatesUseCase } from '../../application/rates/get-latest-rates.use-case';
import { GetRateHistoryUseCase } from '../../application/rates/get-rate-history.use-case';

/** مسارات أسعار الصرف — متحكمات نحيفة تفسر المدخلات وتترك المنطق لحالات الاستخدام. */
@Controller('rates')
export class RatesController {
  constructor(
    private readonly getLatestRates: GetLatestRatesUseCase,
    private readonly getRateHistory: GetRateHistoryUseCase,
  ) {}

  @Get('latest')
  async latest(@Query() query: unknown): Promise<LatestRatesResponse> {
    return this.getLatestRates.execute(LatestRatesQuerySchema.parse(query));
  }

  @Get('history')
  async history(@Query() query: unknown): Promise<RateHistoryResponse> {
    return this.getRateHistory.execute(RateHistoryQuerySchema.parse(query));
  }
}
