import { Body, Controller, Post, Req, UseGuards } from '@nestjs/common';
import type { FastifyRequest } from 'fastify';
import { CreateReportSchema } from '@taseerah/shared';
import { AuthenticationError } from '../../domain/errors';
import { IngestVerifiedReportUseCase } from '../../application/ingest/ingest-verified-report.use-case';
import { SubmitReportUseCase } from '../../application/reports/submit-report.use-case';
import { ApiKeyGuard } from '../guards/api-key.guard';
import { RateLimitGuard } from '../guards/rate-limit.guard';

/**
 * نقطة استقبال التقارير:
 * - POST /reports: عام، محدود المعدل، يُخزن قيد المراجعة.
 * - POST /reports/ingest: شركاء موثوقون بمفتاح API، ينشر مباشرة.
 */
@Controller('reports')
export class ReportsController {
  constructor(
    private readonly submitReport: SubmitReportUseCase,
    private readonly ingestVerified: IngestVerifiedReportUseCase,
  ) {}

  @Post()
  @UseGuards(RateLimitGuard)
  async submit(@Body() body: unknown): Promise<{ id: string }> {
    return this.submitReport.execute(CreateReportSchema.parse(body));
  }

  @Post('ingest')
  @UseGuards(ApiKeyGuard)
  async ingest(@Req() request: FastifyRequest, @Body() body: unknown): Promise<{ id: string }> {
    const client = request.client;
    if (!client) {
      throw new AuthenticationError('لم يتم توثيق العميل');
    }
    return this.ingestVerified.execute({ clientId: client.id, dto: CreateReportSchema.parse(body) });
  }
}
