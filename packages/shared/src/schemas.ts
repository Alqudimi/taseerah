import { z } from 'zod';
import {
  CITY_CODES,
  COMMODITY_CODES,
  CURRENCY_CODES,
  MARKET_CODES,
  MAX_QUOTED_AMOUNT,
  REPORT_STATUS_CODES,
  REPORT_TYPE_CODES,
  SOURCE_CODES,
  UNIT_CODES,
} from './constants';

/** سعر موجب ضمن الحد الأعلى الوقائي. */
const positiveAmount = z
  .number()
  .finite()
  .positive()
  .max(MAX_QUOTED_AMOUNT, { message: `القيمة تتجاوز الحد الأعلى المسموح (${MAX_QUOTED_AMOUNT})` });

export const MarketSchema = z.enum(MARKET_CODES);
export const CurrencySchema = z.enum(CURRENCY_CODES);
export const CitySchema = z.enum(CITY_CODES);
export const CommoditySchema = z.enum(COMMODITY_CODES);
export const UnitSchema = z.enum(UNIT_CODES);
export const SourceSchema = z.enum(SOURCE_CODES);
export const ReportTypeSchema = z.enum(REPORT_TYPE_CODES);
export const ReportStatusSchema = z.enum(REPORT_STATUS_CODES);

const isoDateTime = z.string().datetime({ message: 'التاريخ يجب أن يكون بصيغة ISO 8601' });

/** بيانات مُرسِل التقرير (اختيارية — لإتاحة المشاركة دون إجبار على مشاركة الهوية). */
export const SubmitterSchema = z.object({
  name: z.string().trim().min(2).max(60).optional(),
  contact: z.string().trim().min(3).max(120).optional(),
});
export type Submitter = z.infer<typeof SubmitterSchema>;

/** قيم سعر صرف: سعر الشراء لا يتجاوز سعر البيع. */
export const RatePayloadSchema = z
  .object({
    market: MarketSchema,
    base: CurrencySchema,
    quote: CurrencySchema,
    buy: positiveAmount,
    sell: positiveAmount,
  })
  .refine((payload) => payload.base !== payload.quote, {
    message: 'لا يمكن أن تكون العملة الأساس والعملة المقتبسة نفس العملة',
  })
  .refine((payload) => payload.buy <= payload.sell, {
    message: 'سعر الشراء يجب أن يكون أقل من أو يساوي سعر البيع',
  });
export type RatePayload = z.infer<typeof RatePayloadSchema>;

export const PricePayloadSchema = z.object({
  commodity: CommoditySchema,
  city: CitySchema,
  amount: positiveAmount,
});
export type PricePayload = z.infer<typeof PricePayloadSchema>;

/** سجل سعر صرف كما يظهر للعملاء. */
export const RateRecordSchema = z.object({
  market: MarketSchema,
  base: CurrencySchema,
  quote: CurrencySchema,
  buy: positiveAmount,
  sell: positiveAmount,
  recordedAt: isoDateTime,
  source: SourceSchema,
});
export type RateRecordDto = z.infer<typeof RateRecordSchema>;

/** سجل سعر سلعة (ذهب أو وقود). */
export const PriceRecordSchema = z.object({
  commodity: CommoditySchema,
  city: CitySchema,
  amount: positiveAmount,
  recordedAt: isoDateTime,
  source: SourceSchema,
});
export type PriceRecordDto = z.infer<typeof PriceRecordSchema>;

export const LatestRatesQuerySchema = z.object({
  market: MarketSchema.optional(),
});
export const LatestRatesResponseSchema = z.object({
  rates: z.array(RateRecordSchema),
  generatedAt: z.string(),
});
export type LatestRatesResponse = z.infer<typeof LatestRatesResponseSchema>;

export const RateHistoryQuerySchema = z.object({
  market: MarketSchema,
  base: CurrencySchema,
  quote: CurrencySchema,
  days: z.coerce.number().int().min(1).max(365).default(7),
});
export type RateHistoryQuery = z.infer<typeof RateHistoryQuerySchema>;

