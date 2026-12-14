import type { ReportStatus } from '@taseerah/shared';
import type { Report } from '../../../domain/entities/report';
import type { ReportRepository } from '../../../domain/repositories/report-repository';

/** مستودع ذاكرتي للتقارير — للاختبارات ووضع الذاكرة. */
export class InMemoryReportRepository implements ReportRepository {
  private readonly reports = new Map<string, Report>();

  async findById(id: string): Promise<Report | null> {
    return this.reports.get(id) ?? null;
  }

  async list(status?: ReportStatus): Promise<readonly Report[]> {
    const all = [...this.reports.values()];
    const filtered = status ? all.filter((report) => report.status === status) : all;
    return filtered.sort(
      (a, b) => b.submittedAt.getTime() - a.submittedAt.getTime(),
    );
  }

  async save(report: Report): Promise<void> {
    this.reports.set(report.id, report);
  }

  async count(): Promise<number> {
    return this.reports.size;
  }
}
