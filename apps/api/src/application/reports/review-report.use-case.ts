import { RecordNotFoundError, ValidationError } from '../../domain/errors';
import { PriceRecord } from '../../domain/entities/price-record';
import { RateRecord } from '../../domain/entities/rate-record';
import type { Report } from '../../domain/entities/report';
import type { PriceRepository } from '../../domain/repositories/price-repository';
import type { RateRepository } from '../../domain/repositories/rate-repository';
import type { ReportRepository } from '../../domain/repositories/report-repository';
import { RatePair } from '../../domain/value-objects/rate-pair';
import { Money } from '../../domain/value-objects/money';
import type { Clock, IdGenerator } from '../ports';
import { toReportDto } from '../mappers';

export interface ReviewReportRequest {
  readonly reportId: string;
  readonly decision: 'APPROVE' | 'REJECT';
  readonly note?: string;
}

/**
 * مراجعة تقرير مجتمعي — الموافقة تنشر السعر في الأسواق فورًا بمصدر «تقرير مجتمعي»،
 * والرفض يتطلب ملاحظة توضح السبب. الكيان نفسه يحمي استحالة تغيير القرار لاحقًا.
 */
export class ReviewReportUseCase {
  constructor(private readonly deps: {
    reports: ReportRepository;
    rates: RateRepository;
    prices: PriceRepository;
    clock: Clock;
    ids: IdGenerator;
  }) {}

  async execute(request: ReviewReportRequest): Promise<ReturnType<typeof toReportDto>> {
    const report = await this.deps.reports.findById(request.reportId);
    if (!report) {
      throw new RecordNotFoundError('التقرير');
    }
    if (request.decision === 'REJECT' && !request.note) {
      throw new ValidationError('رفض التقرير يتطلب ملاحظة توضح السبب');
    }

    const reviewedAt = this.deps.clock.now();
    const reviewed =
      request.decision === 'APPROVE'
        ? report.approve(reviewedAt, request.note)
        : report.reject(reviewedAt, request.note as string);

    if (request.decision === 'APPROVE') {
      await this.publish(report);
    }
    await this.deps.reports.save(reviewed);
    return toReportDto(reviewed);
  }

  private async publish(report: Report): Promise<void> {
    if (report.payload.type === 'RATE') {
      const payload = report.payload;
      await this.deps.rates.save(
        RateRecord.create({
          id: this.deps.ids.next(),
          market: payload.market,
          pair: RatePair.create(payload.base, payload.quote),
          buy: Money.create(payload.buy, payload.quote),
          sell: Money.create(payload.sell, payload.quote),
          source: 'COMMUNITY',
          recordedAt: this.deps.clock.now(),
        }),
      );
      return;
    }
    const payload = report.payload;
    await this.deps.prices.save(
      PriceRecord.create({
        id: this.deps.ids.next(),
        commodity: payload.commodity,
        city: payload.city,
        amount: Money.create(payload.amount, 'YER'),
        source: 'COMMUNITY',
        recordedAt: this.deps.clock.now(),
      }),
    );
  }
}