export const RateHistoryResponseSchema = z.object({
  market: MarketSchema,
  base: CurrencySchema,
  quote: CurrencySchema,
  rates: z.array(RateRecordSchema),
});
export type RateHistoryResponse = z.infer<typeof RateHistoryResponseSchema>;

export const LatestPricesQuerySchema = z.object({
  city: CitySchema.optional(),
  category: z.enum(['GOLD', 'FUEL']).optional(),
});
export const LatestPricesResponseSchema = z.object({
  prices: z.array(PriceRecordSchema),
  generatedAt: z.string(),
});
export type LatestPricesResponse = z.infer<typeof LatestPricesResponseSchema>;

export const ConvertQuerySchema = z
  .object({
    amount: z.coerce.number().finite().positive().max(MAX_QUOTED_AMOUNT),
    from: CurrencySchema,
    to: CurrencySchema,
    market: MarketSchema.optional(),
  })
  .refine((query) => query.from !== query.to, {
    message: 'لا يمكن التحويل بين نفس العملة',
  });
export type ConvertQuery = z.infer<typeof ConvertQuerySchema>;

export const ConvertResponseSchema = z.object({
  amount: positiveAmount,
  from: CurrencySchema,
  to: CurrencySchema,
  market: MarketSchema,
  rate: positiveAmount,
  result: positiveAmount,
  quoteRecordedAt: isoDateTime,
});
export type ConvertResponse = z.infer<typeof ConvertResponseSchema>;

/** تقرير — اتحاد مميز (discriminated union) على نوع التقرير. */
export const CreateReportSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('RATE'),
    payload: RatePayloadSchema,
    submitter: SubmitterSchema.optional(),
  }),
  z.object({
    type: z.literal('PRICE'),
    payload: PricePayloadSchema,
    submitter: SubmitterSchema.optional(),
  }),
]);
export type CreateReportDto = z.infer<typeof CreateReportSchema>;

export const ReportSchema = z.object({
  id: z.string().min(1),
  type: ReportTypeSchema,
  payload: z.unknown(),
  status: ReportStatusSchema,
  submittedAt: isoDateTime,
  reviewedAt: isoDateTime.optional(),
  reviewNote: z.string().max(500).optional(),
  submitter: SubmitterSchema.optional(),
});
export type ReportDto = z.infer<typeof ReportSchema>;

export const ListReportsQuerySchema = z.object({
  status: ReportStatusSchema.optional(),
});
export const ListReportsResponseSchema = z.object({
  reports: z.array(ReportSchema),
});

export const ReviewReportSchema = z.object({
  note: z.string().trim().max(500).optional(),
});

export const IssueApiKeySchema = z.object({
  label: z.string().trim().min(2, { message: 'الاسم يجب أن يكون حرفين على الأقل' }).max(60),
});
export const ApiKeyResponseSchema = z.object({
  key: z.string().min(1),
  label: z.string().min(1),
  createdAt: isoDateTime,
});
export type ApiKeyResponse = z.infer<typeof ApiKeyResponseSchema>;

export const ApiErrorSchema = z.object({
  statusCode: z.number().int(),
  message: z.string(),
  code: z.string().optional(),
  details: z.unknown().optional(),
});
export type ApiError = z.infer<typeof ApiErrorSchema>;

export const HealthResponseSchema = z.object({
  status: z.string(),
  version: z.string(),
  uptimeSeconds: z.number().nonnegative(),
});
export type HealthResponse = z.infer<typeof HealthResponseSchema>;

export const MetaResponseSchema = z.object({
  markets: z.array(z.object({ code: MarketSchema, nameAr: z.string() })),
  currencies: z.array(z.object({ code: CurrencySchema, nameAr: z.string() })),
  cities: z.array(z.object({ code: CitySchema, nameAr: z.string() })),
  commodities: z.array(
    z.object({
      code: CommoditySchema,
      nameAr: z.string(),
      unit: UnitSchema,
      category: z.enum(['GOLD', 'FUEL']),
    }),
  ),
  sources: z.array(z.object({ code: SourceSchema, nameAr: z.string() })),
});
export type MetaResponse = z.infer<typeof MetaResponseSchema>;
