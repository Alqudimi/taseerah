import { Controller, Get } from '@nestjs/common';
import {
  CITY_CODES,
  CITY_NAMES_AR,
  COMMODITIES,
  COMMODITY_CODES,
  CURRENCY_CODES,
  CURRENCY_NAMES_AR,
  MARKET_CODES,
  MARKET_NAMES_AR,
  SOURCE_CODES,
  SOURCE_NAMES_AR,
  type MetaResponse,
} from '@taseerah/shared';

/** دليل الثوابت للاستهلاك — الطرف الثالث يكتشف المدن والسلع والعملات ديناميكيًا. */
@Controller('meta')
export class MetaController {
  @Get()
  getMeta(): MetaResponse {
    return {
      markets: MARKET_CODES.map((code) => ({ code, nameAr: MARKET_NAMES_AR[code] })),
      currencies: CURRENCY_CODES.map((code) => ({ code, nameAr: CURRENCY_NAMES_AR[code] })),
      cities: CITY_CODES.map((code) => ({ code, nameAr: CITY_NAMES_AR[code] })),
      commodities: COMMODITY_CODES.map((code) => {
        const info = COMMODITIES[code];
        return { code, nameAr: info.nameAr, unit: info.unit, category: info.category };
      }),
      sources: SOURCE_CODES.map((code) => ({ code, nameAr: SOURCE_NAMES_AR[code] })),
    };
  }
}
