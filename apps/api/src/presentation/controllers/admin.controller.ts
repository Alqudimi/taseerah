import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import {
  type ApiKeyResponse,
  IssueApiKeySchema,
  ListReportsQuerySchema,
  ReviewReportSchema,
  type ReportDto,
} from '@taseerah/shared';
import { IssueApiKeyUseCase } from '../../application/api-keys/issue-api-key.use-case';
import { ListReportsUseCase } from '../../application/reports/list-reports.use-case';
import { ReviewReportUseCase } from '../../application/reports/review-report.use-case';
import { AdminGuard } from '../guards/admin.guard';

/**
 * لوحة الإدارة — تتطلب رمز Bearer.
 * مراجعة التقارير وإصدار مفاتيح الشركاء.
 */
@Controller('admin')
@UseGuards(AdminGuard)
export class AdminController {
  constructor(
    private readonly listReports: ListReportsUseCase,
    private readonly reviewReport: ReviewReportUseCase,
    private readonly issueApiKey: IssueApiKeyUseCase,
  ) {}

  @Get('reports')
  async reports(@Query() query: unknown): Promise<{ reports: ReportDto[] }> {
    return this.listReports.execute(ListReportsQuerySchema.parse(query ?? {}));
  }

  @Post('reports/:id/approve')
  async approve(@Param('id') id: string, @Body() body: unknown): Promise<ReportDto> {
    const { note } = ReviewReportSchema.parse(body ?? {});
    return this.reviewReport.execute({ reportId: id, decision: 'APPROVE', note });
  }

  @Post('reports/:id/reject')
  async reject(@Param('id') id: string, @Body() body: unknown): Promise<ReportDto> {
    const { note } = ReviewReportSchema.parse(body ?? {});
    return this.reviewReport.execute({ reportId: id, decision: 'REJECT', note });
  }

  @Post('api-keys')
  async issueKey(@Body() body: unknown): Promise<ApiKeyResponse> {
    return this.issueApiKey.execute(IssueApiKeySchema.parse(body));
  }
}
