import type { ReportStatus, ReportType, Submitter } from '@taseerah/shared';
import { Report, type ReportPayload } from '../../../domain/entities/report';
import type { ReportRepository } from '../../../domain/repositories/report-repository';
import type { SqliteConnection } from './sqlite-connection';

interface ReportRow {
  id: string;
  type: string;
  payload: string;
  status: string;
  submitter_json: string | null;
  submitted_at: string;
  reviewed_at: string | null;
  review_note: string | null;
}

export class SqliteReportRepository implements ReportRepository {
  private readonly insert;
  private readonly selectById;
  private readonly selectAll;
  private readonly selectByStatus;
  private readonly countAll;

  constructor(connection: SqliteConnection) {
    this.insert = connection.prepare(
      `INSERT OR REPLACE INTO reports
         (id, type, payload, status, submitter_json, submitted_at, reviewed_at, review_note)
       VALUES (@id, @type, @payload, @status, @submitter_json, @submitted_at, @reviewed_at, @review_note)`,
    );
    this.selectById = connection.prepare('SELECT * FROM reports WHERE id = ?');
    this.selectAll = connection.prepare('SELECT * FROM reports ORDER BY submitted_at DESC');
    this.selectByStatus = connection.prepare(
      'SELECT * FROM reports WHERE status = ? ORDER BY submitted_at DESC',
    );
    this.countAll = connection.prepare('SELECT COUNT(*) AS total FROM reports');
  }

  async findById(id: string): Promise<Report | null> {
    const row = this.selectById.get(id) as ReportRow | undefined;
    return row ? toReport(row) : null;
  }

  async list(status?: ReportStatus): Promise<readonly Report[]> {
    const rows = (status ? this.selectByStatus.all(status) : this.selectAll.all()) as ReportRow[];
    return rows.map(toReport);
  }

  async save(report: Report): Promise<void> {
    this.insert.run({
      id: report.id,
      type: report.type,
      payload: JSON.stringify(report.payload),
      status: report.status,
      submitter_json: report.submitter ? JSON.stringify(report.submitter) : null,
      submitted_at: report.submittedAt.toISOString(),
      reviewed_at: report.reviewedAt ? report.reviewedAt.toISOString() : null,
      review_note: report.reviewNote ?? null,
    });
  }

  async count(): Promise<number> {
    const row = this.countAll.get() as { total: number };
    return row.total;
  }
}

function toReport(row: ReportRow): Report {
  return Report.create({
    id: row.id,
    type: row.type as ReportType,
    payload: JSON.parse(row.payload) as ReportPayload,
    status: row.status as ReportStatus,
    submitter: row.submitter_json ? (JSON.parse(row.submitter_json) as Submitter) : undefined,
    submittedAt: new Date(row.submitted_at),
    reviewedAt: row.reviewed_at ? new Date(row.reviewed_at) : undefined,
    reviewNote: row.review_note ?? undefined,
  });
}
