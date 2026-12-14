import type {
  PriceRecordDto,
  RateRecordDto,
  ReportDto,
} from '@taseerah/shared';
import type { PriceRecord } from '../domain/entities/price-record';
import type { RateRecord } from '../domain/entities/rate-record';
import type { Report } from '../domain/entities/report';

/**
 * دوال تحويل الكيانات إلى نماذج النقل (DTO).
 * نقطة واحدة فقط تعرف شكل الاستجابة — أي تغيير في الشكل يظهر هنا أولًا.
 */
export function toRateRecordDto(record: RateRecord): RateRecordDto {
  return {
    market: record.market,
    base: record.pair.base,
    quote: record.pair.quote,
    buy: record.buy.amount,
    sell: record.sell.amount,
    recordedAt: record.recordedAt.toISOString(),
    source: record.source,
  };
}

export function toPriceRecordDto(record: PriceRecord): PriceRecordDto {
  return {
    commodity: record.commodity,
    city: record.city,
    amount: record.amount.amount,
    recordedAt: record.recordedAt.toISOString(),
    source: record.source,
  };
}

export function toReportDto(report: Report): ReportDto {
  return {
    id: report.id,
    type: report.type,
    payload: report.payload,
    status: report.status,
    submittedAt: report.submittedAt.toISOString(),
    reviewedAt: report.reviewedAt?.toISOString(),
    reviewNote: report.reviewNote,
    submitter: report.submitter,
  };
}
