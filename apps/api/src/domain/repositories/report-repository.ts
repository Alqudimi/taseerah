import type { ReportStatus } from '@taseerah/shared';
import type { Report } from '../entities/report';

/** عقد مستودع التقارير المجتمعية. */
export interface ReportRepository {
  findById(id: string): Promise<Report | null>;
  list(status?: ReportStatus): Promise<readonly Report[]>;
  save(report: Report): Promise<void>;
  count(): Promise<number>;
}
