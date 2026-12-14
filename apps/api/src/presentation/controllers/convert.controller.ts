import { Controller, Get, Query } from '@nestjs/common';
import { ConvertQuerySchema, type ConvertResponse } from '@taseerah/shared';
import { ConvertCurrencyUseCase } from '../../application/rates/convert-currency.use-case';

/** حاسبة التحويل الفوري بين العملات. */
@Controller('convert')
export class ConvertController {
  constructor(private readonly convertCurrency: ConvertCurrencyUseCase) {}

  @Get()
  async convert(@Query() query: unknown): Promise<ConvertResponse> {
    return this.convertCurrency.execute(ConvertQuerySchema.parse(query));
  }
}
