import type { CreateReportDto } from '@taseerah/shared';
import { Report, type ReportPayload } from '../../domain/entities/report';
import type { ReportRepository } from '../../domain/repositories/report-repository';
import type { Clock, IdGenerator } from '../ports';

export interface SubmitReportResult {
  readonly id: string;
}

/**
 * استقبال تقرير مجتمعي جديد — يُخزن بحالة «قيد المراجعة»
 * ولا يؤثر في الأسعار المعروضة إلا بعد موافقة الإدارة (فصل الاستقبال عن النشر).
 */
export class SubmitReportUseCase {
  constructor(private readonly deps: { reports: ReportRepository; clock: Clock; ids: IdGenerator }) {}

  async execute(dto: CreateReportDto): Promise<SubmitReportResult> {
    const payload: ReportPayload =
      dto.type === 'RATE'
        ? { type: 'RATE', ...dto.payload }
        : { type: 'PRICE', ...dto.payload };

    const report = Report.create({
      id: this.deps.ids.next(),
      type: dto.type,
      payload,
      status: 'PENDING',
      submitter: dto.submitter,
      submittedAt: this.deps.clock.now(),
    });
    await this.deps.reports.save(report);
    return { id: report.id };
  }
}
