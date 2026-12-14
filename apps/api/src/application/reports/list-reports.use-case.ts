import type { ReportStatus } from '@taseerah/shared';
import type { ReportRepository } from '../../domain/repositories/report-repository';
import { toReportDto } from '../mappers';

export interface ListReportsRequest {
  readonly status?: ReportStatus;
}

/** عرض التقارير للإدارة، مع إمكانية التصفية بالحالة. */
export class ListReportsUseCase {
  constructor(private readonly deps: { reports: ReportRepository }) {}

  async execute(request: ListReportsRequest): Promise<{ reports: ReturnType<typeof toReportDto>[] }> {
    const reports = await this.deps.reports.list(request.status);
    return { reports: reports.map(toReportDto) };
  }
}
