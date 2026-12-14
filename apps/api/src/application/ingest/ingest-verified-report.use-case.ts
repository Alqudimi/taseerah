import type { CreateReportDto } from '@taseerah/shared';
import { PriceRecord } from '../../domain/entities/price-record';
import { RateRecord } from '../../domain/entities/rate-record';
import { Report, type ReportPayload } from '../../domain/entities/report';
import type { PriceRepository } from '../../domain/repositories/price-repository';
import type { RateRepository } from '../../domain/repositories/rate-repository';
import type { ReportRepository } from '../../domain/repositories/report-repository';
import { Money } from '../../domain/value-objects/money';
import { RatePair } from '../../domain/value-objects/rate-pair';
import type { Clock, IdGenerator } from '../ports';

export interface IngestRequest {
  readonly clientId: string;
  readonly dto: CreateReportDto;
}

/**
 * استلام مباشر من شريك موثوق (عبر مفتاح API) — ينشر فورًا بمصدر «شريك موثوق»
 * ويُسجل تقريرًا بحالة «تمت الموافقة» للحفاظ على مسار تدقيق كامل.
 */
export class IngestVerifiedReportUseCase {
  constructor(private readonly deps: {
    reports: ReportRepository;
    rates: RateRepository;
    prices: PriceRepository;
    clock: Clock;
    ids: IdGenerator;
  }) {}

  async execute(request: IngestRequest): Promise<{ id: string }> {
    const now = this.deps.clock.now();
    const { dto } = request;

    if (dto.type === 'RATE') {
      const payload = dto.payload;
      await this.deps.rates.save(
        RateRecord.create({
          id: this.deps.ids.next(),
          market: payload.market,
          pair: RatePair.create(payload.base, payload.quote),
          buy: Money.create(payload.buy, payload.quote),
          sell: Money.create(payload.sell, payload.quote),
          source: 'PARTNER',
          recordedAt: now,
        }),
      );
    } else {
      const payload = dto.payload;
      await this.deps.prices.save(
        PriceRecord.create({
          id: this.deps.ids.next(),
          commodity: payload.commodity,
          city: payload.city,
          amount: Money.create(payload.amount, 'YER'),
          source: 'PARTNER',
          recordedAt: now,
        }),
      );
    }

    const payload: ReportPayload =
      dto.type === 'RATE'
        ? { type: 'RATE', ...dto.payload }
        : { type: 'PRICE', ...dto.payload };

    const auditReport = Report.create({
      id: this.deps.ids.next(),
      type: dto.type,
      payload,
      status: 'APPROVED',
      submittedAt: now,
      reviewedAt: now,
      reviewNote: `استلام مباشر من شريك موثوق (${request.clientId})`,
      submitter: dto.submitter,
    });
    await this.deps.reports.save(auditReport);

    return { id: auditReport.id };
  }
}
